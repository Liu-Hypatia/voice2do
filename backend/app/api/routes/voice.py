from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.schemas.ai import AnalyzeTextRequest, AnalyzeTextResponse, VoiceAnalyzeResponse
from app.services.openai_service import OpenAIService
from app.services.task_service import TaskService

router = APIRouter()


@router.post("/voice/analyze", response_model=VoiceAnalyzeResponse)
async def analyze_voice(
    audio: UploadFile = File(...),
    timezone: str = Form(default="Asia/Shanghai"),
    db: Session = Depends(get_db),
) -> VoiceAnalyzeResponse:
    ai_service = OpenAIService()
    transcript = await ai_service.transcribe_audio(audio)
    extracted_tasks = await ai_service.analyze_text(transcript, timezone=timezone)
    saved_tasks = TaskService(db).bulk_create_tasks(extracted_tasks)
    return VoiceAnalyzeResponse(transcript=transcript, tasks=saved_tasks)


@router.post("/analyze/text", response_model=AnalyzeTextResponse)
async def analyze_text(payload: AnalyzeTextRequest, db: Session = Depends(get_db)) -> AnalyzeTextResponse:
    ai_service = OpenAIService()
    extracted_tasks = await ai_service.analyze_text(payload.text, timezone=payload.timezone)
    saved_tasks = TaskService(db).bulk_create_tasks(extracted_tasks)
    return AnalyzeTextResponse(tasks=saved_tasks)
