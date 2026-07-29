# Voice2Do

想到即做到。

Voice2Do 是一款 AI 智能任务管理工具。用户只需要自然地说出脑海里的想法，系统会完成语音识别、语义理解、任务拆分、日期识别、自动分类和四象限优先级分析，最终生成结构化 Todo List。

## 技术栈

- 前端：Next.js、React、TypeScript、Tailwind CSS、shadcn/ui 风格组件
- 后端：FastAPI、Python、SQLAlchemy
- 数据库：SQLite
- AI：OpenAI Whisper API、OpenAI Responses API
- 部署：Vercel（前端）、Railway（后端）

## 项目结构

```text
Voice2Do/
├─ backend/              # FastAPI 后端
├─ frontend/             # Next.js 前端
├─ database/             # SQLite 数据库目录
├─ docs/                 # 产品与接口文档
├─ public/               # 根级公共资产占位
└─ README.md
```

## 环境要求

- Node.js 20+
- Python 3.11+
- OpenAI API Key（可选；未配置时后端会使用本地规则分析文本，语音识别需要 API Key）

## 后端安装与运行

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

后端默认使用 `../database/voice2do.db`。如需启用 OpenAI 能力，请在 `backend/.env` 中配置：

```env
OPENAI_API_KEY=your_api_key
```

## 前端安装与运行

```bash
cd frontend
npm install
copy .env.example .env.local
npm run dev
```

默认前端地址为 `http://localhost:3000`，默认后端地址为 `http://localhost:8000`。

## 部署

### Railway 后端

1. 在 Railway 新建服务并指向 `backend` 目录。
2. 配置环境变量：

```env
OPENAI_API_KEY=your_api_key
DATABASE_URL=sqlite:///./voice2do.db
BACKEND_CORS_ORIGINS=https://your-vercel-domain.vercel.app
```

3. Railway 会根据 `Procfile` 启动：

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

### Vercel 前端

1. 在 Vercel 新建项目并选择 `frontend` 目录。
2. 配置环境变量：

```env
NEXT_PUBLIC_API_BASE_URL=https://your-railway-domain.up.railway.app
```

3. 直接部署。

## MVP 功能

- 用户录音并上传
- Whisper 语音识别
- AI 自动拆分任务
- AI 自动识别日期、时间、地点、人物、截止时间
- AI 自动分类
- 艾森豪威尔四象限优先级分析
- 本地 SQLite 保存任务
- 查看、编辑、删除、完成任务
- 今日、未来、已完成、四象限、分类、时间轴视图
- 浅色模式与深色模式

## 开发说明

后端采用分层结构：路由层负责 HTTP 协议，服务层负责 AI 与任务业务逻辑，模型层负责数据库结构，Schema 层负责接口类型。前端采用 App Router，接口调用统一封装在 `src/lib/api.ts`，任务类型统一定义在 `src/types/task.ts`。

## 未来规划

- 用户账户与多端同步
- 日历集成
- 通知与提醒
- 任务复盘与周报
- 多语言语音输入
- 更完整的任务依赖与项目管理能力
- 向量记忆，用于理解用户长期偏好
