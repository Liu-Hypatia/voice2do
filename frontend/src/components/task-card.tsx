"use client";

import Link from "next/link";
import { Calendar, CheckCircle2, Circle, Clock, MapPin, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Task } from "@/types/task";

export function TaskCard({ task, compact = false, onToggle }: { task: Task; compact?: boolean; onToggle?: () => void }) {
  return (
    <article className="rounded-lg border bg-card/88 p-4 shadow-panel transition hover:-translate-y-0.5 hover:shadow-soft">
      <div className="flex gap-3">
        <Button variant="icon" size="icon" onClick={onToggle} aria-label={task.completed ? "标记未完成" : "标记完成"}>
          {task.completed ? <CheckCircle2 className="h-5 w-5 text-accent" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
        </Button>
        <div className="min-w-0 flex-1">
          <Link href={`/tasks/${task.id}`} className={`block font-semibold ${task.completed ? "text-muted-foreground line-through" : ""}`}>
            {task.title}
          </Link>
          {!compact && <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{task.description || task.ai_reason}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge>{task.category}</Badge>
            <Badge variant="secondary">{task.quadrant}</Badge>
            <Badge variant="secondary">重 {task.importance}</Badge>
            <Badge variant="secondary">急 {task.urgency}</Badge>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
            {task.date && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {task.date}
              </span>
            )}
            {task.time && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {task.time}
              </span>
            )}
            {task.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {task.location}
              </span>
            )}
            {task.people && (
              <span className="inline-flex items-center gap-1">
                <UserRound className="h-3.5 w-3.5" />
                {task.people}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
