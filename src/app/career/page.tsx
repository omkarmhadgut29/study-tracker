"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Pencil, Award, Building2, Target } from "lucide-react";
import { useVault } from "@/components/providers/VaultProvider";
import { ModalDrawer } from "@/components/ui/ModalDrawer";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatDateShort } from "@/lib/utils";
import type {
  ApplicationChannel,
  ApplicationStage,
  CompanyApplicationDTO,
  SkillCompetencyDTO,
  StarStoryDTO,
  StarTheme,
} from "@/types/vault";

const STAGES: ApplicationStage[] = [
  "Shortlisted",
  "Applied",
  "OA",
  "Tech Round 1",
  "LLD/HLD Round",
  "HM Round",
  "Offer",
  "Rejected",
];

const THEMES: StarTheme[] = [
  "Ownership",
  "Architecture",
  "Incident/Debugging",
  "Mentorship",
];

export default function CareerPage() {
  const { apiFetch, showToast } = useVault();
  const [competencies, setCompetencies] = useState<SkillCompetencyDTO[]>([]);
  const [companies, setCompanies] = useState<CompanyApplicationDTO[]>([]);
  const [stories, setStories] = useState<StarStoryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [stageFilter, setStageFilter] = useState("ALL");

  // Company modal
  const [companyModalOpen, setCompanyModalOpen] = useState(false);
  const [editingCompanyId, setEditingCompanyId] = useState<string | null>(null);
  const [companyForm, setCompanyForm] = useState({
    companyName: "",
    tierOrCtcBand: "Tier-1 | ₹15–18 LPA",
    roleTitle: "SDE-2 Full Stack",
    channel: "Referral" as ApplicationChannel,
    currentStage: "Shortlisted" as ApplicationStage,
    feedbackAndNextStep: "",
  });

  // STAR modal
  const [starModalOpen, setStarModalOpen] = useState(false);
  const [editingStarId, setEditingStarId] = useState<string | null>(null);
  const [starForm, setStarForm] = useState({
    title: "",
    theme: "Architecture" as StarTheme,
    situation: "",
    task: "",
    action: "",
    resultMetrics: "",
    tagsText: "",
  });

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const [compData, companyData, starData] = await Promise.all([
        apiFetch<SkillCompetencyDTO[]>("/api/career/competencies"),
        apiFetch<CompanyApplicationDTO[]>(
          `/api/career/companies${
            stageFilter !== "ALL"
              ? `?stage=${encodeURIComponent(stageFilter)}`
              : ""
          }`
        ),
        apiFetch<StarStoryDTO[]>("/api/career/star"),
      ]);
      setCompetencies(compData);
      setCompanies(companyData);
      setStories(starData);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load career data",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [apiFetch, showToast, stageFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAll();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAll]);

  const handleCompetencyLevelChange = async (
    item: SkillCompetencyDTO,
    currentLevel: number
  ) => {
    try {
      const updated = await apiFetch<SkillCompetencyDTO>(
        `/api/career/competencies/${item._id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ currentLevel }),
        }
      );
      setCompetencies((prev) =>
        prev.map((c) => (c._id === item._id ? updated : c))
      );
      showToast(`Updated ${item.pillarName}`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCompanyId) {
        await apiFetch(`/api/career/companies/${editingCompanyId}`, {
          method: "PATCH",
          body: JSON.stringify(companyForm),
        });
        showToast("Company updated", "success");
      } else {
        await apiFetch("/api/career/companies", {
          method: "POST",
          body: JSON.stringify(companyForm),
        });
        showToast("Company added to pipeline", "success");
      }
      setCompanyModalOpen(false);
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    }
  };

  const handleCompanyStageChange = async (
    id: string,
    currentStage: ApplicationStage
  ) => {
    try {
      const updated = await apiFetch<CompanyApplicationDTO>(
        `/api/career/companies/${id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ currentStage }),
        }
      );
      setCompanies((prev) => prev.map((c) => (c._id === id ? updated : c)));
      showToast(`Moved to ${currentStage}`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  const handleDeleteCompany = async (id: string) => {
    if (!window.confirm("Remove this company from pipeline?")) return;
    try {
      await apiFetch(`/api/career/companies/${id}`, { method: "DELETE" });
      setCompanies((prev) => prev.filter((c) => c._id !== id));
      showToast("Company removed", "info");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  const handleSaveStar = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: starForm.title,
        theme: starForm.theme,
        situation: starForm.situation,
        task: starForm.task,
        action: starForm.action,
        resultMetrics: starForm.resultMetrics,
        tags: starForm.tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };
      if (editingStarId) {
        await apiFetch(`/api/career/star/${editingStarId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showToast("STAR story updated", "success");
      } else {
        await apiFetch("/api/career/star", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("STAR story added", "success");
      }
      setStarModalOpen(false);
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    }
  };

  const handleDeleteStar = async (id: string) => {
    if (!window.confirm("Delete this STAR story?")) return;
    try {
      await apiFetch(`/api/career/star/${id}`, { method: "DELETE" });
      setStories((prev) => prev.filter((s) => s._id !== id));
      showToast("STAR story deleted", "info");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Career, Competency Matrix &amp; STAR Bank
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          8-Pillar SDE-2 Self-Audit • Product Company Pipeline (₹13–15+ LPA) • Hiring Manager STAR Stories
        </p>
      </div>

      {/* Section A: 8-Pillar Competency Matrix */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <Target className="h-4 w-4 text-indigo-500" />
          <h2 className="text-sm font-semibold">
            Section A: 8-Pillar SDE-2 Competency Matrix
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950/60 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Skill Pillar</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Current (1–5)</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Gap</th>
                <th className="px-4 py-3">Key Interview Benchmark</th>
                <th className="px-4 py-3">Action Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
              {competencies.map((c) => {
                const gap = Math.max(0, c.targetLevel - c.currentLevel);
                return (
                  <tr key={c._id}>
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                      {c.pillarName}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          c.priority.startsWith("P0") &&
                            "bg-rose-500/10 text-rose-500",
                          c.priority.startsWith("P1") &&
                            "bg-amber-500/10 text-amber-500",
                          c.priority.startsWith("P2") &&
                            "bg-indigo-500/10 text-indigo-500"
                        )}
                      >
                        {c.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={c.currentLevel}
                        onChange={(e) =>
                          void handleCompetencyLevelChange(
                            c,
                            Number(e.target.value)
                          )
                        }
                        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1 text-xs font-semibold"
                      >
                        {[1, 2, 3, 4, 5].map((lv) => (
                          <option key={lv} value={lv}>
                            {lv}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 font-semibold">{c.targetLevel}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-md px-2 py-0.5 text-[11px] font-bold",
                          gap === 0
                            ? "bg-emerald-500/10 text-emerald-500"
                            : gap >= 2
                              ? "bg-rose-500/10 text-rose-500"
                              : "bg-amber-500/10 text-amber-500"
                        )}
                      >
                        {gap === 0 ? "Ready" : `-${gap}`}
                      </span>
                    </td>
                    <td className="px-4 py-3 max-w-xs text-slate-600 dark:text-slate-300">
                      {c.keyBenchmark}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-500">
                      {c.actionStatus}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section B: Product Company Pipeline */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-indigo-500" />
            <h2 className="text-sm font-semibold">
              Section B: Product Company Application Pipeline
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs"
            >
              <option value="ALL">All Stages</option>
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setEditingCompanyId(null);
                setCompanyForm({
                  companyName: "",
                  tierOrCtcBand: "Tier-1 | ₹15–18 LPA",
                  roleTitle: "SDE-2 Full Stack",
                  channel: "Referral",
                  currentStage: "Shortlisted",
                  feedbackAndNextStep: "",
                });
                setCompanyModalOpen(true);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <Plus className="h-3.5 w-3.5" /> Add Company
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950/60 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Tier / CTC</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Applied</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3">Feedback / Next Step</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
              {companies.map((c) => (
                <tr key={c._id}>
                  <td className="px-4 py-3 font-bold">{c.companyName}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {c.tierOrCtcBand}
                  </td>
                  <td className="px-4 py-3">{c.roleTitle}</td>
                  <td className="px-4 py-3">{c.channel}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-400">
                    {formatDateShort(c.appliedDate)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={c.currentStage}
                      onChange={(e) =>
                        void handleCompanyStageChange(
                          c._id,
                          e.target.value as ApplicationStage
                        )
                      }
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1 text-xs font-medium"
                    >
                      {STAGES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 max-w-xs text-slate-600 dark:text-slate-300">
                    {c.feedbackAndNextStep || "—"}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCompanyId(c._id);
                        setCompanyForm({
                          companyName: c.companyName,
                          tierOrCtcBand: c.tierOrCtcBand,
                          roleTitle: c.roleTitle,
                          channel: c.channel,
                          currentStage: c.currentStage,
                          feedbackAndNextStep: c.feedbackAndNextStep,
                        });
                        setCompanyModalOpen(true);
                      }}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteCompany(c._id)}
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section C: STAR Story Bank */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-indigo-500" />
            <h2 className="text-sm font-semibold">
              Section C: Behavioral STAR Story Bank
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingStarId(null);
              setStarForm({
                title: "",
                theme: "Architecture",
                situation: "",
                task: "",
                action: "",
                resultMetrics: "",
                tagsText: "",
              });
              setStarModalOpen(true);
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            <Plus className="h-3.5 w-3.5" /> Add STAR Story
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {stories.map((s) => (
            <div
              key={s._id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-500">
                    {s.theme}
                  </span>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                    {s.title}
                  </h3>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingStarId(s._id);
                      setStarForm({
                        title: s.title,
                        theme: s.theme,
                        situation: s.situation,
                        task: s.task,
                        action: s.action,
                        resultMetrics: s.resultMetrics,
                        tagsText: (s.tags || []).join(", "),
                      });
                      setStarModalOpen(true);
                    }}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteStar(s._id)}
                    className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <p>
                  <strong className="text-slate-500">S:</strong> {s.situation}
                </p>
                <p>
                  <strong className="text-slate-500">T:</strong> {s.task}
                </p>
                <p>
                  <strong className="text-slate-500">A:</strong> {s.action}
                </p>
                <p className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-700 dark:text-emerald-300 font-medium">
                  <strong>R (Metrics):</strong> {s.resultMetrics}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Company Modal */}
      <ModalDrawer
        open={companyModalOpen}
        onClose={() => setCompanyModalOpen(false)}
        title={editingCompanyId ? "Edit Company" : "Add Target Company"}
        mode="modal"
      >
        <form onSubmit={handleSaveCompany} className="space-y-3">
          <input
            required
            placeholder="Company Name (e.g. Razorpay)"
            value={companyForm.companyName}
            onChange={(e) =>
              setCompanyForm({ ...companyForm, companyName: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              placeholder="Tier / CTC Band"
              value={companyForm.tierOrCtcBand}
              onChange={(e) =>
                setCompanyForm({
                  ...companyForm,
                  tierOrCtcBand: e.target.value,
                })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Role Title"
              value={companyForm.roleTitle}
              onChange={(e) =>
                setCompanyForm({ ...companyForm, roleTitle: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select
              value={companyForm.channel}
              onChange={(e) =>
                setCompanyForm({
                  ...companyForm,
                  channel: e.target.value as ApplicationChannel,
                })
              }
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            >
              <option value="Referral">Referral</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Career Portal">Career Portal</option>
              <option value="Recruiter">Recruiter</option>
            </select>
            <select
              value={companyForm.currentStage}
              onChange={(e) =>
                setCompanyForm({
                  ...companyForm,
                  currentStage: e.target.value as ApplicationStage,
                })
              }
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={3}
            placeholder="Feedback / Next Step..."
            value={companyForm.feedbackAndNextStep}
            onChange={(e) =>
              setCompanyForm({
                ...companyForm,
                feedbackAndNextStep: e.target.value,
              })
            }
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs"
          />
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCompanyModalOpen(false)}
              className="rounded-xl px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Save
            </button>
          </div>
        </form>
      </ModalDrawer>

      {/* STAR Modal */}
      <ModalDrawer
        open={starModalOpen}
        onClose={() => setStarModalOpen(false)}
        title={editingStarId ? "Edit STAR Story" : "New Behavioral STAR Story"}
        mode="modal"
      >
        <form onSubmit={handleSaveStar} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              required
              placeholder="Story Title"
              value={starForm.title}
              onChange={(e) =>
                setStarForm({ ...starForm, title: e.target.value })
              }
              className="sm:col-span-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <select
              value={starForm.theme}
              onChange={(e) =>
                setStarForm({
                  ...starForm,
                  theme: e.target.value as StarTheme,
                })
              }
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            >
              {THEMES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <textarea
            required
            rows={2}
            placeholder="Situation..."
            value={starForm.situation}
            onChange={(e) =>
              setStarForm({ ...starForm, situation: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs"
          />
          <textarea
            required
            rows={2}
            placeholder="Task..."
            value={starForm.task}
            onChange={(e) => setStarForm({ ...starForm, task: e.target.value })}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs"
          />
          <textarea
            required
            rows={3}
            placeholder="Action (what YOU specifically built/drove)..."
            value={starForm.action}
            onChange={(e) =>
              setStarForm({ ...starForm, action: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs"
          />
          <textarea
            required
            rows={2}
            placeholder="Quantified Result Metrics (e.g. -62% p95 latency)..."
            value={starForm.resultMetrics}
            onChange={(e) =>
              setStarForm({ ...starForm, resultMetrics: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs"
          />
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setStarModalOpen(false)}
              className="rounded-xl px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Save Story
            </button>
          </div>
        </form>
      </ModalDrawer>
    </div>
  );
}
