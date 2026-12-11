"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { CheckCircle2, AlertCircle, Info, Lock, X } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface PinStatus {
  enabled: boolean;
  unlocked: boolean;
}

interface VaultContextValue {
  theme: "dark" | "light";
  toggleTheme: () => void;
  showToast: (message: string, type?: ToastType) => void;
  pinStatus: PinStatus;
  openPinModal: () => void;
  lockVault: () => Promise<void>;
  apiFetch: <T>(url: string, init?: RequestInit) => Promise<T>;
}

const VaultContext = createContext<VaultContextValue | null>(null);

export function useVault(): VaultContextValue {
  const ctx = useContext(VaultContext);
  if (!ctx) {
    throw new Error("useVault must be used within VaultProvider");
  }
  return ctx;
}

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [pinStatus, setPinStatus] = useState<PinStatus>({
    enabled: false,
    unlocked: true,
  });
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinLoading, setPinLoading] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("sde2-vault-theme");
    const initial: "dark" | "light" = saved === "light" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", initial === "dark");
    queueMicrotask(() => setTheme(initial));
  }, []);

  const refreshPinStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/pin");
      const json = (await res.json()) as {
        success: boolean;
        data?: PinStatus;
      };
      if (json.success && json.data) {
        setPinStatus(json.data);
      }
    } catch {
      // ignore initial status check error
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/pin")
      .then((res) => res.json())
      .then((json: { success: boolean; data?: PinStatus }) => {
        if (active && json.success && json.data) {
          setPinStatus(json.data);
        }
      })
      .catch(() => {
        // ignore initial status check error
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      window.localStorage.setItem("sde2-vault-theme", next);
      return next;
    });
  }, []);

  const showToast = useCallback((message: string, type: ToastType = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const openPinModal = useCallback(() => {
    setPinInput("");
    setPinModalOpen(true);
  }, []);

  const lockVault = useCallback(async () => {
    await fetch("/api/auth/pin", { method: "DELETE" });
    await refreshPinStatus();
    showToast("Vault write-locked", "info");
  }, [refreshPinStatus, showToast]);

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinInput.trim()) return;
    setPinLoading(true);
    try {
      const res = await fetch("/api/auth/pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinInput.trim() }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: PinStatus;
        error?: string | null;
      };
      if (!res.ok || !json.success) {
        showToast(json.error || "Invalid PIN", "error");
        return;
      }
      if (json.data) {
        setPinStatus(json.data);
      }
      setPinModalOpen(false);
      setPinInput("");
      showToast("Vault unlocked for editing", "success");
    } catch {
      showToast("Failed to verify PIN", "error");
    } finally {
      setPinLoading(false);
    }
  };

  const apiFetch = useCallback(
    async <T,>(url: string, init?: RequestInit): Promise<T> => {
      const res = await fetch(url, {
        ...init,
        headers: {
          ...(init?.body ? { "Content-Type": "application/json" } : {}),
          ...(init?.headers ?? {}),
        },
      });
      const json = (await res.json()) as {
        success: boolean;
        data: T;
        error: string | null;
      };
      if (res.status === 401) {
        setPinModalOpen(true);
        throw new Error(json.error || "PIN authentication required");
      }
      if (!res.ok || !json.success) {
        throw new Error(json.error || `Request failed (${res.status})`);
      }
      return json.data;
    },
    []
  );

  return (
    <VaultContext.Provider
      value={{
        theme,
        toggleTheme,
        showToast,
        pinStatus,
        openPinModal,
        lockVault,
        apiFetch,
      }}
    >
      {children}

      {/* PIN Unlock Modal */}
      {pinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-500">
                  <Lock className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Unlock Vault Writes
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter your `APP_ACCESS_PIN` to save changes
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPinModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handlePinSubmit} className="space-y-4">
              <input
                type="password"
                autoFocus
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter PIN (default 1234 in .env.example)"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPinModalOpen(false)}
                  className="rounded-xl px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pinLoading}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {pinLoading ? "Verifying..." : "Unlock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Stack */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-xs font-medium text-slate-800 dark:text-slate-100 shadow-lg"
          >
            {t.type === "success" && (
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            )}
            {t.type === "error" && (
              <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
            )}
            {t.type === "info" && (
              <Info className="h-4 w-4 text-indigo-500 shrink-0" />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </VaultContext.Provider>
  );
}
