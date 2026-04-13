import json

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.config import get_settings
from app.database import get_db
from app.models import Conversation, Message
from app.schemas import ChatRequest
from app.services.rag import stream_rag_response

router = APIRouter(tags=["chat"])
settings = get_settings()


@router.post("/chat")
async def chat(request: ChatRequest, db: AsyncSession = Depends(get_db)):
    if request.conversation_id:
        result = await db.execute(
            select(Conversation)
            .where(Conversation.id == request.conversation_id)
            .options(selectinload(Conversation.messages))
        )
        conversation = result.scalar_one_or_none()
        if not conversation:
            conversation = Conversation()
            db.add(conversation)
            await db.flush()
    else:
        conversation = Conversation()
        db.add(conversation)
        await db.flush()

    is_first_message = not request.conversation_id

    if is_first_message:
        conversation.title = request.message[:80]

    user_msg = Message(
        conversation_id=conversation.id,
        role="user",
        content=request.message,
    )
    db.add(user_msg)
    await db.commit()

    msgs_result = await db.execute(
        select(Message)
        .where(Message.conversation_id == conversation.id)
        .order_by(Message.created_at)
    )
    all_messages = list(msgs_result.scalars().all())
    recent_messages = all_messages[-settings.max_history_messages :]

    async def event_stream():
        full_response = ""
        citations = None

        try:
            async for event in stream_rag_response(db, request.message, recent_messages):
                if event["type"] == "token":
                    full_response += event["content"]
                    yield f"data: {json.dumps(event)}\n\n"
                elif event["type"] == "citations":
                    citations = event.get("citations", [])
                    yield f"data: {json.dumps(event)}\n\n"
                elif event["type"] == "done":
                    assistant_msg = Message(
                        conversation_id=conversation.id,
                        role="assistant",
                        content=full_response,
                        citations=citations,
                    )
                    db.add(assistant_msg)
                    await db.commit()

                    yield f"data: {json.dumps({'type': 'done', 'conversation_id': str(conversation.id)})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'content': str(e)})}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")
