from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

TaskCategory = Literal["学习", "工作", "购物", "生活", "健康", "旅行", "财务", "家庭", "娱乐", "其它"]
TaskQuadrant = Literal["第一象限", "第二象限", "第三象限", "第四象限"]


class TaskBase(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    description: str = ""
    category: TaskCategory = "其它"
    importance: int = Field(default=50, ge=0, le=100)
    urgency: int = Field(default=50, ge=0, le=100)
    quadrant: TaskQuadrant = "第四象限"
    date: str | None = None
    time: str | None = None
    deadline: str | None = None
    location: str | None = None
    people: str | None = None
    estimated_minutes: int | None = Field(default=None, ge=1, le=1440)
    ai_reason: str = ""
    source_text: str = ""


class TaskCreate(TaskBase):
    completed: bool = False


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=160)
    description: str | None = None
    category: TaskCategory | None = None
    importance: int | None = Field(default=None, ge=0, le=100)
    urgency: int | None = Field(default=None, ge=0, le=100)
    quadrant: TaskQuadrant | None = None
    date: str | None = None
    time: str | None = None
    deadline: str | None = None
    location: str | None = None
    people: str | None = None
    estimated_minutes: int | None = Field(default=None, ge=1, le=1440)
    completed: bool | None = None
    ai_reason: str | None = None


class TaskRead(TaskBase):
    id: int
    completed: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
