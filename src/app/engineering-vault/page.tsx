"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  ChevronDown,
  ChevronRight,
  Pencil,
  Trash2,
  ExternalLink,
  RotateCcw,
  Layers,
} from "lucide-react";
import { useVault } from "@/components/providers/VaultProvider";
import { ModalDrawer } from "@/components/ui/ModalDrawer";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { MarkdownView } from "@/components/ui/MarkdownView";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import type { EngineeringNoteDTO, EngineeringNoteType } from "@/types/vault";

const TABS: Array<{ id: EngineeringNoteType; label: string }> = [
  { id: "LLD", label: "LLD Blueprints" },
  { id: "HLD", label: "HLD Case Studies" },
  { id: "CORE_STACK", label: "Core Stack Internals" },
];

interface EngFormState {
  noteType: EngineeringNoteType;
  weekNumber: number;
  title: string;
  stackPillar: string;
  githubRepoUrl: string;
  oneMinuteSummary: string;
  requirementsOrScale: string;
  architectureAndPatterns: string;
  tradeOffsAndEdgeCases: string;
  codeOrDiagramSnippet: string;
  interviewQaCheck: Array<{ question: string; answer: string }>;
  needsRevision: boolean;
}

const EMPTY_ENG_FORM: EngFormState = {
  noteType: "LLD",
  weekNumber: 1,
  title: "",
  stackPillar: "TypeScript OOP",
  githubRepoUrl: "",
  oneMinuteSummary: "",
  requirementsOrScale: "",
  architectureAndPatterns: "",
  tradeOffsAndEdgeCases: "",
  codeOrDiagramSnippet: "",
  interviewQaCheck: [{ question: "", answer: "" }],
  needsRevision: false,
};

