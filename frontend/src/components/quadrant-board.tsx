"use client";

import { TaskCard } from "@/components/task-card";
import { EmptyState } from "@/components/ui/empty-state";
import type { Task } from "@/types/task";

const quadrants: Array<{ key: Task["quadrant"]; title: string; hint: string }> = [
  { key: "第一象限", title: "重要 + 紧急", hint: "立即处理" },
  { key: "第二象限", title: "重要 + 不紧急", hint: "主动安排" },
  { key: "第三象限", title: "紧急 + 不重要", hint: "压缩或委托" },
  { key: "第四象限", title: "不重要 + 不紧急", hint: "延后处理" }
];

export function QuadrantBoard({ tasks, onToggle }: { tasks: Task[]; onToggle: (task: Task) => void }) {
  if (tasks.length === 0) {
    return <EmptyState title="四象限为空" description="录入任务后，AI 会自动判断象限。" />;
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {quadrants.map((quadrant) => {
        const items = tasks.filter((task) => task.quadrant === quadrant.key);
        return (
          <section key={quadrant.key} className="min-h-72 rounded-lg border bg-card/62 p-4 shadow-panel backdrop-blur">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">{quadrant.title}</h2>
                <p className="text-sm text-muted-foreground">{quadrant.key} · {quadrant.hint}</p>
              </div>
              <span className="rounded-full bg-muted/80 px-3 py-1 text-xs font-medium text-muted-foreground">{items.length}</span>
            </div>
            <div className="space-y-3">
              {items.length > 0 ? (
                items.map((task) => <TaskCard key={task.id} task={task} compact onToggle={() => onToggle(task)} />)
              ) : (
                <div className="rounded-lg border border-dashed bg-card/35 p-5 text-sm text-muted-foreground">暂无任务</div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
