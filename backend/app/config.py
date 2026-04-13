from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://rag_user:rag_password@localhost:5433/rag_101"
    openai_api_key: str = ""
    openai_api_url: str = "https://api.openai.com/v1"

    upload_dir: str = "uploads"
    chunk_size: int = 500
    chunk_overlap: int = 50
    embedding_model: str = "text-embedding-3-small"
    llm_model: str = "gpt-4o-mini"
    retriever_top_k: int = 5
    max_history_messages: int = 10

    model_config = {"env_file": ".env"}


@lru_cache
def get_settings() -> Settings:
    return Settings()