export default function EngineeringVaultPage() {
  const { apiFetch, showToast } = useVault();
  const [activeTab, setActiveTab] = useState<EngineeringNoteType>("LLD");
  const [notes, setNotes] = useState<EngineeringNoteDTO[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [revisionOnly, setRevisionOnly] = useState(false);
  const [openQaIdx, setOpenQaIdx] = useState<number | null>(null);

  // Form Drawer
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EngFormState>(EMPTY_ENG_FORM);
  const [saving, setSaving] = useState(false);

  const loadNotes = useCallback(async () => {
    try {
      setLoading(true);
      const sp = new URLSearchParams();
      sp.set("noteType", activeTab);
      if (q.trim()) sp.set("q", q.trim());
      if (revisionOnly) sp.set("needsRevision", "true");

      const data = await apiFetch<EngineeringNoteDTO[]>(
        `/api/engineering?${sp.toString()}`
      );
      setNotes(data);
      setSelectedId((prev) =>
        prev && data.some((n) => n._id === prev) ? prev : data[0]?._id ?? null
      );
      setOpenQaIdx(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load engineering notes",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [activeTab, apiFetch, q, revisionOnly, showToast]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadNotes();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [loadNotes]);

  const selectedNote = notes.find((n) => n._id === selectedId) ?? null;

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_ENG_FORM,
      noteType: activeTab,
      stackPillar:
        activeTab === "LLD"
          ? "TypeScript OOP"
          : activeTab === "HLD"
            ? "Distributed Systems"
            : "Node.js & NestJS",
    });
    setFormOpen(true);
  };

  const openEdit = (note: EngineeringNoteDTO) => {
    setEditingId(note._id);
    setForm({
      noteType: note.noteType,
      weekNumber: note.weekNumber,
      title: note.title,
      stackPillar: note.stackPillar,
      githubRepoUrl: note.githubRepoUrl || "",
      oneMinuteSummary: note.oneMinuteSummary,
      requirementsOrScale: note.requirementsOrScale,
      architectureAndPatterns: note.architectureAndPatterns,
      tradeOffsAndEdgeCases: note.tradeOffsAndEdgeCases,
      codeOrDiagramSnippet: note.codeOrDiagramSnippet,
      interviewQaCheck:
        note.interviewQaCheck.length > 0
          ? note.interviewQaCheck
          : [{ question: "", answer: "" }],
      needsRevision: note.needsRevision,
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        weekNumber: Number(form.weekNumber),
        interviewQaCheck: form.interviewQaCheck.filter(
          (qa) => qa.question.trim() && qa.answer.trim()
        ),
      };
      if (editingId) {
        await apiFetch<EngineeringNoteDTO>(`/api/engineering/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showToast("Engineering note updated", "success");
      } else {
        const created = await apiFetch<EngineeringNoteDTO>("/api/engineering", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setActiveTab(created.noteType);
        setSelectedId(created._id);
        showToast("Engineering note created", "success");
      }
      setFormOpen(false);
      await loadNotes();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRevision = async (note: EngineeringNoteDTO) => {
    try {
      await apiFetch(`/api/engineering/${note._id}`, {
        method: "PATCH",
        body: JSON.stringify({ needsRevision: !note.needsRevision }),
      });
      showToast(
        !note.needsRevision ? "Flagged for Cram Revision" : "Cleared revision flag",
        "info"
      );
      await loadNotes();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this engineering note?")) return;
    try {
      await apiFetch(`/api/engineering/${id}`, { method: "DELETE" });
      showToast("Note deleted", "info");
      await loadNotes();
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
            LLD, HLD &amp; Core Stack Vault
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Architecture blueprints, trade-off callouts, SQL/TS snippets &amp; Interview Q&amp;A self-tests
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          <Plus className="h-3.5 w-3.5" />
          New Note
        </button>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={cn(
                "rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors",
                activeTab === t.id
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, pillar, summary..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-8 pr-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setRevisionOnly((r) => !r)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold",
              revisionOnly
                ? "border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-300"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"
            )}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Revision
          </button>
        </div>
      </div>

      {/* Side-by-Side Workspace */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-72 lg:col-span-4" />
          <Skeleton className="h-96 lg:col-span-8" />
        </div>
      ) : notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center">
          <Layers className="mx-auto h-8 w-8 text-slate-400 mb-2" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            No notes in this category yet.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Click &quot;New Note&quot; to document an LLD blueprint, HLD case study, or Core Stack deep dive.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Note List */}
          <div className="space-y-2.5 lg:col-span-4">
            {notes.map((n) => (
              <button
                key={n._id}
                type="button"
                onClick={() => {
                  setSelectedId(n._id);
                  setOpenQaIdx(null);
                }}
                className={cn(
                  "w-full text-left rounded-2xl border p-4 transition-all",
                  selectedId === n._id
                    ? "border-indigo-500 bg-indigo-500/10 shadow-sm"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700"
                )}
              >
                <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider">
                  <span className="text-indigo-500">
                    Week {n.weekNumber} • {n.stackPillar}
                  </span>
                  {n.needsRevision && (
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-amber-600 dark:text-amber-300">
                      Revise
                    </span>
                  )}
                </div>
                <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                  {n.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                  {n.oneMinuteSummary}
                </p>
              </button>
            ))}
          </div>

          {/* Right Detail Pane */}
          {selectedNote && (
            <div className="space-y-5 lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-500">
                    {selectedNote.noteType} • Week {selectedNote.weekNumber} •{" "}
                    {selectedNote.stackPillar}
                  </span>
                  <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                    {selectedNote.title}
                  </h2>
                </div>
                <div className="flex items-center gap-1.5">
                  {selectedNote.githubRepoUrl && (
                    <a
                      href={selectedNote.githubRepoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      GitHub <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleToggleRevision(selectedNote)}
                    className={cn(
                      "rounded-xl border px-2.5 py-1.5 text-xs font-medium",
                      selectedNote.needsRevision
                        ? "border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-300"
                        : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                    )}
                  >
                    {selectedNote.needsRevision ? "Flagged" : "Flag Revision"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(selectedNote)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(selectedNote._id)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* 1-Minute Summary */}
              <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-500">
                  60-Second Interview Summary
                </p>
                <p className="mt-1 text-sm text-slate-800 dark:text-slate-100">
                  {selectedNote.oneMinuteSummary}
                </p>
              </div>

              {/* Structured Metadata & Trade-off Callouts */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    {selectedNote.noteType === "HLD"
                      ? "Scale & Back-of-the-Envelope"
                      : "Requirements / Mechanics"}
                  </h4>
                  <MarkdownView content={selectedNote.requirementsOrScale} />
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Architecture &amp; Design Patterns
                  </h4>
                  <MarkdownView content={selectedNote.architectureAndPatterns} />
                </div>
              </div>

              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1.5">
                  Trade-Offs, Edge Cases &amp; Production Anti-Patterns
                </h4>
                <MarkdownView content={selectedNote.tradeOffsAndEdgeCases} />
              </div>

              {selectedNote.codeOrDiagramSnippet && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Code / SQL / Architecture Snippet
                  </h4>
                  <CodeBlock
                    code={selectedNote.codeOrDiagramSnippet}
                    language={
                      selectedNote.stackPillar.toLowerCase().includes("sql")
                        ? "sql"
                        : "typescript"
                    }
                  />
                </div>
              )}

              {/* Interview Q&A Self-Test Accordion */}
              {selectedNote.interviewQaCheck.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Interview Q&amp;A Self-Test (Click to Reveal)
                  </h4>
                  <div className="space-y-2">
                    {selectedNote.interviewQaCheck.map((qa, idx) => {
                      const isOpen = openQaIdx === idx;
                      return (
                        <div
                          key={idx}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setOpenQaIdx(isOpen ? null : idx)
                            }
                            className="flex w-full items-center justify-between bg-slate-50 dark:bg-slate-950/60 px-4 py-3 text-left text-xs font-semibold text-slate-800 dark:text-slate-200"
                          >
                            <span>Q{idx + 1}: {qa.question}</span>
                            {isOpen ? (
                              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                            ) : (
                              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                            )}
                          </button>
                          {isOpen && (
                            <div className="border-t border-slate-200 dark:border-slate-800 px-4 py-3 text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900">
                              {qa.answer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Note Drawer */}
      <ModalDrawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? "Edit Engineering Note" : "New Engineering Note"}
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Category
              </label>
              <select
                value={form.noteType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    noteType: e.target.value as EngineeringNoteType,
                  })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              >
                <option value="LLD">LLD Blueprint</option>
                <option value="HLD">HLD Case Study</option>
                <option value="CORE_STACK">Core Stack Internals</option>
              </select>
            </div>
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
                Stack Pillar *
              </label>
              <input
                required
                value={form.stackPillar}
                onChange={(e) =>
                  setForm({ ...form, stackPillar: e.target.value })
                }
                placeholder="TypeScript OOP / SQL Internals"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Title *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Distributed Notification Engine"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                GitHub Repo URL
              </label>
              <input
                value={form.githubRepoUrl}
                onChange={(e) =>
                  setForm({ ...form, githubRepoUrl: e.target.value })
                }
                placeholder="https://github.com/..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold mb-1">
              60-Second Interview Summary *
            </label>
            <textarea
              required
              rows={2}
              value={form.oneMinuteSummary}
              onChange={(e) =>
                setForm({ ...form, oneMinuteSummary: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Requirements / Scale
              </label>
              <textarea
                rows={3}
                value={form.requirementsOrScale}
                onChange={(e) =>
                  setForm({ ...form, requirementsOrScale: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Architecture &amp; Patterns
              </label>
              <textarea
                rows={3}
                value={form.architectureAndPatterns}
                onChange={(e) =>
                  setForm({ ...form, architectureAndPatterns: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold mb-1">
              Trade-Offs &amp; Edge Cases
            </label>
            <textarea
              rows={2}
              value={form.tradeOffsAndEdgeCases}
              onChange={(e) =>
                setForm({ ...form, tradeOffsAndEdgeCases: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold mb-1">
              Code / SQL / Diagram Snippet
            </label>
            <textarea
              rows={5}
              value={form.codeOrDiagramSnippet}
              onChange={(e) =>
                setForm({ ...form, codeOrDiagramSnippet: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950 text-slate-100 p-3 font-mono text-xs"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold">
                Interview Q&amp;A Self-Test Pairs
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    interviewQaCheck: [
                      ...form.interviewQaCheck,
                      { question: "", answer: "" },
                    ],
                  })
                }
                className="text-xs font-medium text-indigo-500 hover:underline"
              >
                + Add Q&amp;A
              </button>
            </div>
            {form.interviewQaCheck.map((qa, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 sm:grid-cols-2 rounded-xl border border-slate-200 dark:border-slate-800 p-2.5"
              >
                <input
                  value={qa.question}
                  onChange={(e) => {
                    const next = [...form.interviewQaCheck];
                    next[idx] = { ...next[idx], question: e.target.value };
                    setForm({ ...form, interviewQaCheck: next });
                  }}
                  placeholder="Interview question..."
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                />
                <input
                  value={qa.answer}
                  onChange={(e) => {
                    const next = [...form.interviewQaCheck];
                    next[idx] = { ...next[idx], answer: e.target.value };
                    setForm({ ...form, interviewQaCheck: next });
                  }}
                  placeholder="Crisp answer..."
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.needsRevision}
              onChange={(e) =>
                setForm({ ...form, needsRevision: e.target.checked })
              }
            />
            Flag for Cram Revision Mode
          </label>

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
              {saving ? "Saving..." : "Save Note"}
            </button>
          </div>
        </form>
      </ModalDrawer>
    </div>
  );
}
