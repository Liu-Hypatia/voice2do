"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Check, Loader2, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { deleteTask, getTask, updateTask } from "@/lib/api";
import type { Task, TaskPayload } from "@/types/task";

export default function TaskDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [task, setTask] = useState<Task | null>(null);
  const [form, setForm] = useState<TaskPayload>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getTask(Number(params.id)).then((result) => {
      setTask(result);
      setForm(result);
    });
  }, [params.id]);

  async function handleSave() {
    setSaving(true);
    try {
      const updated = await updateTask(Number(params.id), form);
      setTask(updated);
      setForm(updated);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    await deleteTask(Number(params.id));
    router.push("/todos");
  }

  if (!task) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-5 py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-8 sm:px-8">
      <Button asChild variant="ghost" className="mb-5">
        <Link href="/todos">
          <ArrowLeft className="h-4 w-4" />
          返回
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader>
            <CardTitle>编辑任务</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input value={form.title ?? ""} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="任务标题" />
            <Textarea
              value={form.description ?? ""}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              rows={5}
              placeholder="任务描述"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input value={form.category ?? ""} onChange={(event) => setForm({ ...form, category: event.target.value as Task["category"] })} placeholder="分类" />
              <Input value={form.quadrant ?? ""} onChange={(event) => setForm({ ...form, quadrant: event.target.value as Task["quadrant"] })} placeholder="四象限" />
              <Input value={form.date ?? ""} onChange={(event) => setForm({ ...form, date: event.target.value || null })} placeholder="日期 YYYY-MM-DD" />
              <Input value={form.time ?? ""} onChange={(event) => setForm({ ...form, time: event.target.value || null })} placeholder="时间 HH:MM" />
              <Input value={form.location ?? ""} onChange={(event) => setForm({ ...form, location: event.target.value || null })} placeholder="地点" />
              <Input value={form.people ?? ""} onChange={(event) => setForm({ ...form, people: event.target.value || null })} placeholder="相关人物" />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                保存
              </Button>
              <Button variant="secondary" onClick={() => setForm({ ...form, completed: !form.completed })}>
                {form.completed ? "标记未完成" : "标记完成"}
              </Button>
              <Button variant="destructive" onClick={handleDelete}>
                <Trash2 className="h-4 w-4" />
                删除
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI 分析原因</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-7 text-muted-foreground">
            <p>{task.ai_reason || "暂无分析原因。"}</p>
            <div className="grid gap-3">
              {[
                ["重要程度", task.importance],
                ["紧急程度", task.urgency],
                ["截止时间", task.deadline || "未识别"],
                ["预计耗时", task.estimated_minutes ? `${task.estimated_minutes} 分钟` : "未估算"]
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-muted/62 p-4">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="mt-1 font-semibold text-foreground">{value}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
