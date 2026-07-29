"use client";

import Link from "next/link";
import { BrainCircuit, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AnalyzePage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 items-center justify-center px-5 py-8 sm:px-8">
      <section className="w-full rounded-lg border bg-card/88 p-8 text-center shadow-soft">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary">
          <BrainCircuit className="h-10 w-10" />
        </div>
        <h1 className="mt-8 text-3xl font-semibold">AI 正在理解内容</h1>
        <p className="mx-auto mt-3 max-w-lg leading-7 text-muted-foreground">
          Voice2Do 会拆分任务、识别时间地点人物，并完成四象限优先级分析。
        </p>
        <div className="mt-8 flex items-center justify-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          语义整理中
        </div>
        <Button asChild className="mt-8" variant="secondary">
          <Link href="/record">返回录音页</Link>
        </Button>
      </section>
    </main>
  );
}
