# Voice2Do API

## Health

`GET /health`

返回服务状态。

## 文本分析

`POST /api/analyze/text`

```json
{
  "text": "明天下午把简历发给腾讯。晚上买牛奶。",
  "timezone": "Asia/Shanghai"
}
```

返回保存后的任务列表。

## 语音分析

`POST /api/voice/analyze`

表单字段：

- `audio`: 音频文件
- `timezone`: 时区，默认 `Asia/Shanghai`

返回转写文本与保存后的任务列表。

## 任务管理

- `GET /api/tasks`
- `GET /api/tasks?status=active`
- `GET /api/tasks?status=completed`
- `POST /api/tasks`
- `GET /api/tasks/{task_id}`
- `PATCH /api/tasks/{task_id}`
- `DELETE /api/tasks/{task_id}`
