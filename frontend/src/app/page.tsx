"use client";

import Link from "next/link";
import { ArrowRight, BrainCircuit, CalendarClock, Layers3, Mic, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { TaskCard } from "@/components/task-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { getTasks } from "@/lib/api";
import type { Task } from "@/types/task";

export default function HomePage() {
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTasks()
      .then((tasks) => setRecentTasks(tasks.slice(0, 3)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 py-8 sm:px-8 lg:px-10">
      <section className="grid min-h-[calc(100vh-7rem)] items-center gap-12 pb-10 lg:grid-cols-[1.05fr_440px]">
        <div className="max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card/80 px-4 py-2 text-sm text-muted-foreground shadow-panel backdrop-blur">
            <Sparkles className="h-4 w-4 text-accent" />
            用户负责思考，AI 负责整理
          </div>
          <h1 className="max-w-2xl text-5xl font-semibold tracking-normal text-foreground sm:text-6xl lg:text-7xl">Voice2Do</h1>
          <p className="mt-5 text-2xl font-medium text-muted-foreground sm:text-3xl">想到即做到。</p>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
            说出脑海里的想法，AI 自动拆分任务、识别时间、分类并完成四象限优先级分析。
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/record">
                <Mic className="h-5 w-5" />
                开始录音
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/todos">
                查看任务
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
          </div>

          <div className="mt-10 grid max-w-2xl gap-3 sm:grid-cols-3">
            {[
              { icon: BrainCircuit, label: "语义理解", value: "自然表达" },
              { icon: CalendarClock, label: "时间识别", value: "自动归档" },
              { icon: Layers3, label: "四象限", value: "优先级清晰" }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="rounded-lg border bg-card/62 p-4 shadow-panel backdrop-blur">
                  <Icon className="mb-3 h-5 w-5 text-primary" />
                  <p className="text-sm font-semibold">{item.value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{item.label}</p>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="rounded-lg border bg-card/58 p-5 shadow-lift backdrop-blur-xl">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">最近任务</h2>
              <p className="text-sm text-muted-foreground">AI 整理后的待办</p>
            </div>
            <span className="rounded-full bg-muted/80 px-3 py-1 text-xs font-medium text-muted-foreground">Live</span>
          </div>
          <div className="space-y-3">
            {loading ? (
              Array.from({ length: 3 }).map((_, index) => <div key={index} className="h-28 animate-pulse rounded-lg bg-muted/70" />)
            ) : recentTasks.length > 0 ? (
              recentTasks.map((task) => <TaskCard key={task.id} task={task} compact />)
            ) : (
              <EmptyState title="还没有任务" description="录一段想法，Voice2Do 会帮你整理成清晰待办。" />
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 p-2 pt-3 text-xs text-muted-foreground">
            <div>
              <p className="font-medium text-foreground">自动拆分</p>
              <p className="mt-1">一句话变多条任务</p>
            </div>
            <div>
              <p className="font-medium text-foreground">本地保存</p>
              <p className="mt-1">随时编辑和完成</p>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
