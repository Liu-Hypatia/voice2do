"use client";

import { CalendarDays, CheckCircle2, LayoutGrid, ListTodo, Tags, TimerReset } from "lucide-react";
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

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 lg:px-10">
      <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-4xl font-semibold">Todo 主页</h1>
          <p className="mt-2 text-muted-foreground">按时间、分类和四象限查看 AI 整理后的任务。</p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Button key={tab.key} size="sm" variant={mode === tab.key ? "default" : "secondary"} onClick={() => setMode(tab.key)}>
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
            <div key={index} className="h-44 animate-pulse rounded-lg bg-muted" />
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
