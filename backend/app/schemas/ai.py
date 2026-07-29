from pydantic import BaseModel, Field

from app.schemas.task import TaskCreate, TaskRead


class AnalyzeTextRequest(BaseModel):
    text: str = Field(min_length=1, max_length=8000)
    timezone: str = "Asia/Shanghai"


class AnalyzeTextResponse(BaseModel):
    tasks: list[TaskRead]


class VoiceAnalyzeResponse(BaseModel):
    transcript: str
    tasks: list[TaskRead]


class ExtractedTasks(BaseModel):
    tasks: list[TaskCreate]
