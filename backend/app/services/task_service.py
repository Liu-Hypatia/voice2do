from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.task import Task
from app.schemas.task import TaskCreate, TaskUpdate


class TaskService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list_tasks(self, status_filter: str | None = None) -> list[Task]:
        statement = select(Task).order_by(Task.completed.asc(), Task.date.is_(None), Task.date.asc(), Task.created_at.desc())
        if status_filter == "completed":
            statement = statement.where(Task.completed.is_(True))
        elif status_filter == "active":
            statement = statement.where(Task.completed.is_(False))
        return list(self.db.scalars(statement).all())

    def get_task(self, task_id: int) -> Task | None:
        return self.db.get(Task, task_id)

    def create_task(self, payload: TaskCreate) -> Task:
        task = Task(**payload.model_dump())
        self.db.add(task)
        self.db.commit()
        self.db.refresh(task)
        return task

    def bulk_create_tasks(self, payloads: list[TaskCreate]) -> list[Task]:
        tasks = [Task(**payload.model_dump()) for payload in payloads]
        self.db.add_all(tasks)
        self.db.commit()
        for task in tasks:
            self.db.refresh(task)
        return tasks

    def update_task(self, task_id: int, payload: TaskUpdate) -> Task | None:
        task = self.get_task(task_id)
        if task is None:
            return None
        for field, value in payload.model_dump(exclude_unset=True).items():
            setattr(task, field, value)
        self.db.commit()
        self.db.refresh(task)
        return task

    def delete_task(self, task_id: int) -> bool:
        task = self.get_task(task_id)
        if task is None:
            return False
        self.db.delete(task)
        self.db.commit()
        return True
