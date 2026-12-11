"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Code2,
  Layers,
  CalendarDays,
  Briefcase,
  Zap,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  Lock,
  Unlock,
  Database,
  Download,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useVault } from "@/components/providers/VaultProvider";

const NAV_ITEMS = [
  { href: "/", label: "Growth Dashboard", icon: LayoutDashboard },
  { href: "/dsa-vault", label: "DSA Playbook", icon: Code2 },
  { href: "/engineering-vault", label: "Engineering Vault", icon: Layers },
  { href: "/schedule", label: "Weekly Planner", icon: CalendarDays },
  { href: "/career", label: "Career & STAR", icon: Briefcase },
  { href: "/revision-mode", label: "Flash Revision", icon: Zap },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    theme,
    toggleTheme,
    pinStatus,
    openPinModal,
    lockVault,
    apiFetch,
    showToast,
  } = useVault();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await apiFetch<{
        roadmapWeeksUpserted: number;
        scheduleTasksInserted: number;
        dsaProblemsUpserted: number;
      }>("/api/seed", { method: "POST" });
      showToast(
        `Seeded: ${res.roadmapWeeksUpserted} weeks, ${res.scheduleTasksInserted} tasks, ${res.dsaProblemsUpserted} DSA entries`,
        "success"
      );
      window.location.reload();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Seed failed", "error");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/95 transition-all duration-200 lg:static",
          collapsed ? "w-[72px]" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800/80 px-4">
          {!collapsed && (
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold text-xs shadow-sm">
                S2
              </div>
              <div className="truncate">
                <p className="text-xs font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  SDE-2 Prep Vault
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  12-Week Command Center
                </p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:inline-flex rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80"
                )}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="border-t border-slate-200 dark:border-slate-800/80 p-3">
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800/60 p-3 text-[11px] text-slate-600 dark:text-slate-300">
              <p className="font-semibold text-slate-800 dark:text-slate-100">
                Target: ₹13–15+ LPA
              </p>
              <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                Node.js • NestJS • TS • SQL • Redis • RabbitMQ • Next.js
              </p>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 hidden sm:inline">
              SDE-2 Prep &amp; Knowledge Vault
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 disabled:opacity-50"
            >
              <Database className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {seeding ? "Seeding..." : "Seed Week 1 Starter"}
              </span>
            </button>

            <a
              href="/api/export?format=json"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Download JSON Backup"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden md:inline">JSON</span>
            </a>

            <a
              href="/api/export?format=markdown"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Download Markdown Backup"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden md:inline">MD</span>
            </a>

            {pinStatus.enabled && (
              <button
                type="button"
                onClick={() =>
                  pinStatus.unlocked ? void lockVault() : openPinModal()
                }
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium",
                  pinStatus.unlocked
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                    : "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300"
                )}
                title={
                  pinStatus.unlocked
                    ? "Vault unlocked (click to lock)"
                    : "Vault locked (click to unlock)"
                }
              >
                {pinStatus.unlocked ? (
                  <Unlock className="h-3.5 w-3.5" />
                ) : (
                  <Lock className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">
                  {pinStatus.unlocked ? "Unlocked" : "Locked"}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
