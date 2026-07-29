from datetime import datetime

from sqlalchemy import Boolean, DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(160), index=True)
    description: Mapped[str] = mapped_column(Text, default="")
    category: Mapped[str] = mapped_column(String(24), index=True, default="其它")
    importance: Mapped[int] = mapped_column(Integer, default=50)
    urgency: Mapped[int] = mapped_column(Integer, default=50)
    quadrant: Mapped[str] = mapped_column(String(32), index=True, default="第四象限")
    date: Mapped[str | None] = mapped_column(String(20), nullable=True, index=True)
    time: Mapped[str | None] = mapped_column(String(12), nullable=True)
    deadline: Mapped[str | None] = mapped_column(String(32), nullable=True)
    location: Mapped[str | None] = mapped_column(String(80), nullable=True)
    people: Mapped[str | None] = mapped_column(String(160), nullable=True)
    estimated_minutes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    completed: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    ai_reason: Mapped[str] = mapped_column(Text, default="")
    source_text: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
