from datetime import datetime
from uuid import UUID
from pydantic import BaseModel


class DocumentOut(BaseModel):
    id: UUID
    filename: str
    original_name: str
    total_pages: int
    file_size: int
    created_at: datetime

    model_config = {"from_attributes": True}


class CitationItem(BaseModel):
    document_id: UUID
    document_name: str
    page_number: int
    snippet: str


class MessageOut(BaseModel):
    id: UUID
    role: str
    content: str
    citations: list[CitationItem] | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ConversationOut(BaseModel):
    id: UUID
    title: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ConversationDetail(ConversationOut):
    messages: list[MessageOut] = []


class ChatRequest(BaseModel):
    conversation_id: UUID | None = None
    message: str


class ChatResponseChunk(BaseModel):
    type: str  # "token", "citations", "done", "error"
    content: str | None = None
    citations: list[CitationItem] | None = None
    conversation_id: UUID | None = None
