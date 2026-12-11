"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "@/components/ui/CodeBlock";

interface MarkdownViewProps {
  content: string;
  className?: string;
}

export function MarkdownView({ content, className = "" }: MarkdownViewProps) {
  if (!content.trim()) {
    return (
      <p className="text-xs italic text-slate-400 dark:text-slate-500">
        No notes added yet.
      </p>
    );
  }

  return (
    <div
      className={`space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300 ${className}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-3">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-2.5">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400 mt-2">
              {children}
            </h3>
          ),
          ul: ({ children }) => (
            <ul className="list-disc pl-5 space-y-1">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 space-y-1">{children}</ol>
          ),
          p: ({ children }) => <p className="whitespace-pre-wrap">{children}</p>,
          code: ({ className: codeClass, children }) => {
            const match = /language-(\w+)/.exec(codeClass || "");
            const raw = String(children).replace(/\n$/, "");
            if (match) {
              return <CodeBlock code={raw} language={match[1]} className="my-2" />;
            }
            return (
              <code className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[12px] text-indigo-600 dark:text-indigo-300">
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
