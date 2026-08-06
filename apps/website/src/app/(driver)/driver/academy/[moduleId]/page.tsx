"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, Card, Skeleton } from "@/components/ui";

export default function DriverAcademyModulePage() {
  const { moduleId } = useParams<{ moduleId: string }>();
  const router = useRouter();
  const [mod, setMod] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [step, setStep] = useState<"learn" | "quiz" | "result">("learn");
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/v1/driver/academy/${moduleId}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Failed");
        setMod(d.module);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed"));
  }, [moduleId]);

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/driver/academy/${moduleId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submit failed");
      setResult(data);
      setStep("result");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (error && !mod) return <p className="text-sm text-danger">{error}</p>;
  if (!mod) return <Skeleton className="h-48 w-full" />;

  const allAnswered = mod.questions.every((q: { id: string }) => answers[q.id] != null);

  return (
    <div className="space-y-5">
      <Link href="/driver/academy" className="text-sm text-text-secondary hover:text-ink">
        ← Academy
      </Link>
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">{mod.title}</h1>
        <p className="mt-1 text-sm text-text-secondary">{mod.subtitle}</p>
        <p className="mt-2 text-sm font-medium text-ink">{mod.earnMoreHint}</p>
      </div>

      {step === "learn" ? (
        <Card elevated className="space-y-4 p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Lessons</p>
          <ol className="space-y-3">
            {mod.lessons.map((lesson: string, i: number) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed text-ink">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mustard text-xs font-bold">
                  {i + 1}
                </span>
                {lesson}
              </li>
            ))}
          </ol>
          <Button className="w-full" size="lg" onClick={() => setStep("quiz")}>
            Take the quiz
          </Button>
        </Card>
      ) : null}

      {step === "quiz" ? (
        <div className="space-y-4">
          {mod.questions.map((q: any, qi: number) => (
            <Card key={q.id} className="space-y-3 p-5">
              <p className="font-medium text-ink">
                {qi + 1}. {q.prompt}
              </p>
              <div className="space-y-2">
                {q.choices.map((choice: string, ci: number) => (
                  <button
                    key={ci}
                    type="button"
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: ci }))}
                    className={`flex w-full rounded-[16px] border px-4 py-3 text-left text-sm transition ${
                      answers[q.id] === ci
                        ? "border-mustard bg-mustard/25 text-ink"
                        : "border-border text-text-secondary hover:bg-silver"
                    }`}
                  >
                    {choice}
                  </button>
                ))}
              </div>
            </Card>
          ))}
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <Button className="w-full" size="lg" disabled={!allAnswered || submitting} onClick={submit}>
            {submitting ? "Checking…" : "Submit answers"}
          </Button>
        </div>
      ) : null}

      {step === "result" && result ? (
        <Card elevated className="space-y-4 p-6 text-center">
          <p className="font-display text-2xl font-semibold text-ink">
            {result.passed ? "Course complete" : "Not yet"}
          </p>
          <p className="text-sm text-text-secondary">{result.message}</p>
          <p className="font-display text-lg tabular text-ink">
            {result.correct}/{result.total} · {result.percent}%
          </p>
          <div className="grid gap-2">
            {result.passed ? (
              <Button className="w-full" onClick={() => router.push("/driver/academy")}>
                Back to Academy
              </Button>
            ) : (
              <Button
                className="w-full"
                onClick={() => {
                  setStep("learn");
                  setResult(null);
                  setAnswers({});
                }}
              >
                Review lessons
              </Button>
            )}
            <Link href="/driver/settings" className="text-sm text-text-secondary hover:text-ink">
              See badges on your profile
            </Link>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
