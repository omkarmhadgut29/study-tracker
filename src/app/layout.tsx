import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { VaultProvider } from "@/components/providers/VaultProvider";
import { AppShell } from "@/components/layout/AppShell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SDE-2 Prep & Knowledge Vault",
  description:
    "12-Week SDE-2 Interview Preparation Command Center: DSA Playbook, LLD/HLD/Core Stack Vault, Weekly Execution Planner, Competency Matrix & STAR Bank.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans">
        <VaultProvider>
          <AppShell>{children}</AppShell>
        </VaultProvider>
      </body>
    </html>
  );
}
