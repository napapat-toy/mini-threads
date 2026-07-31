"use client";

import { useState, useTransition } from "react";
import { createComment } from "@/lib/actions/comment";

export default function CommentForm({ postId }: { postId: string }) {
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      await createComment(postId, content);
      setContent("");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 border-b border-ink-800 px-4 py-3">
      <input
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="แสดงความเห็น..."
        className="flex-1 bg-transparent text-sm text-paper placeholder:text-paper-muted focus:outline-none"
      />
      <button
        type="submit"
        disabled={!content.trim() || isPending}
        className="font-mono text-xs text-thread disabled:opacity-40"
      >
        ส่ง
      </button>
    </form>
  );
}