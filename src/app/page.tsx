"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Code2,
  RotateCcw,
  Layers,
  Clock,
  ArrowUpRight,
  FileText,
  Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { useVault } from "@/components/providers/VaultProvider";
import { DashboardSkeleton } from "@/components/ui/Skeleton";
import { ModalDrawer } from "@/components/ui/ModalDrawer";
import { cn, formatDateShort } from "@/lib/utils";
import type {
  DashboardSummaryDTO,
  RoadmapStatus,
  RoadmapWeekDTO,
} from "@/types/vault";

export default function DashboardPage() {
  const { apiFetch, showToast } = useVault();
  const [data, setData] = useState<DashboardSummaryDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [retroWeek, setRetroWeek] = useState<RoadmapWeekDTO | null>(null);
  const [winsText, setWinsText] = useState("");
  const [blockers, setBlockers] = useState("");
  const [carryOver, setCarryOver] = useState("");
  const [savingRetro, setSavingRetro] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const summary = await apiFetch<DashboardSummaryDTO>("/api/dashboard");
      setData(summary);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load dashboard",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [apiFetch, showToast]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDashboard();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadDashboard]);

  const handleWeekUpdate = async (
    weekNumber: number,
    patch: { status?: RoadmapStatus; loggedHours?: number }
  ) => {
    try {
      const updated = await apiFetch<RoadmapWeekDTO>(
        `/api/roadmap/${weekNumber}`,
        {
          method: "PATCH",
          body: JSON.stringify(patch),
        }
      );
      setData((prev) => {
        if (!prev) return prev;
        const roadmapWeeks = prev.roadmapWeeks.map((w) =>
          w.weekNumber === weekNumber ? updated : w
        );
        const totalHoursLogged = Number(
          roadmapWeeks
            .reduce((acc, w) => acc + (w.loggedHours || 0), 0)
            .toFixed(1)
        );
        return {
          ...prev,
          kpis: { ...prev.kpis, totalHoursLogged },
          weeklyHoursChart: roadmapWeeks.map((w) => ({
            week: `W${w.weekNumber}`,
            weekNumber: w.weekNumber,
            targetHours: w.targetHours,
            loggedHours: w.loggedHours,
          })),
          roadmapWeeks,
        };
      });
      showToast(`Updated Week ${weekNumber}`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  const openRetroDrawer = (week: RoadmapWeekDTO) => {
    setRetroWeek(week);
    setWinsText((week.retrospective?.topWins ?? []).join("\n"));
    setBlockers(week.retrospective?.blockers ?? "");
    setCarryOver(week.retrospective?.revisionCarryOver ?? "");
  };

  const saveRetrospective = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!retroWeek) return;
    setSavingRetro(true);
    try {
      const topWins = winsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const updated = await apiFetch<RoadmapWeekDTO>(
        `/api/roadmap/${retroWeek.weekNumber}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            retrospective: {
              topWins,
              blockers,
              revisionCarryOver: carryOver,
            },
          }),
        }
      );
      setData((prev) =>
        prev
          ? {
              ...prev,
              roadmapWeeks: prev.roadmapWeeks.map((w) =>
                w.weekNumber === retroWeek.weekNumber ? updated : w
              ),
            }
          : prev
      );
      setRetroWeek(null);
      showToast(`Saved Week ${retroWeek.weekNumber} retrospective`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSavingRetro(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (!data) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
        <p className="text-sm text-slate-500">
          Could not load dashboard metrics. Check your MongoDB connection and click{" "}
          <strong>Seed Week 1 Starter</strong> above.
        </p>
      </div>
    );
  }

  const { kpis, weeklyHoursChart, patternCoverage, roadmapWeeks } = data;
  const hoursPct =
    kpis.targetTotalHours > 0
      ? Math.min(
          100,
          Math.round((kpis.totalHoursLogged / kpis.targetTotalHours) * 100)
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Growth &amp; Readiness Dashboard
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            12-Week SDE-2 Execution Engine • Target: ₹13–15+ LPA • Live MongoDB Telemetry
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/dsa-vault"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            <Code2 className="h-3.5 w-3.5" />
            Log DSA Problem
          </Link>
          <Link
            href="/revision-mode"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Cram Mode
          </Link>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total DSA Solved
            </span>
            <div className="rounded-xl bg-indigo-500/10 p-2 text-indigo-500">
              <Code2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {kpis.totalDsaSolved}
          </p>
          <div className="mt-2 flex items-center gap-2 text-[11px]">
            <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 font-medium text-emerald-600 dark:text-emerald-400">
              E: {kpis.difficultyBreakdown.Easy}
            </span>
            <span className="rounded-md bg-amber-500/10 px-1.5 py-0.5 font-medium text-amber-600 dark:text-amber-400">
              M: {kpis.difficultyBreakdown.Medium}
            </span>
            <span className="rounded-md bg-rose-500/10 px-1.5 py-0.5 font-medium text-rose-600 dark:text-rose-400">
              H: {kpis.difficultyBreakdown.Hard}
            </span>
          </div>
        </div>

        <Link
          href="/dsa-vault?revision=true"
          className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:border-amber-500/50 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Pending Sunday Re-Solves
            </span>
            <div className="rounded-xl bg-amber-500/10 p-2 text-amber-500">
              <RotateCcw className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {kpis.pendingRevisionCount}
            </p>
            <span className="text-[11px] text-amber-600 dark:text-amber-400 inline-flex items-center gap-0.5 group-hover:underline">
              Open queue <ArrowUpRight className="h-3 w-3" />
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            + {kpis.pendingEngineeringRevisionCount} Engineering notes flagged
          </p>
        </Link>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Engineering Notes
            </span>
            <div className="rounded-xl bg-cyan-500/10 p-2 text-cyan-500">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {kpis.engineeringNotesCount.total}
          </p>
          <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span>LLD: {kpis.engineeringNotesCount.LLD}</span>
            <span>•</span>
            <span>HLD: {kpis.engineeringNotesCount.HLD}</span>
            <span>•</span>
            <span>Core: {kpis.engineeringNotesCount.CORE_STACK}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Study Hours Logged
            </span>
            <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-500">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {kpis.totalHoursLogged}h{" "}
            <span className="text-sm font-normal text-slate-400">
              / {kpis.targetTotalHours}h
            </span>
          </p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${hoursPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Weekly Target vs. Logged Hours (Weeks 1–12)
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">
            17.5h/week baseline across 12 weeks (210h total)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyHoursChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#1e293b",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "#f8fafc",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar
                  dataKey="targetHours"
                  name="Target Hrs"
                  fill="#64748b"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="loggedHours"
                  name="Logged Hrs"
                  fill="#6366f1"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            DSA Pattern Coverage
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">
            Problems solved grouped by primary algorithmic pattern
          </p>
          <div className="h-64 w-full">
            {patternCoverage.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                No DSA problems logged yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={patternCoverage} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis
                    type="category"
                    dataKey="pattern"
                    width={125}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#1e293b",
                      borderRadius: "12px",
                      fontSize: "12px",
                      color: "#f8fafc",
                    }}
                  />
                  <Bar
                    dataKey="count"
                    name="Problems"
                    fill="#10b981"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* 12-Week Interactive Milestone Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              12-Week Roadmap Milestone &amp; Readiness Tracker
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Update week status, logged hours, or open the Weekly Retrospective drawer
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950/60 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Week</th>
                <th className="px-4 py-3">Phase</th>
                <th className="px-4 py-3">DSA Pattern Focus</th>
                <th className="px-4 py-3">Backend / SD Focus</th>
                <th className="px-4 py-3">Sunday Deliverable</th>
                <th className="px-4 py-3">Hours</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Retro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
              {roadmapWeeks.map((w) => (
                <tr
                  key={w.weekNumber}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <td className="px-4 py-3 font-semibold whitespace-nowrap">
                    <div>W{w.weekNumber}</div>
                    <div className="text-[10px] font-normal text-slate-400">
                      {formatDateShort(w.startDate)}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        w.phase.startsWith("Phase 1") &&
                          "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300",
                        w.phase.startsWith("Phase 2") &&
                          "bg-amber-500/10 text-amber-600 dark:text-amber-300",
                        w.phase.startsWith("Phase 3") &&
                          "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                      )}
                    >
                      {w.phase}
                    </span>
                  </td>
                  <td className="px-4 py-3 max-w-[210px] text-slate-700 dark:text-slate-300">
                    {w.dsaPatternFocus}
                  </td>
                  <td className="px-4 py-3 max-w-[220px] text-slate-600 dark:text-slate-400">
                    {w.backendSystemDesignFocus}
                  </td>
                  <td className="px-4 py-3 max-w-[190px] font-medium text-slate-800 dark:text-slate-200">
                    {w.sundayDeliverable}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        defaultValue={w.loggedHours}
                        onBlur={(e) => {
                          const val = Number(e.target.value);
                          if (!Number.isNaN(val) && val !== w.loggedHours) {
                            void handleWeekUpdate(w.weekNumber, {
                              loggedHours: val,
                            });
                          }
                        }}
                        className="w-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1 text-xs"
                      />
                      <span className="text-slate-400">/ {w.targetHours}h</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <select
                      value={w.status}
                      onChange={(e) =>
                        void handleWeekUpdate(w.weekNumber, {
                          status: e.target.value as RoadmapStatus,
                        })
                      }
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1 text-xs font-medium"
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openRetroDrawer(w)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <FileText className="h-3 w-3" />
                      Retro
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Weekly Retrospective Drawer */}
      <ModalDrawer
        open={Boolean(retroWeek)}
        onClose={() => setRetroWeek(null)}
        title={
          retroWeek
            ? `Week ${retroWeek.weekNumber} Retrospective`
            : "Weekly Retrospective"
        }
        subtitle={retroWeek?.sundayDeliverable}
      >
        <form onSubmit={saveRetrospective} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Top 3 Wins (one per line)
            </label>
            <textarea
              rows={4}
              value={winsText}
              onChange={(e) => setWinsText(e.target.value)}
              placeholder="e.g. Solved LC 1 & LC 49 optimally&#10;Completed Parking Lot LLD in 90 mins"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Blockers &amp; Friction
            </label>
            <textarea
              rows={3}
              value={blockers}
              onChange={(e) => setBlockers(e.target.value)}
              placeholder="What slowed you down this week?"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Revision Carry-Over to Next Week
            </label>
            <textarea
              rows={3}
              value={carryOver}
              onChange={(e) => setCarryOver(e.target.value)}
              placeholder="Problems or topics to re-solve next Sunday..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRetroWeek(null)}
              className="rounded-xl px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingRetro}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {savingRetro ? "Saving..." : "Save Retrospective"}
            </button>
          </div>
        </form>
      </ModalDrawer>
    </div>
  );
}
