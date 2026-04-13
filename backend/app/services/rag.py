from typing import AsyncGenerator
import re

from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.messages import HumanMessage, AIMessage
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.models import Message

settings = get_settings()

SYSTEM_PROMPT = """You are a helpful document consultation assistant. Answer questions based ONLY on the provided context from uploaded documents. If the context does not contain enough information to answer, say so clearly.

IMPORTANT RULES:
- Always cite the exact page number(s) where you found the information using the format [Page X].
- If information comes from multiple pages, cite each one: [Page 3], [Page 7].
- If you cannot find relevant information in the context, say "I couldn't find information about that in the uploaded documents."
- Be precise and factual. Do not make up information.

Context from documents:
{context}"""

prompt = ChatPromptTemplate.from_messages([
    ("system", SYSTEM_PROMPT),
    MessagesPlaceholder(variable_name="chat_history"),
    ("human", "{question}"),
])


def _get_embeddings() -> OpenAIEmbeddings:
    return OpenAIEmbeddings(
        model=settings.embedding_model,
        openai_api_key=settings.openai_api_key,
        base_url=settings.openai_api_url,
        check_embedding_ctx_length=False,
    )


def _get_llm() -> ChatOpenAI:
    return ChatOpenAI(
        model=settings.llm_model,
        openai_api_key=settings.openai_api_key,
        base_url=settings.openai_api_url,
        streaming=True,
    )


async def retrieve_relevant_chunks(
    db: AsyncSession,
    query: str,
    top_k: int = settings.retriever_top_k,
) -> list[dict]:
    """Find the most similar document chunks using pgvector cosine distance."""
    embeddings = _get_embeddings()
    query_embedding = await embeddings.aembed_query(query)

    stmt = text("""
        SELECT dc.id, dc.document_id, dc.page_number, dc.chunk_index, dc.content,
               d.original_name,
               dc.embedding <=> :embedding AS distance
        FROM document_chunks dc
        JOIN documents d ON d.id = dc.document_id
        ORDER BY dc.embedding <=> :embedding
        LIMIT :limit
    """)

    result = await db.execute(stmt, {"embedding": str(query_embedding), "limit": top_k})
    rows = result.fetchall()

    return [
        {
            "id": str(row.id),
            "document_id": str(row.document_id),
            "page_number": row.page_number,
            "chunk_index": row.chunk_index,
            "content": row.content,
            "document_name": row.original_name,
            "distance": row.distance,
        }
        for row in rows
    ]


def build_context(chunks: list[dict]) -> str:
    """Format retrieved chunks into a context string with source attribution."""
    parts = []
    for chunk in chunks:
        parts.append(
            f"[Source: {chunk['document_name']}, Page {chunk['page_number']}]\n{chunk['content']}"
        )
    return "\n\n---\n\n".join(parts)


def build_chat_history(messages: list[Message]) -> list:
    """Convert DB messages to LangChain message objects."""
    history = []
    for msg in messages:
        if msg.role == "user":
            history.append(HumanMessage(content=msg.content))
        elif msg.role == "assistant":
            history.append(AIMessage(content=msg.content))
    return history


def build_citations(chunks: list[dict]) -> list[dict]:
    """Build structured citation objects from retrieved chunks."""
    seen = set()
    citations = []
    for chunk in chunks:
        key = (chunk["document_id"], chunk["page_number"])
        if key not in seen:
            seen.add(key)
            citations.append({
                "document_id": chunk["document_id"],
                "document_name": chunk["document_name"],
                "page_number": chunk["page_number"],
                "snippet": chunk["content"][:200] + "..." if len(chunk["content"]) > 200 else chunk["content"],
            })
    return citations


async def stream_rag_response(
    db: AsyncSession,
    question: str,
    history_messages: list[Message],
) -> AsyncGenerator[dict, None]:
    """Stream a RAG response with citations."""
    chunks = await retrieve_relevant_chunks(db, question)

    if not chunks:
        yield {"type": "token", "content": "I couldn't find any relevant information in the uploaded documents. Please upload a document first."}
        yield {"type": "citations", "citations": []}
        yield {"type": "done"}
        return

    context = build_context(chunks)
    chat_history = build_chat_history(history_messages)
    all_citations = build_citations(chunks)

    llm = _get_llm()
    chain = prompt | llm
    full_response = ""

    async for chunk in chain.astream({
        "context": context,
        "chat_history": chat_history,
        "question": question,
    }):
        token = chunk.content
        if token:
            full_response += token
            yield {"type": "token", "content": token}

    # Only surface citations for pages the LLM actually referenced in its response.
    # The prompt instructs the model to use [Page X] notation, so we parse that.
    mentioned_pages = set(re.findall(r"\[Page\s+(\d+)\]", full_response, re.IGNORECASE))
    filtered = [c for c in all_citations if str(c["page_number"]) in mentioned_pages]
    # Fall back to all retrieved citations if the LLM used an unexpected format.
    citations = filtered if filtered else all_citations

    yield {"type": "citations", "citations": citations}
    yield {"type": "done", "full_response": full_response}
