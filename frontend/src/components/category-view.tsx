"use client";

import { TaskCard } from "@/components/task-card";
import { EmptyState } from "@/components/ui/empty-state";
import type { Task } from "@/types/task";

const categories: Task["category"][] = ["学习", "工作", "购物", "生活", "健康", "旅行", "财务", "家庭", "娱乐", "其它"];

export function CategoryView({ tasks, onToggle }: { tasks: Task[]; onToggle: (task: Task) => void }) {
  const activeTasks = tasks.filter((task) => !task.completed);
  if (activeTasks.length === 0) {
    return <EmptyState title="没有未完成任务" description="完成得很清爽。" />;
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {categories.map((category) => {
        const items = activeTasks.filter((task) => task.category === category);
        if (items.length === 0) return null;
        return (
          <section key={category} className="rounded-lg border bg-card/62 p-4 shadow-panel backdrop-blur">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">{category}</h2>
              <span className="rounded-full bg-muted/80 px-3 py-1 text-xs font-medium text-muted-foreground">{items.length}</span>
            </div>
            <div className="space-y-3">
              {items.map((task) => (
                <TaskCard key={task.id} task={task} compact onToggle={() => onToggle(task)} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
