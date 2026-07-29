"use client";

import Link from "next/link";
import { CalendarDays, CheckCircle2, LayoutGrid, ListTodo, Mic, Tags, TimerReset } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CategoryView } from "@/components/category-view";
import { QuadrantBoard } from "@/components/quadrant-board";
import { TaskCard } from "@/components/task-card";
import { TimelineView } from "@/components/timeline-view";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { getTasks, updateTask } from "@/lib/api";
import type { Task } from "@/types/task";

type ViewMode = "today" | "future" | "completed" | "quadrant" | "category" | "timeline";

const tabs: Array<{ key: ViewMode; label: string; icon: React.ElementType }> = [
  { key: "today", label: "今日", icon: ListTodo },
  { key: "future", label: "未来", icon: CalendarDays },
  { key: "completed", label: "已完成", icon: CheckCircle2 },
  { key: "quadrant", label: "四象限", icon: LayoutGrid },
  { key: "category", label: "分类", icon: Tags },
  { key: "timeline", label: "时间轴", icon: TimerReset }
];

export default function TodosPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<ViewMode>("today");

  async function loadTasks() {
    setLoading(true);
    try {
      setTasks(await getTasks());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTasks();
  }, []);

  async function toggleTask(task: Task) {
    const updated = await updateTask(task.id, { completed: !task.completed });
    setTasks((current) => current.map((item) => (item.id === task.id ? updated : item)));
  }

  const today = new Date().toISOString().slice(0, 10);
  const visibleTasks = useMemo(() => {
    if (mode === "today") return tasks.filter((task) => !task.completed && (task.date === today || (!task.date && Boolean(task.time))));
    if (mode === "future") return tasks.filter((task) => !task.completed && ((!task.date && !task.time) || Boolean(task.date && task.date > today)));
    if (mode === "completed") return tasks.filter((task) => task.completed);
    return tasks;
  }, [mode, tasks, today]);
  const activeCount = tasks.filter((task) => !task.completed).length;
  const completedCount = tasks.filter((task) => task.completed).length;
  const urgentImportantCount = tasks.filter((task) => !task.completed && task.quadrant === "第一象限").length;

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 lg:px-10">
      <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-4xl font-semibold">任务</h1>
          <p className="mt-2 text-muted-foreground">按时间、分类和四象限查看 AI 整理后的任务。</p>
        </div>
        <Button asChild>
          <Link href="/record">
            <Mic className="h-4 w-4" />
            新建
          </Link>
        </Button>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {[
          { label: "未完成", value: activeCount },
          { label: "第一象限", value: urgentImportantCount },
          { label: "已完成", value: completedCount }
        ].map((item) => (
          <div key={item.label} className="rounded-lg border bg-card/62 p-4 shadow-panel backdrop-blur">
            <p className="text-2xl font-semibold">{item.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="mb-7 overflow-x-auto rounded-full bg-muted/70 p-1">
        <div className="flex min-w-max gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Button
                key={tab.key}
                size="sm"
                variant={mode === tab.key ? "default" : "ghost"}
                onClick={() => setMode(tab.key)}
                className={mode === tab.key ? "shadow-panel" : ""}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </Button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-44 animate-pulse rounded-lg bg-muted/72" />
          ))}
        </div>
      ) : mode === "quadrant" ? (
        <QuadrantBoard tasks={tasks.filter((task) => !task.completed)} onToggle={toggleTask} />
      ) : mode === "category" ? (
        <CategoryView tasks={tasks} onToggle={toggleTask} />
      ) : mode === "timeline" ? (
        <TimelineView tasks={tasks} onToggle={toggleTask} />
      ) : visibleTasks.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleTasks.map((task) => (
            <TaskCard key={task.id} task={task} onToggle={() => toggleTask(task)} />
          ))}
        </div>
      ) : (
        <EmptyState title="这里暂时是空的" description="去录音页说出你的想法，AI 会自动整理成待办。" />
      )}
    </main>
  );
}
