import uuid
from openai import AsyncOpenAI

from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.models import DocumentChunk

BATCH_SIZE = 100


def _get_client() -> AsyncOpenAI:
    settings = get_settings()
    return AsyncOpenAI(api_key=settings.openai_api_key, base_url=settings.openai_api_url)


async def get_embeddings(texts: list[str]) -> list[list[float]]:
    """Get embeddings for a list of texts from OpenAI."""
    settings = get_settings()
    client = _get_client()
    response = await client.embeddings.create(
        input=texts,
        model=settings.embedding_model,
    )
    return [item.embedding for item in response.data]


async def embed_and_store_chunks(
    db: AsyncSession,
    document_id: uuid.UUID,
    chunks: list[dict],
) -> None:
    """Embed all chunks and insert them into the database."""
    for i in range(0, len(chunks), BATCH_SIZE):
        batch = chunks[i : i + BATCH_SIZE]
        texts = [c["content"] for c in batch]
        embeddings = await get_embeddings(texts)

        for chunk_data, embedding in zip(batch, embeddings):
            db_chunk = DocumentChunk(
                document_id=document_id,
                page_number=chunk_data["page_number"],
                chunk_index=chunk_data["chunk_index"],
                content=chunk_data["content"],
                embedding=embedding,
            )
            db.add(db_chunk)
