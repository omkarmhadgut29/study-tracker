"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Search,
  Plus,
  RotateCcw,
  Table2,
  LayoutGrid,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  ExternalLink,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import { useVault } from "@/components/providers/VaultProvider";
import { ModalDrawer } from "@/components/ui/ModalDrawer";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { MarkdownView } from "@/components/ui/MarkdownView";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatDateShort, toInputDate } from "@/lib/utils";
import type {
  DsaDifficulty,
  DsaProblemDTO,
  DsaSolveStatus,
} from "@/types/vault";

const PATTERNS = [
  "Arrays & Hashing",
  "Two Pointers",
  "Sliding Window",
  "Binary Search",
  "Stack / Monotonic Stack",
  "Linked Lists",
  "Trees",
  "Graphs",
  "Heaps",
  "Dynamic Programming",
  "Tries",
  "Union-Find",
  "Intervals",
];

interface DsaFormState {
  problemCode: string;
  title: string;
  problemUrl: string;
  weekNumber: number;
  solvedDate: string;
  timeSlot: string;
  primaryPattern: string;
  subTagsText: string;
  difficulty: DsaDifficulty;
  solveStatus: DsaSolveStatus;
  timeTakenMinutes: number;
  hoursSpent: number;
  timeComplexity: string;
  spaceComplexity: string;
  problemSummary: string;
  bruteForceIdea: string;
  triggerSignal: string;
  optimalMethodSteps: string;
  solutionCode: string;
  codeLanguage: string;
  mistakesAndPitfalls: string;
  followUpVariations: string;
  needsRevision: boolean;
  nextRevisionDate: string;
}

const EMPTY_FORM: DsaFormState = {
  problemCode: "",
  title: "",
  problemUrl: "",
  weekNumber: 1,
  solvedDate: new Date().toISOString().slice(0, 10),
  timeSlot: "07:00 AM",
  primaryPattern: "Arrays & Hashing",
  subTagsText: "",
  difficulty: "Medium",
  solveStatus: "Yes (Optimal)",
  timeTakenMinutes: 25,
  hoursSpent: 0.4,
  timeComplexity: "O(n)",
  spaceComplexity: "O(n)",
  problemSummary: "",
  bruteForceIdea: "",
  triggerSignal: "",
  optimalMethodSteps: "",
  solutionCode: "",
  codeLanguage: "typescript",
  mistakesAndPitfalls: "",
  followUpVariations: "",
  needsRevision: false,
  nextRevisionDate: "",
};

