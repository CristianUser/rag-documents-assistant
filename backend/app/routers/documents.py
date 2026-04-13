import os
import uuid
from pathlib import Path

from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.database import get_db
from app.models import Document
from app.schemas import DocumentOut
from app.services.pdf_processor import extract_and_chunk_pdf
from app.services.embedding import embed_and_store_chunks

router = APIRouter(tags=["documents"])
settings = get_settings()

@router.post("/documents", response_model=DocumentOut)
async def upload_document(file: UploadFile = File(...), db: AsyncSession = Depends(get_db)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted")

    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)

    file_id = uuid.uuid4()
    safe_name = f"{file_id}.pdf"
    file_path = upload_dir / safe_name

    contents = await file.read()
    file_path.write_bytes(contents)

    try:
        pages_text, total_pages = extract_and_chunk_pdf(str(file_path))
    except Exception as e:
        file_path.unlink(missing_ok=True)
        raise HTTPException(status_code=422, detail=f"Failed to process PDF: {e}")

    doc = Document(
        id=file_id,
        filename=safe_name,
        original_name=file.filename,
        total_pages=total_pages,
        file_size=len(contents),
    )
    db.add(doc)
    await db.flush()

    # TODO: process in background
    await embed_and_store_chunks(db, doc.id, pages_text)
    await db.commit()
    await db.refresh(doc)

    return doc


@router.get("/documents", response_model=list[DocumentOut])
async def list_documents(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Document).order_by(Document.created_at.desc()))
    return result.scalars().all()


@router.delete("/documents/{document_id}", status_code=204)
async def delete_document(document_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Document).where(Document.id == document_id))
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    file_path = Path(settings.upload_dir) / doc.filename
    file_path.unlink(missing_ok=True)

    await db.delete(doc)
    await db.commit()
