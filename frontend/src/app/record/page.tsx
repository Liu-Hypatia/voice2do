"use client";

import { useRouter } from "next/navigation";
import { AudioLines, Loader2, Mic, RotateCcw, Square, WandSparkles } from "lucide-react";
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
      const browserTranscript = recorder.liveTranscript.trim();
      if (browserTranscript) {
        try {
          setTranscript(browserTranscript);
          await analyzeText(browserTranscript);
          router.push("/todos");
          return;
        } catch (fallbackError) {
          setError(fallbackError instanceof Error ? fallbackError.message : "文本分析失败，请稍后重试。");
          return;
        }
      }
      setError(
        err instanceof Error
          ? `${err.message}。当前浏览器没有生成可用转写，请尝试在文本分析框中输入内容。`
          : "语音分析失败，请稍后重试。"
      );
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
    <main className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[1fr_430px] lg:px-10">
      <section className="glass-panel flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center rounded-lg p-8 text-center">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-muted/72 px-4 py-2 text-sm font-medium text-muted-foreground">
          <AudioLines className="h-4 w-4 text-primary" />
          {statusText}
        </div>
        <div className={`relative ${recorder.isRecording ? "recording-ring" : ""}`}>
          <button
            type="button"
            onClick={handlePrimaryAction}
            disabled={isAnalyzing}
            className="relative z-10 flex h-40 w-40 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lift transition duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
            aria-label={recorder.isRecording ? "停止录音" : "开始录音"}
          >
            {recorder.isRecording ? <Square className="h-14 w-14" /> : <Mic className="h-16 w-16" />}
          </button>
        </div>
        <h1 className="mt-10 text-3xl font-semibold sm:text-4xl">把想法说出来</h1>
        <p className="mt-3 max-w-xl leading-7 text-muted-foreground">Voice2Do 会在后台完成拆分、时间识别、分类和四象限判断。</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={handleAnalyzeVoice} disabled={!recorder.audioBlob || isAnalyzing}>
            {isAnalyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <WandSparkles className="h-4 w-4" />}
            分析录音
          </Button>
          <Button variant="secondary" onClick={recorder.reset} disabled={isAnalyzing || (!recorder.audioBlob && !recorder.error)}>
            <RotateCcw className="h-4 w-4" />
            重新录制
          </Button>
        </div>
        {(error || recorder.error) && <p className="mt-5 text-sm text-red-500">{error || recorder.error}</p>}
      </section>

      <aside className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>语音文字</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="min-h-36 rounded-lg border bg-muted/45 p-4 text-left text-sm leading-7 text-muted-foreground">
              {transcript || recorder.liveTranscript || "录音时会优先显示浏览器实时转写；录音分析完成后也会显示后端转写内容。"}
            </div>
            {!recorder.speechSupported && (
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                当前浏览器不支持实时转写，将仅使用后端语音识别。
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>文本分析</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={manualText}
              onChange={(event) => setManualText(event.target.value)}
              placeholder="例如：今天晚上和朋友吃饭。下周完成季度目标规划。下午回复供应商合同邮件。整理上周会议纪要归档。"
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
