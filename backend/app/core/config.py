from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


ROOT_DIR = Path(__file__).resolve().parents[3]
DEFAULT_DATABASE_PATH = ROOT_DIR / "database" / "voice2do.db"


class Settings(BaseSettings):
    app_name: str = "Voice2Do API"
    environment: str = "development"
    database_url: str = ""
    openai_api_key: str = ""
    openai_base_url: str = ""
    jojocode_api_key: str = ""
    jojocode_base_url: str = ""
    openai_transcribe_model: str = "whisper-1"
    openai_reasoning_model: str = "gpt-4.1-mini"
    backend_cors_origins: str = Field(default="http://localhost:3000")
    backend_cors_origin_regex: str = Field(default=r"^https://.*\.vercel\.app$")

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def resolved_database_url(self) -> str:
        if self.database_url:
            return self.database_url
        DEFAULT_DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
        return f"sqlite:///{DEFAULT_DATABASE_PATH.as_posix()}"

    @property
    def cors_origins(self) -> list[str]:
        values = [origin.strip() for origin in self.backend_cors_origins.split(",")]
        return [origin for origin in values if origin]

    @property
    def cors_origin_regex(self) -> str:
        return self.backend_cors_origin_regex

    @property
    def ai_api_key(self) -> str:
        return self.openai_api_key or self.jojocode_api_key

    @property
    def ai_base_url(self) -> str:
        return self.openai_base_url or self.jojocode_base_url


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
