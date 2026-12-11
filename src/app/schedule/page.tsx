"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckSquare,
  Square,
  Plus,
  Code2,
  Trash2,
  CalendarDays,
  Clock,
} from "lucide-react";
import { useVault } from "@/components/providers/VaultProvider";
import { ModalDrawer } from "@/components/ui/ModalDrawer";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatDateShort } from "@/lib/utils";
import type {
  ScheduleCategory,
  ScheduleTaskDTO,
  ScheduleTaskStatus,
} from "@/types/vault";

const DAY_ORDER = [
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
];

const CATEGORIES: ScheduleCategory[] = [
  "DSA",
  "LLD / Machine Coding",
  "HLD",
  "Core Stack",
  "Resume & Career",
  "Mock / Contest",
  "Revision & Review",
];

export default function SchedulePage() {
  const router = useRouter();
  const { apiFetch, showToast } = useVault();
  const [weekNumber, setWeekNumber] = useState(1);
  const [tasks, setTasks] = useState<ScheduleTaskDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newTask, setNewTask] = useState({
    date: "2026-12-17",
    dayName: "Thursday",
    timeWindow: "07:00 – 08:00 AM",
    category: "DSA" as ScheduleCategory,
    plannedHours: 1,
    exactTopic: "",
    actionItems: "",
  });

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiFetch<ScheduleTaskDTO[]>(
        `/api/schedule?weekNumber=${weekNumber}`
      );
      setTasks(data);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load schedule",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [apiFetch, showToast, weekNumber]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadTasks();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadTasks]);

  const groupedByDay = useMemo(() => {
    const map = new Map<string, ScheduleTaskDTO[]>();
    for (const task of tasks) {
      const key = `${task.dayName}|${task.date.slice(0, 10)}`;
      const existing = map.get(key) ?? [];
      existing.push(task);
      map.set(key, existing);
    }
    return Array.from(map.entries()).sort((a, b) => {
      const dayA = a[0].split("|")[0];
      const dayB = b[0].split("|")[0];
      const idxA = DAY_ORDER.indexOf(dayA);
      const idxB = DAY_ORDER.indexOf(dayB);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      return a[0].localeCompare(b[0]);
    });
  }, [tasks]);

  const stats = useMemo(() => {
    const planned = tasks.reduce((s, t) => s + (t.plannedHours || 0), 0);
    const actual = tasks.reduce((s, t) => s + (t.actualHours || 0), 0);
    const done = tasks.filter((t) => t.status === "Completed").length;
    return {
      planned: Number(planned.toFixed(1)),
      actual: Number(actual.toFixed(1)),
      done,
      total: tasks.length,
    };
  }, [tasks]);

  const updateTask = async (
    id: string,
    patch: {
      status?: ScheduleTaskStatus;
      actualHours?: number;
      notes?: string;
    }
  ) => {
    try {
      const updated = await apiFetch<ScheduleTaskDTO>(`/api/schedule/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      setTasks((prev) => prev.map((t) => (t._id === id ? updated : t)));
      showToast("Schedule updated & synced to Roadmap", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  const handleToggleComplete = (task: ScheduleTaskDTO) => {
    const nextStatus: ScheduleTaskStatus =
      task.status === "Completed" ? "Pending" : "Completed";
    const nextActual =
      nextStatus === "Completed" && task.actualHours === 0
        ? task.plannedHours
        : task.actualHours;
    void updateTask(task._id, { status: nextStatus, actualHours: nextActual });
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch<ScheduleTaskDTO>("/api/schedule", {
        method: "POST",
        body: JSON.stringify({
          ...newTask,
          weekNumber,
          plannedHours: Number(newTask.plannedHours),
          actualHours: 0,
          status: "Pending",
          notes: "",
        }),
      });
      setAddOpen(false);
      setNewTask({ ...newTask, exactTopic: "", actionItems: "" });
      showToast("Added schedule block", "success");
      await loadTasks();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to add block", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this schedule block?")) return;
    try {
      await apiFetch(`/api/schedule/${id}`, { method: "DELETE" });
      setTasks((prev) => prev.filter((t) => t._id !== id));
      showToast("Schedule block removed", "info");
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
            Weekly Execution Planner
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Morning 1h DSA • Office Downtime 1–1.5h • Sunday 6h Build &amp; Mock (auto-syncs to Roadmap)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={weekNumber}
            onChange={(e) => setWeekNumber(Number(e.target.value))}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((w) => (
              <option key={w} value={w}>
                Week {w}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Block
          </button>
        </div>
      </div>

      {/* Week Summary Bar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <span className="text-[11px] font-medium text-slate-500">
            Planned Hours (Week {weekNumber})
          </span>
          <p className="mt-1 text-xl font-bold">{stats.planned}h</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <span className="text-[11px] font-medium text-slate-500">
            Actual Logged Hours
          </span>
          <p className="mt-1 text-xl font-bold text-indigo-500">{stats.actual}h</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <span className="text-[11px] font-medium text-slate-500">
            Tasks Completed
          </span>
          <p className="mt-1 text-xl font-bold text-emerald-500">
            {stats.done} / {stats.total}
          </p>
        </div>
      </div>

      {/* Daily Timeline Cards */}
      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
      ) : groupedByDay.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center">
          <CalendarDays className="mx-auto h-8 w-8 text-slate-400 mb-2" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            No schedule blocks for Week {weekNumber} yet.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Click &quot;Add Block&quot; or seed Week 1 starter data from the top bar.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedByDay.map(([key, dayTasks]) => {
            const [dayName, dateStr] = key.split("|");
            return (
              <div
                key={key}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-5 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {dayName}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatDateShort(dateStr)}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500">
                    {dayTasks.filter((t) => t.status === "Completed").length} /{" "}
                    {dayTasks.length} done
                  </span>
                </div>

                <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
                  {dayTasks.map((task) => {
                    const isDone = task.status === "Completed";
                    return (
                      <div
                        key={task._id}
                        className={cn(
                          "flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between",
                          isDone && "bg-emerald-500/5"
                        )}
                      >
                        <div className="flex items-start gap-3 flex-1">
                          <button
                            type="button"
                            onClick={() => handleToggleComplete(task)}
                            className="mt-0.5 text-indigo-500 hover:text-indigo-400"
                            title="Toggle Completed"
                          >
                            {isDone ? (
                              <CheckSquare className="h-5 w-5 text-emerald-500" />
                            ) : (
                              <Square className="h-5 w-5 text-slate-400" />
                            )}
                          </button>

                          <div className="space-y-1 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                                <Clock className="h-3 w-3" />
                                {task.timeWindow}
                              </span>
                              <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 dark:text-indigo-300">
                                {task.category}
                              </span>
                            </div>

                            <h3
                              className={cn(
                                "text-sm font-semibold",
                                isDone
                                  ? "line-through text-slate-400"
                                  : "text-slate-900 dark:text-slate-100"
                              )}
                            >
                              {task.exactTopic}
                            </h3>

                            {task.actionItems && (
                              <p className="whitespace-pre-line text-xs text-slate-600 dark:text-slate-400">
                                {task.actionItems}
                              </p>
                            )}

                            {task.notes && (
                              <p className="text-[11px] italic text-slate-500">
                                Note: {task.notes}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                          <div className="flex items-center gap-1.5 text-xs">
                            <span className="text-[11px] text-slate-400">
                              Actual:
                            </span>
                            <input
                              type="number"
                              step="0.25"
                              min="0"
                              defaultValue={task.actualHours}
                              onBlur={(e) => {
                                const val = Number(e.target.value);
                                if (!Number.isNaN(val) && val !== task.actualHours) {
                                  void updateTask(task._id, { actualHours: val });
                                }
                              }}
                              className="w-14 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1 text-xs"
                            />
                            <span className="text-[11px] text-slate-400">
                              / {task.plannedHours}h
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {task.category === "DSA" && (
                              <button
                                type="button"
                                onClick={() =>
                                  router.push(
                                    `/dsa-vault?quickTopic=${encodeURIComponent(
                                      task.exactTopic
                                    )}&week=${task.weekNumber}`
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20"
                              >
                                <Code2 className="h-3 w-3" />
                                Quick Log DSA
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void handleDelete(task._id)}
                              className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                              title="Delete block"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Block Modal */}
      <ModalDrawer
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={`Add Schedule Block (Week ${weekNumber})`}
        mode="modal"
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Day Name
              </label>
              <select
                value={newTask.dayName}
                onChange={(e) =>
                  setNewTask({ ...newTask, dayName: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              >
                {DAY_ORDER.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Date
              </label>
              <input
                type="date"
                required
                value={newTask.date}
                onChange={(e) =>
                  setNewTask({ ...newTask, date: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Time Window
              </label>
              <input
                required
                value={newTask.timeWindow}
                onChange={(e) =>
                  setNewTask({ ...newTask, timeWindow: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Category
              </label>
              <select
                value={newTask.category}
                onChange={(e) =>
                  setNewTask({
                    ...newTask,
                    category: e.target.value as ScheduleCategory,
                  })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Planned Hrs
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={newTask.plannedHours}
                onChange={(e) =>
                  setNewTask({
                    ...newTask,
                    plannedHours: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold mb-1">
              Exact Topic &amp; Deliverable *
            </label>
            <input
              required
              value={newTask.exactTopic}
              onChange={(e) =>
                setNewTask({ ...newTask, exactTopic: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold mb-1">
              Action Items
            </label>
            <textarea
              rows={3}
              value={newTask.actionItems}
              onChange={(e) =>
                setNewTask({ ...newTask, actionItems: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-xl px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {saving ? "Adding..." : "Add Block"}
            </button>
          </div>
        </form>
      </ModalDrawer>
    </div>
  );
}
