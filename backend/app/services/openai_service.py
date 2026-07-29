import json
import re
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

from fastapi import UploadFile
from openai import AsyncOpenAI, OpenAIError

from app.core.config import settings
from app.core.errors import Voice2DoError
from app.schemas.task import TaskCreate


CATEGORIES = ["学习", "工作", "购物", "生活", "健康", "旅行", "财务", "家庭", "娱乐", "其它"]


class OpenAIService:
    def __init__(self) -> None:
        client_kwargs = {"api_key": settings.ai_api_key}
        if settings.ai_base_url:
            client_kwargs["base_url"] = settings.ai_base_url
        self.client = AsyncOpenAI(**client_kwargs) if settings.ai_api_key else None

    async def transcribe_audio(self, audio: UploadFile) -> str:
        if self.client is None:
            raise Voice2DoError("语音识别需要配置 OPENAI_API_KEY 或 JOJOCODE_API_KEY。使用第三方接口时还需要配置 OPENAI_BASE_URL 或 JOJOCODE_BASE_URL。")

        content = await audio.read()
        if not content:
            raise Voice2DoError("音频文件为空。")

        try:
            transcript = await self.client.audio.transcriptions.create(
                model=settings.openai_transcribe_model,
                file=(audio.filename or "voice.webm", content, audio.content_type or "audio/webm"),
                response_format="text",
            )
        except OpenAIError as exc:
            raise Voice2DoError(
                "语音识别接口调用失败。请确认第三方接口支持 OpenAI 兼容的 /audio/transcriptions，"
                "或在前端使用浏览器实时转写兜底。",
                status_code=502,
            ) from exc
        return str(transcript).strip()

    async def analyze_text(self, text: str, timezone: str = "Asia/Shanghai") -> list[TaskCreate]:
        if not text.strip():
            raise Voice2DoError("待分析文本不能为空。")

        if self.client is None:
            return self._fallback_analyze(text, timezone)

        today = datetime.now(ZoneInfo(timezone)).date()
        schema = self._json_schema()
        system_prompt = (
            "你是 Voice2Do 的任务规划引擎。你的工作不是复述文本，而是进行语义理解、"
            "任务拆分、去重、合并相似任务、日期时间归一化、分类和艾森豪威尔四象限分析。"
            "必须输出严格 JSON。日期使用 YYYY-MM-DD；时间使用 HH:MM；无法确定则为 null。"
            "如果只出现上午、下午、晚上、中午等时间段且没有明天、后天、下周等未来限定词，日期按今天处理。"
        )
        user_prompt = f"今天日期是 {today.isoformat()}，用户时区是 {timezone}。\n请分析以下自然语言输入并生成任务：\n{text}"

        try:
            response = await self.client.responses.create(
                model=settings.openai_reasoning_model,
                input=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                text={"format": {"type": "json_schema", "name": "voice2do_tasks", "schema": schema, "strict": True}},
            )
            return self._parse_tasks(response.output_text)
        except (AttributeError, OpenAIError, Voice2DoError):
            pass

        try:
            raw = await self._analyze_with_chat_completions(system_prompt, user_prompt, json_mode=True)
            return self._parse_tasks(raw)
        except (OpenAIError, Voice2DoError):
            pass

        try:
            raw = await self._analyze_with_chat_completions(system_prompt, user_prompt, json_mode=False)
            return self._parse_tasks(raw)
        except (OpenAIError, Voice2DoError):
            return self._fallback_analyze(text, timezone)

    async def _analyze_with_chat_completions(self, system_prompt: str, user_prompt: str, json_mode: bool) -> str:
        if self.client is None:
            raise Voice2DoError("AI 服务未配置。")

        kwargs = {
            "model": settings.openai_reasoning_model,
            "messages": [
                {"role": "system", "content": f"{system_prompt} 只返回 JSON，不要使用 Markdown。"},
                {"role": "user", "content": f"{user_prompt}\n\nJSON Schema:\n{json.dumps(self._json_schema(), ensure_ascii=False)}"},
            ],
        }
        if json_mode:
            kwargs["response_format"] = {"type": "json_object"}

        response = await self.client.chat.completions.create(**kwargs)

        return response.choices[0].message.content or ""

    def _parse_tasks(self, raw: str) -> list[TaskCreate]:
        try:
            parsed = json.loads(self._extract_json(raw))
            return [TaskCreate(**item) for item in parsed.get("tasks", [])]
        except (json.JSONDecodeError, TypeError, ValueError) as exc:
            raise Voice2DoError(f"AI 返回格式无法解析：{exc}") from exc

    def _extract_json(self, raw: str) -> str:
        text = raw.strip()
        if text.startswith("```"):
            text = re.sub(r"^```(?:json)?\s*", "", text)
            text = re.sub(r"\s*```$", "", text).strip()
        if text.startswith("{") and text.endswith("}"):
            return text
        match = re.search(r"\{.*\}", text, flags=re.DOTALL)
        if match:
            return match.group(0)
        return text

    def _json_schema(self) -> dict:
        return {
            "type": "object",
            "additionalProperties": False,
            "properties": {
                "tasks": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "additionalProperties": False,
                        "properties": {
                            "title": {"type": "string"},
                            "description": {"type": "string"},
                            "category": {"type": "string", "enum": CATEGORIES},
                            "importance": {"type": "integer", "minimum": 0, "maximum": 100},
                            "urgency": {"type": "integer", "minimum": 0, "maximum": 100},
                            "quadrant": {"type": "string", "enum": ["第一象限", "第二象限", "第三象限", "第四象限"]},
                            "date": {"anyOf": [{"type": "string"}, {"type": "null"}]},
                            "time": {"anyOf": [{"type": "string"}, {"type": "null"}]},
                            "deadline": {"anyOf": [{"type": "string"}, {"type": "null"}]},
                            "location": {"anyOf": [{"type": "string"}, {"type": "null"}]},
                            "people": {"anyOf": [{"type": "string"}, {"type": "null"}]},
                            "estimated_minutes": {"anyOf": [{"type": "integer", "minimum": 1, "maximum": 1440}, {"type": "null"}]},
                            "completed": {"type": "boolean"},
                            "ai_reason": {"type": "string"},
                            "source_text": {"type": "string"},
                        },
                        "required": [
                            "title",
                            "description",
                            "category",
                            "importance",
                            "urgency",
                            "quadrant",
                            "date",
                            "time",
                            "deadline",
                            "location",
                            "people",
                            "estimated_minutes",
                            "completed",
                            "ai_reason",
                            "source_text",
                        ],
                    },
                }
            },
            "required": ["tasks"],
        }

    def _fallback_analyze(self, text: str, timezone: str) -> list[TaskCreate]:
        today = datetime.now(ZoneInfo(timezone)).date()
        chunks = [chunk.strip() for chunk in re.split(r"[。！？!?；;\n]+", text) if chunk.strip()]
        seen: set[str] = set()
        tasks: list[TaskCreate] = []

        for chunk in chunks:
            normalized = re.sub(r"^(今天|明天|后天|今晚|晚上|下午|上午|周[一二三四五六日天]|下个月)", "", chunk).strip()
            title = self._clean_title(normalized or chunk)
            if title in seen:
                continue
            seen.add(title)

            task_date, task_time = self._resolve_time(chunk, today)
            category = self._guess_category(chunk)
            importance, urgency = self._score_priority(chunk, task_date, today, category)
            quadrant = self._quadrant(importance, urgency)
            location = self._find_first(chunk, ["图书馆", "医院", "学校", "公司", "家里", "办公室", "超市", "机场"])
            people = self._find_first(chunk, ["老师", "同学", "妈妈", "爸爸", "父母", "朋友", "领导", "客户", "导师"])

            tasks.append(
                TaskCreate(
                    title=title,
                    description=f"由原始输入自动整理：{chunk}",
                    category=category,
                    importance=importance,
                    urgency=urgency,
                    quadrant=quadrant,
                    date=task_date.isoformat() if task_date else None,
                    time=task_time,
                    deadline=f"{task_date.isoformat()} {task_time or '23:59'}" if task_date else None,
                    location=location,
                    people=people,
                    estimated_minutes=self._estimate_minutes(chunk, category),
                    completed=False,
                    ai_reason=self._reason(chunk, importance, urgency, quadrant),
                    source_text=chunk,
                )
            )
        return tasks

    def _clean_title(self, text: str) -> str:
        replacements = {
            "把": "",
            "给": "给",
            "发给": "发送给",
            "交": "提交",
            "买": "购买",
        }
        title = text
        for old, new in replacements.items():
            title = title.replace(old, new)
        return title[:80].strip("，, ")

    def _resolve_time(self, text: str, today: date) -> tuple[date | None, str | None]:
        if "后天" in text:
            resolved = today + timedelta(days=2)
        elif "明天" in text:
            resolved = today + timedelta(days=1)
        elif "下个月" in text:
            month = today.month + 1
            year = today.year + (1 if month == 13 else 0)
            month = 1 if month == 13 else month
            resolved = date(year, month, min(today.day, 28))
        elif "周" in text:
            weekday_map = {"一": 0, "二": 1, "三": 2, "四": 3, "五": 4, "六": 5, "日": 6, "天": 6}
            match = re.search(r"周([一二三四五六日天])", text)
            target = weekday_map.get(match.group(1), today.weekday()) if match else today.weekday()
            delta = (target - today.weekday()) % 7
            resolved = today + timedelta(days=delta or 7)
        elif "今天" in text or "今晚" in text:
            resolved = today
        else:
            resolved = None

        if "早上" in text or "上午" in text:
            resolved_time = "09:00"
        elif "中午" in text:
            resolved_time = "12:00"
        elif "下午" in text:
            resolved_time = "15:00"
        elif "晚上" in text or "今晚" in text:
            resolved_time = "20:00"
        else:
            resolved_time = None

        if resolved is None and resolved_time is not None:
            resolved = today

        return resolved, resolved_time

    def _guess_category(self, text: str) -> str:
        rules = {
            "学习": ["作业", "课程", "考试", "论文", "统计学", "复习", "导师"],
            "工作": ["简历", "腾讯", "客户", "领导", "会议", "项目", "公司"],
            "购物": ["买", "购买", "牛奶", "超市"],
            "健康": ["医院", "体检", "看病", "健身"],
            "旅行": ["护照", "机票", "酒店", "旅行"],
            "财务": ["报销", "发票", "账单", "还款"],
            "家庭": ["妈妈", "爸爸", "父母", "家人"],
            "娱乐": ["电影", "游戏", "聚会"],
            "生活": ["打电话", "整理", "取快递"],
        }
        for category, keywords in rules.items():
            if any(keyword in text for keyword in keywords):
                return category
        return "其它"

    def _score_priority(self, text: str, task_date: date | None, today: date, category: str) -> tuple[int, int]:
        importance = 60 if category in {"学习", "工作", "健康", "财务"} else 40
        urgency = 35
        if any(word in text for word in ["截止", "交", "提交", "必须", "办理"]):
            importance += 20
        if task_date is not None:
            days = (task_date - today).days
            urgency = 90 if days <= 1 else 70 if days <= 3 else 45
        return min(100, importance), min(100, urgency)

    def _quadrant(self, importance: int, urgency: int) -> str:
        if importance >= 60 and urgency >= 60:
            return "第一象限"
        if importance >= 60 and urgency < 60:
            return "第二象限"
        if importance < 60 and urgency >= 60:
            return "第三象限"
        return "第四象限"

    def _reason(self, text: str, importance: int, urgency: int, quadrant: str) -> str:
        return f"该任务来自“{text}”。综合语义判断，重要程度为 {importance}，紧急程度为 {urgency}，因此归入{quadrant}。"

    def _find_first(self, text: str, words: list[str]) -> str | None:
        for word in words:
            if word in text:
                return word
        return None

    def _estimate_minutes(self, text: str, category: str) -> int:
        if category in {"购物", "生活", "家庭"}:
            return 20
        if category in {"学习", "工作"}:
            return 60
        if "办理" in text:
            return 90
        return 30
