import type { Task, TaskPayload } from "@/types/task";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...init?.headers
    }
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "请求失败" }));
    throw new Error(error.detail || "请求失败");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export function getTasks() {
  return request<Task[]>("/api/tasks");
}

export function getTask(id: number) {
  return request<Task>(`/api/tasks/${id}`);
}

export function updateTask(id: number, payload: TaskPayload) {
  return request<Task>(`/api/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
}

export function deleteTask(id: number) {
  return request<void>(`/api/tasks/${id}`, { method: "DELETE" });
}

export function analyzeText(text: string) {
  return request<{ tasks: Task[] }>("/api/analyze/text", {
    method: "POST",
    body: JSON.stringify({ text, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Shanghai" })
  });
}

export function analyzeVoice(blob: Blob) {
  const formData = new FormData();
  formData.append("audio", blob, "voice.webm");
  formData.append("timezone", Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Shanghai");
  return request<{ transcript: string; tasks: Task[] }>("/api/voice/analyze", {
    method: "POST",
    body: formData
  });
}
