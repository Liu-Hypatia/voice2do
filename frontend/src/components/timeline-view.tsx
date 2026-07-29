"use client";

import { TaskCard } from "@/components/task-card";
import { EmptyState } from "@/components/ui/empty-state";
import type { Task } from "@/types/task";

export function TimelineView({ tasks, onToggle }: { tasks: Task[]; onToggle: (task: Task) => void }) {
  const groups = tasks.reduce<Record<string, Task[]>>((acc, task) => {
    const key = task.date || "未安排日期";
    acc[key] = acc[key] ? [...acc[key], task] : [task];
    return acc;
  }, {});

  const keys = Object.keys(groups).sort((a, b) => (a === "未安排日期" ? 1 : b === "未安排日期" ? -1 : a.localeCompare(b)));
  if (keys.length === 0) {
    return <EmptyState title="时间轴为空" description="有日期的任务会自动排到这里。" />;
  }

  return (
    <div className="space-y-5">
      {keys.map((key) => (
        <section key={key} className="grid gap-4 lg:grid-cols-[160px_1fr]">
          <h2 className="text-lg font-semibold">{key}</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {groups[key].map((task) => (
              <TaskCard key={task.id} task={task} compact onToggle={() => onToggle(task)} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
