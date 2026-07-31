"use client";

import { useState, useTransition } from "react";
import { createPost } from "@/lib/actions/post";

export default function PostForm() {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const remaining = 280 - content.length;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    startTransition(async () => {
      try {
        await createPost(content);
        setContent("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="border-b border-ink-800 px-4 py-4">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="มีอะไรอยากเล่า?"
        rows={3}
        className="w-full resize-none bg-transparent text-[15px] text-paper placeholder:text-paper-muted focus:outline-none"
      />

      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}

      <div className="mt-2 flex items-center justify-between">
        <span
          className={`font-mono text-xs ${
            remaining < 20 ? "text-thread" : "text-paper-muted"
          }`}
        >
          {remaining}
        </span>

        <button
          type="submit"
          disabled={!content.trim() || remaining < 0 || isPending}
          className="rounded-full bg-thread px-4 py-1.5 text-sm font-medium text-ink-950 transition-opacity disabled:opacity-40"
        >
          {isPending ? "กำลังโพสต์..." : "โพสต์"}
        </button>
      </div>
    </form>
  );
}