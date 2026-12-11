"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  CheckCircle2,
  Zap,
  Sparkles,
} from "lucide-react";
import { useVault } from "@/components/providers/VaultProvider";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import type { DsaProblemDTO, EngineeringNoteDTO } from "@/types/vault";

type CramCard =
  | { kind: "DSA"; item: DsaProblemDTO }
  | { kind: "ENG"; item: EngineeringNoteDTO };

export default function RevisionModePage() {
  const { apiFetch, showToast } = useVault();
  const [dsaList, setDsaList] = useState<DsaProblemDTO[]>([]);
  const [engList, setEngList] = useState<EngineeringNoteDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [onlyFlagged, setOnlyFlagged] = useState(true);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const query = onlyFlagged ? "?needsRevision=true" : "";
      const [dsa, eng] = await Promise.all([
        apiFetch<DsaProblemDTO[]>(`/api/dsa${query}`),
        apiFetch<EngineeringNoteDTO[]>(`/api/engineering${query}`),
      ]);
      setDsaList(dsa);
      setEngList(eng);
      setIndex(0);
      setFlipped(false);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load cram deck",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [apiFetch, onlyFlagged, showToast]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadData();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const cards: CramCard[] = useMemo(() => {
    return [
      ...dsaList.map((item): CramCard => ({ kind: "DSA", item })),
      ...engList.map((item): CramCard => ({ kind: "ENG", item })),
    ];
  }, [dsaList, engList]);

  const goNext = useCallback(() => {
    if (cards.length === 0) return;
    setFlipped(false);
    setIndex((i) => (i + 1) % cards.length);
  }, [cards.length]);

  const goPrev = useCallback(() => {
    if (cards.length === 0) return;
    setFlipped(false);
    setIndex((i) => (i - 1 + cards.length) % cards.length);
  }, [cards.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === " " || e.key.toLowerCase() === "f") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev]);

  const handleMarkDsaReSolved = async (item: DsaProblemDTO) => {
    try {
      await apiFetch(`/api/dsa/${item._id}`, {
        method: "PATCH",
        body: JSON.stringify({ markReSolved: true }),
      });
      showToast(`Marked ${item.problemCode} re-solved!`, "success");
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  const handleClearEngRevision = async (item: EngineeringNoteDTO) => {
    try {
      await apiFetch(`/api/engineering/${item._id}`, {
        method: "PATCH",
        body: JSON.stringify({ needsRevision: false }),
      });
      showToast(`Cleared revision flag for ${item.title}`, "success");
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  const current = cards[index] ?? null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Zap className="h-5 w-5 text-amber-500" />
            Focused Interview Cram Mode
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Keyboard: <kbd className="rounded border px-1">←</kbd> Prev •{" "}
            <kbd className="rounded border px-1">Space</kbd> Flip •{" "}
            <kbd className="rounded border px-1">→</kbd> Next
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
          <button
            type="button"
            onClick={() => setOnlyFlagged(true)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-semibold",
              onlyFlagged
                ? "bg-amber-500 text-slate-950"
                : "text-slate-600 dark:text-slate-300"
            )}
          >
            Needs Revision ({onlyFlagged ? cards.length : "Queue"})
          </button>
          <button
            type="button"
            onClick={() => setOnlyFlagged(false)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-semibold",
              !onlyFlagged
                ? "bg-indigo-600 text-white"
                : "text-slate-600 dark:text-slate-300"
            )}
          >
            All Vault Signals
          </button>
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-80 w-full" />
      ) : !current ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-emerald-500 mb-2" />
          <p className="text-sm font-semibold">
            {onlyFlagged
              ? "Zero pending revision items! Your queue is clean."
              : "No items in the vault yet."}
          </p>
          {onlyFlagged && (
            <button
              type="button"
              onClick={() => setOnlyFlagged(false)}
              className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Browse All Vault Signals
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              Card {index + 1} of {cards.length}
            </span>
            <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-500">
              {current.kind === "DSA"
                ? `DSA • ${current.item.primaryPattern}`
                : `${current.item.noteType} • ${current.item.stackPillar}`}
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-md space-y-5">
            {current.kind === "DSA" ? (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-semibold text-indigo-500">
                      {current.item.problemCode} • Week {current.item.weekNumber}
                    </span>
                    <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                      {current.item.title}
                    </h2>
                  </div>
                  <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-semibold">
                    {current.item.difficulty}
                  </span>
                </div>

                {!flipped ? (
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Recall the <strong>Trigger Signal</strong>,{" "}
                      <strong>Time/Space Complexity</strong>, and{" "}
                      <strong>Edge Cases</strong> before flipping.
                    </p>
                    <button
                      type="button"
                      onClick={() => setFlipped(true)}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                      Flip Card (Space)
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-500">
                        Aha! Trigger Signal
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {current.item.triggerSignal}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-mono">
                      <span>Time: {current.item.timeComplexity}</span>
                      <span>Space: {current.item.spaceComplexity}</span>
                      <span>Re-solved: {current.item.revisionCount}x</span>
                    </div>

                    {current.item.mistakesAndPitfalls && (
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs">
                        <strong className="text-amber-600 dark:text-amber-400">
                          Pitfalls:
                        </strong>{" "}
                        {current.item.mistakesAndPitfalls}
                      </div>
                    )}

                    {current.item.solutionCode && (
                      <CodeBlock
                        code={current.item.solutionCode}
                        language={current.item.codeLanguage || "typescript"}
                      />
                    )}

                    {current.item.needsRevision && (
                      <button
                        type="button"
                        onClick={() => void handleMarkDsaReSolved(current.item)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Re-Solved &amp; Remove from Queue
                      </button>
                    )}
                  </div>
                )}
              </>
            ) : (
              <>
                <div>
                  <span className="font-mono text-xs font-semibold text-indigo-500">
                    {current.item.noteType} • Week {current.item.weekNumber}
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                    {current.item.title}
                  </h2>
                </div>

                {!flipped ? (
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Give your <strong>60-Second Explanation</strong> &amp;{" "}
                      <strong>Key Trade-Offs</strong> aloud before flipping.
                    </p>
                    <button
                      type="button"
                      onClick={() => setFlipped(true)}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                      Flip Card (Space)
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-500">
                        60-Second Summary
                      </p>
                      <p className="mt-1 text-sm">
                        {current.item.oneMinuteSummary}
                      </p>
                    </div>

                    {current.item.tradeOffsAndEdgeCases && (
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs">
                        <strong className="text-amber-600 dark:text-amber-400">
                          Trade-Offs &amp; Edge Cases:
                        </strong>{" "}
                        {current.item.tradeOffsAndEdgeCases}
                      </div>
                    )}

                    {current.item.codeOrDiagramSnippet && (
                      <CodeBlock
                        code={current.item.codeOrDiagramSnippet}
                        language="typescript"
                      />
                    )}

                    {current.item.needsRevision && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleClearEngRevision(current.item)
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Reviewed
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={goPrev}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCw className="h-3.5 w-3.5" />
              Flip
            </button>
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
