"use client";

import { useRouter } from "next/navigation";
import { Loader2, Mic, Square, WandSparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useRecorder } from "@/hooks/use-recorder";
import { analyzeText, analyzeVoice } from "@/lib/api";

export default function RecordPage() {
  const router = useRouter();
  const recorder = useRecorder();
  const [manualText, setManualText] = useState("");
  const [transcript, setTranscript] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");

  const statusText = useMemo(() => {
    if (isAnalyzing) return "AI 正在理解内容";
    if (recorder.isRecording) return "正在录音";
    if (recorder.audioBlob) return "录音已完成";
    return "准备就绪";
  }, [isAnalyzing, recorder.audioBlob, recorder.isRecording]);

  async function handlePrimaryAction() {
    setError("");
    if (recorder.isRecording) {
      recorder.stop();
      return;
    }
    await recorder.start();
  }

  async function handleAnalyzeVoice() {
    if (!recorder.audioBlob) return;
    setIsAnalyzing(true);
    setError("");
    try {
      const result = await analyzeVoice(recorder.audioBlob);
      setTranscript(result.transcript);
      router.push("/todos");
    } catch (err) {
      setError(err instanceof Error ? err.message : "分析失败，请稍后重试。");
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function handleAnalyzeText() {
    if (!manualText.trim()) return;
    setIsAnalyzing(true);
    setError("");
    try {
      await analyzeText(manualText);
      router.push("/todos");
    } catch (err) {
      setError(err instanceof Error ? err.message : "文本分析失败，请稍后重试。");
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[1fr_420px] lg:px-10">
      <section className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center rounded-lg border bg-card/82 p-8 text-center shadow-soft backdrop-blur">
        <div className={`relative ${recorder.isRecording ? "recording-ring" : ""}`}>
          <button
            type="button"
            onClick={handlePrimaryAction}
            disabled={isAnalyzing}
            className="relative z-10 flex h-40 w-40 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-soft transition hover:scale-[1.02] disabled:opacity-60"
            aria-label={recorder.isRecording ? "停止录音" : "开始录音"}
          >
            {recorder.isRecording ? <Square className="h-14 w-14" /> : <Mic className="h-16 w-16" />}
          </button>
        </div>
        <h1 className="mt-10 text-3xl font-semibold">{statusText}</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">自然说出要做的事，停顿、跳跃和碎片化表达都可以。</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={handleAnalyzeVoice} disabled={!recorder.audioBlob || isAnalyzing}>
            {isAnalyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <WandSparkles className="h-4 w-4" />}
            分析录音
          </Button>
          <Button variant="secondary" onClick={recorder.reset} disabled={isAnalyzing || (!recorder.audioBlob && !recorder.error)}>
            重新录制
          </Button>
        </div>
        {(error || recorder.error) && <p className="mt-5 text-sm text-red-500">{error || recorder.error}</p>}
      </section>

      <aside className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>实时语音文字</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="min-h-36 rounded-lg border bg-muted/45 p-4 text-left text-sm leading-7 text-muted-foreground">
              {transcript || "录音分析完成后，转写内容会显示在这里。"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>文本快速分析</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={manualText}
              onChange={(event) => setManualText(event.target.value)}
              placeholder="例如：今天处理线上支付告警。下周完成季度目标规划。下午回复供应商合同邮件。整理上周会议纪要归档。"
              rows={7}
            />
            <Button className="w-full" variant="secondary" onClick={handleAnalyzeText} disabled={!manualText.trim() || isAnalyzing}>
              {isAnalyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <WandSparkles className="h-4 w-4" />}
              分析文本
            </Button>
          </CardContent>
        </Card>
      </aside>
    </main>
  );
}