export default function DsaVaultPage() {
  const { apiFetch, showToast } = useVault();
  const [problems, setProblems] = useState<DsaProblemDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");

  // Filters
  const [q, setQ] = useState("");
  const [weekFilter, setWeekFilter] = useState("ALL");
  const [patternFilter, setPatternFilter] = useState("ALL");
  const [difficultyFilter, setDifficultyFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [revisionOnly, setRevisionOnly] = useState(false);

  // Drawers
  const [inspectItem, setInspectItem] = useState<DsaProblemDTO | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<DsaFormState>(EMPTY_FORM);
  const [previewMarkdown, setPreviewMarkdown] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rev = params.get("revision") === "true";
    const quickTitle = params.get("quickTopic");
    const quickWeek = Number(params.get("week") || 1);
    if (!rev && !quickTitle) return;

    queueMicrotask(() => {
      if (rev) setRevisionOnly(true);
      if (quickTitle) {
        setForm({
          ...EMPTY_FORM,
          title: quickTitle,
          weekNumber: quickWeek,
        });
        setEditingId(null);
        setFormOpen(true);
      }
    });
  }, []);

  const loadProblems = useCallback(async () => {
    try {
      setLoading(true);
      const sp = new URLSearchParams();
      if (q.trim()) sp.set("q", q.trim());
      if (weekFilter !== "ALL") sp.set("weekNumber", weekFilter);
      if (patternFilter !== "ALL") sp.set("primaryPattern", patternFilter);
      if (difficultyFilter !== "ALL") sp.set("difficulty", difficultyFilter);
      if (statusFilter !== "ALL") sp.set("solveStatus", statusFilter);
      if (revisionOnly) sp.set("needsRevision", "true");

      const data = await apiFetch<DsaProblemDTO[]>(
        `/api/dsa?${sp.toString()}`
      );
      setProblems(data);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load DSA problems",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [
    apiFetch,
    difficultyFilter,
    patternFilter,
    q,
    revisionOnly,
    showToast,
    statusFilter,
    weekFilter,
  ]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadProblems();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [loadProblems]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setPreviewMarkdown(false);
    setFormOpen(true);
  };

  const openEditForm = (item: DsaProblemDTO) => {
    setEditingId(item._id);
    setForm({
      problemCode: item.problemCode,
      title: item.title,
      problemUrl: item.problemUrl || "",
      weekNumber: item.weekNumber,
      solvedDate: toInputDate(item.solvedDate),
      timeSlot: item.timeSlot,
      primaryPattern: item.primaryPattern,
      subTagsText: (item.subTags || []).join(", "),
      difficulty: item.difficulty,
      solveStatus: item.solveStatus,
      timeTakenMinutes: item.timeTakenMinutes,
      hoursSpent: item.hoursSpent,
      timeComplexity: item.timeComplexity,
      spaceComplexity: item.spaceComplexity,
      problemSummary: item.problemSummary,
      bruteForceIdea: item.bruteForceIdea,
      triggerSignal: item.triggerSignal,
      optimalMethodSteps: item.optimalMethodSteps,
      solutionCode: item.solutionCode,
      codeLanguage: item.codeLanguage || "typescript",
      mistakesAndPitfalls: item.mistakesAndPitfalls,
      followUpVariations: item.followUpVariations,
      needsRevision: item.needsRevision,
      nextRevisionDate: toInputDate(item.nextRevisionDate),
    });
    setPreviewMarkdown(false);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        problemCode: form.problemCode,
        title: form.title,
        problemUrl: form.problemUrl,
        weekNumber: Number(form.weekNumber),
        solvedDate: form.solvedDate,
        timeSlot: form.timeSlot,
        primaryPattern: form.primaryPattern,
        subTags: form.subTagsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        difficulty: form.difficulty,
        solveStatus: form.solveStatus,
        timeTakenMinutes: Number(form.timeTakenMinutes),
        hoursSpent: Number(form.hoursSpent),
        timeComplexity: form.timeComplexity,
        spaceComplexity: form.spaceComplexity,
        problemSummary: form.problemSummary,
        bruteForceIdea: form.bruteForceIdea,
        triggerSignal: form.triggerSignal,
        optimalMethodSteps: form.optimalMethodSteps,
        solutionCode: form.solutionCode,
        codeLanguage: form.codeLanguage,
        mistakesAndPitfalls: form.mistakesAndPitfalls,
        followUpVariations: form.followUpVariations,
        needsRevision: form.needsRevision,
        nextRevisionDate: form.nextRevisionDate || null,
      };

      if (editingId) {
        await apiFetch<DsaProblemDTO>(`/api/dsa/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showToast("DSA problem updated", "success");
      } else {
        await apiFetch<DsaProblemDTO>("/api/dsa", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("DSA problem logged to vault", "success");
      }
      setFormOpen(false);
      await loadProblems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleQuickReSolve = async (
    item: DsaProblemDTO,
    scheduleNextDays = 0
  ) => {
    try {
      const updated = await apiFetch<DsaProblemDTO>(`/api/dsa/${item._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          markReSolved: true,
          scheduleNextDays,
        }),
      });
      showToast(
        scheduleNextDays > 0
          ? `Re-solved! Next review in ${scheduleNextDays} days`
          : `Marked ${item.problemCode} re-solved (count: ${updated.revisionCount})`,
        "success"
      );
      if (inspectItem?._id === item._id) {
        setInspectItem(updated);
      }
      await loadProblems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  const handleToggleRevision = async (item: DsaProblemDTO) => {
    try {
      await apiFetch<DsaProblemDTO>(`/api/dsa/${item._id}`, {
        method: "PATCH",
        body: JSON.stringify({ needsRevision: !item.needsRevision }),
      });
      showToast(
        !item.needsRevision
          ? `Queued ${item.problemCode} for Sunday Re-Solve`
          : `Cleared ${item.problemCode} from revision queue`,
        "info"
      );
      await loadProblems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Toggle failed", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this DSA entry permanently?")) return;
    try {
      await apiFetch(`/api/dsa/${id}`, { method: "DELETE" });
      showToast("DSA problem deleted", "info");
      if (inspectItem?._id === id) setInspectItem(null);
      await loadProblems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            DSA Problem &amp; Pattern Playbook
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Log trigger signals, brute-to-optimal intuition, pitfalls &amp; TypeScript solutions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium",
                viewMode === "table"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-300"
              )}
            >
              <Table2 className="h-3.5 w-3.5" />
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium",
                viewMode === "cards"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-300"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Flash Cards
            </button>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Problem
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search LC #, title, pattern, or 'Aha!' trigger signal..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setRevisionOnly((r) => !r)}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors",
              revisionOnly
                ? "border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-300"
                : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            )}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Sunday Re-Solve Queue
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <select
            value={weekFilter}
            onChange={(e) => setWeekFilter(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
          >
            <option value="ALL">All Weeks (1–12)</option>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((w) => (
              <option key={w} value={String(w)}>
                Week {w}
              </option>
            ))}
          </select>

          <select
            value={patternFilter}
            onChange={(e) => setPatternFilter(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
          >
            <option value="ALL">All Patterns</option>
            {PATTERNS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
          >
            <option value="ALL">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
          >
            <option value="ALL">All Solve Statuses</option>
            <option value="Yes (Optimal)">Yes (Optimal)</option>
            <option value="Yes (Brute)">Yes (Brute)</option>
            <option value="Needed Hint">Needed Hint</option>
            <option value="Looked Up">Looked Up</option>
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : problems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            No DSA problems match your filters.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Click &quot;Add Problem&quot; or seed starter data from the top bar.
          </p>
        </div>
      ) : viewMode === "table" ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950/60 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Date / Wk</th>
                  <th className="px-4 py-3">Problem</th>
                  <th className="px-4 py-3">Pattern</th>
                  <th className="px-4 py-3">Diff</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Complexity</th>
                  <th className="px-4 py-3">Revision</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {problems.map((p) => (
                  <tr
                    key={p._id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-medium">
                        {formatDateShort(p.solvedDate)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Week {p.weekNumber} • {p.timeSlot}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setInspectItem(p)}
                        className="text-left font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        {p.problemCode} — {p.title}
                      </button>
                      <p className="mt-0.5 line-clamp-1 max-w-xs text-[11px] text-slate-500 dark:text-slate-400">
                        {p.triggerSignal}
                      </p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-medium">
                        {p.primaryPattern}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          p.difficulty === "Easy" &&
                            "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
                          p.difficulty === "Medium" &&
                            "bg-amber-500/10 text-amber-600 dark:text-amber-400",
                          p.difficulty === "Hard" &&
                            "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                        )}
                      >
                        {p.difficulty}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={cn(
                          "text-[11px] font-medium",
                          p.solveStatus === "Yes (Optimal)"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-amber-600 dark:text-amber-400"
                        )}
                      >
                        {p.solveStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {p.timeTakenMinutes}m
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px]">
                      {p.timeComplexity} / {p.spaceComplexity}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleToggleRevision(p)}
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                            p.needsRevision
                              ? "bg-amber-500/15 text-amber-600 dark:text-amber-300"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                          )}
                        >
                          {p.needsRevision ? "Yes" : "No"}
                        </button>
                        {p.needsRevision && (
                          <button
                            type="button"
                            onClick={() => void handleQuickReSolve(p)}
                            className="rounded-lg bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/25"
                            title="Increment revisionCount and clear flag"
                          >
                            Mark Re-Solved
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setInspectItem(p)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="Inspect Playbook"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditForm(p)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(p._id)}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Flash-Revision Card View */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {problems.map((p) => (
            <div
              key={p._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono font-semibold text-indigo-500">
                      {p.problemCode} • Week {p.weekNumber}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {p.title}
                    </h3>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-semibold shrink-0",
                      p.difficulty === "Easy" &&
                        "bg-emerald-500/10 text-emerald-500",
                      p.difficulty === "Medium" &&
                        "bg-amber-500/10 text-amber-500",
                      p.difficulty === "Hard" && "bg-rose-500/10 text-rose-500"
                    )}
                  >
                    {p.difficulty}
                  </span>
                </div>

                <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    <Sparkles className="h-3 w-3" />
                    Aha! Trigger Signal
                  </div>
                  <p className="mt-1 text-xs text-slate-700 dark:text-slate-200">
                    {p.triggerSignal}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span>Time: {p.timeComplexity}</span>
                  <span>Space: {p.spaceComplexity}</span>
                  <span>Rev: {p.revisionCount}x</span>
                </div>

                {p.mistakesAndPitfalls && (
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      <AlertTriangle className="h-3 w-3" />
                      Pitfalls
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-3">
                      {p.mistakesAndPitfalls}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={() => setInspectItem(p)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Reveal Code &amp; Thinking
                </button>
                {p.needsRevision && (
                  <button
                    type="button"
                    onClick={() => void handleQuickReSolve(p)}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/25"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Re-Solved
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Playbook Inspection Drawer */}
      <ModalDrawer
        open={Boolean(inspectItem)}
        onClose={() => setInspectItem(null)}
        title={
          inspectItem
            ? `${inspectItem.problemCode} — ${inspectItem.title}`
            : ""
        }
        subtitle={
          inspectItem
            ? `${inspectItem.primaryPattern} • ${inspectItem.difficulty} • ${inspectItem.timeComplexity} / ${inspectItem.spaceComplexity}`
            : ""
        }
        maxWidthClass="max-w-3xl"
      >
        {inspectItem && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {inspectItem.problemUrl && (
                <a
                  href={inspectItem.problemUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Open Problem <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  const target = inspectItem;
                  setInspectItem(null);
                  openEditForm(target);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Pencil className="h-3 w-3" /> Edit Entry
              </button>
              {inspectItem.needsRevision && (
                <>
                  <button
                    type="button"
                    onClick={() => void handleQuickReSolve(inspectItem, 0)}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Mark Re-Solved
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleQuickReSolve(inspectItem, 7)}
                    className="inline-flex items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-600 dark:text-amber-300"
                  >
                    Re-Solved (+7d Spaced Rep)
                  </button>
                </>
              )}
            </div>

            <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-500">
                Trigger Signal (&quot;Aha!&quot; Recognition)
              </p>
              <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                {inspectItem.triggerSignal}
              </p>
            </div>

            {inspectItem.problemSummary && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Problem Summary
                </h4>
                <MarkdownView content={inspectItem.problemSummary} />
              </div>
            )}

            {inspectItem.bruteForceIdea && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Brute Force &amp; Wasted Work
                </h4>
                <MarkdownView content={inspectItem.bruteForceIdea} />
              </div>
            )}

            {inspectItem.optimalMethodSteps && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Optimal Invariant &amp; Steps
                </h4>
                <MarkdownView content={inspectItem.optimalMethodSteps} />
              </div>
            )}

            {inspectItem.solutionCode && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Reference Solution
                </h4>
                <CodeBlock
                  code={inspectItem.solutionCode}
                  language={inspectItem.codeLanguage || "typescript"}
                />
              </div>
            )}

            {inspectItem.mistakesAndPitfalls && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">
                  Mistakes &amp; Edge-Case Pitfalls
                </h4>
                <MarkdownView content={inspectItem.mistakesAndPitfalls} />
              </div>
            )}

            {inspectItem.followUpVariations && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Follow-Up Variations
                </h4>
                <MarkdownView content={inspectItem.followUpVariations} />
              </div>
            )}
          </div>
        )}
      </ModalDrawer>

      {/* Add / Edit DSA Problem Drawer */}
      <ModalDrawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? "Edit DSA Playbook Entry" : "Log New DSA Problem"}
        subtitle="Structured interview playbook with trigger signal & TypeScript code"
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Problem Code *
              </label>
              <input
                required
                value={form.problemCode}
                onChange={(e) =>
                  setForm({ ...form, problemCode: e.target.value })
                }
                placeholder="LC 238"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold mb-1">
                Title *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Product of Array Except Self"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Week #
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={form.weekNumber}
                onChange={(e) =>
                  setForm({ ...form, weekNumber: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Solved Date
              </label>
              <input
                type="date"
                value={form.solvedDate}
                onChange={(e) =>
                  setForm({ ...form, solvedDate: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Difficulty
              </label>
              <select
                value={form.difficulty}
                onChange={(e) =>
                  setForm({
                    ...form,
                    difficulty: e.target.value as DsaDifficulty,
                  })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Solve Status
              </label>
              <select
                value={form.solveStatus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    solveStatus: e.target.value as DsaSolveStatus,
                  })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              >
                <option value="Yes (Optimal)">Yes (Optimal)</option>
                <option value="Yes (Brute)">Yes (Brute)</option>
                <option value="Needed Hint">Needed Hint</option>
                <option value="Looked Up">Looked Up</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="col-span-2">
              <label className="block text-[11px] font-semibold mb-1">
                Primary Pattern *
              </label>
              <select
                value={form.primaryPattern}
                onChange={(e) =>
                  setForm({ ...form, primaryPattern: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              >
                {PATTERNS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Time (min)
              </label>
              <input
                type="number"
                min={0}
                value={form.timeTakenMinutes}
                onChange={(e) =>
                  setForm({ ...form, timeTakenMinutes: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Hours Spent
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={form.hoursSpent}
                onChange={(e) =>
                  setForm({ ...form, hoursSpent: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Time Complexity *
              </label>
              <input
                required
                value={form.timeComplexity}
                onChange={(e) =>
                  setForm({ ...form, timeComplexity: e.target.value })
                }
                placeholder="O(n)"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Space Complexity *
              </label>
              <input
                required
                value={form.spaceComplexity}
                onChange={(e) =>
                  setForm({ ...form, spaceComplexity: e.target.value })
                }
                placeholder="O(1)"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-[11px] font-semibold mb-1">
                Problem URL
              </label>
              <input
                value={form.problemUrl}
                onChange={(e) =>
                  setForm({ ...form, problemUrl: e.target.value })
                }
                placeholder="https://leetcode.com/..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold mb-1">
              Trigger Signal (&quot;Aha!&quot; Recognition) *
            </label>
            <input
              required
              value={form.triggerSignal}
              onChange={(e) =>
                setForm({ ...form, triggerSignal: e.target.value })
              }
              placeholder="What cue in the problem statement points to this pattern?"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            />
          </div>

          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
            <span className="text-xs font-semibold">
              Playbook Notes (Markdown Supported)
            </span>
            <button
              type="button"
              onClick={() => setPreviewMarkdown((p) => !p)}
              className="text-xs font-medium text-indigo-500 hover:underline"
            >
              {previewMarkdown ? "Back to Edit" : "Live Markdown Preview"}
            </button>
          </div>

          {previewMarkdown ? (
            <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
              <MarkdownView content={form.problemSummary} />
              <MarkdownView content={form.optimalMethodSteps} />
              <MarkdownView content={form.mistakesAndPitfalls} />
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  Problem Summary &amp; Brute Force Idea
                </label>
                <textarea
                  rows={2}
                  value={form.bruteForceIdea}
                  onChange={(e) =>
                    setForm({ ...form, bruteForceIdea: e.target.value })
                  }
                  placeholder="Naive approach and where work is wasted..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  Optimal Invariant &amp; Steps
                </label>
                <textarea
                  rows={3}
                  value={form.optimalMethodSteps}
                  onChange={(e) =>
                    setForm({ ...form, optimalMethodSteps: e.target.value })
                  }
                  placeholder="1. Maintain prefix product..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  TypeScript Solution Code
                </label>
                <textarea
                  rows={6}
                  value={form.solutionCode}
                  onChange={(e) =>
                    setForm({ ...form, solutionCode: e.target.value })
                  }
                  placeholder="export function solve(...) { ... }"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950 text-slate-100 p-3 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  Mistakes &amp; Edge-Case Pitfalls
                </label>
                <textarea
                  rows={2}
                  value={form.mistakesAndPitfalls}
                  onChange={(e) =>
                    setForm({ ...form, mistakesAndPitfalls: e.target.value })
                  }
                  placeholder="Off-by-one, empty input, integer overflow..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={form.needsRevision}
                onChange={(e) =>
                  setForm({ ...form, needsRevision: e.target.checked })
                }
                className="rounded border-slate-400"
              />
              Queue for Sunday Re-Solve
            </label>

            {form.needsRevision && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-500">Next Review:</span>
                <input
                  type="date"
                  value={form.nextRevisionDate}
                  onChange={(e) =>
                    setForm({ ...form, nextRevisionDate: e.target.value })
                  }
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1 text-xs"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-xl px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {saving ? "Saving..." : editingId ? "Update Problem" : "Save Problem"}
            </button>
          </div>
        </form>
      </ModalDrawer>
    </div>
  );
}
