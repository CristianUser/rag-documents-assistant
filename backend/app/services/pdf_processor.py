import fitz
import tiktoken

from app.config import get_settings

settings = get_settings()


def count_tokens(text: str, model: str = "cl100k_base") -> int:
    enc = tiktoken.get_encoding(model)
    return len(enc.encode(text))


def split_text_into_chunks(
    text: str, max_tokens: int = settings.chunk_size, overlap_tokens: int = settings.chunk_overlap
) -> list[str]:
    """Split text into token-bounded chunks with overlap."""
    enc = tiktoken.get_encoding("cl100k_base")
    tokens = enc.encode(text)

    if len(tokens) <= max_tokens:
        return [text]

    chunks = []
    start = 0
    while start < len(tokens):
        end = start + max_tokens
        chunk_tokens = tokens[start:end]
        chunks.append(enc.decode(chunk_tokens))
        start += max_tokens - overlap_tokens

    return chunks


def extract_and_chunk_pdf(file_path: str) -> tuple[list[dict], int]:
    """
    Extract text from each page and split into chunks.
    Returns (list of {page_number, chunk_index, content}, total_pages).
    """
    doc = fitz.open(file_path)
    total_pages = len(doc)
    all_chunks: list[dict] = []

    for page_num in range(total_pages):
        page = doc.load_page(page_num)
        text = page.get_text("text").strip()
        if not text:
            continue

        page_chunks = split_text_into_chunks(text)
        for idx, chunk_text in enumerate(page_chunks):
            all_chunks.append({
                "page_number": page_num + 1,
                "chunk_index": idx,
                "content": chunk_text,
            })

    doc.close()
    return all_chunks, total_pages
