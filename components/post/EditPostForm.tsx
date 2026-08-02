"use client";

import { useState, useTransition } from "react";
import { updatePost } from "@/lib/actions/post";

export default function EditPostForm({
  postId,
  initialContent,
  onCancel,
  onSuccess,
}: {
  postId: string;
  initialContent: string;
  onCancel: () => void;
  onSuccess: () => void;
}) {
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const remaining = 280 - content.length;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    startTransition(async () => {
      try {
        await updatePost(postId, content);
        onSuccess();
      } catch (err) {
        setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-1">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
        autoFocus
        className="w-full resize-none rounded-md border border-ink-800 bg-transparent p-2 text-[15px] text-paper focus:border-thread focus:outline-none"
      />

      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}

      <div className="mt-2 flex items-center justify-between">
        <span className={`font-mono text-xs ${remaining < 20 ? "text-thread" : "text-paper-muted"}`}>
          {remaining}
        </span>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-ink-800 px-3 py-1 text-xs text-paper-muted hover:text-paper"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            disabled={!content.trim() || remaining < 0 || isPending}
            className="rounded-full bg-thread px-3 py-1 text-xs font-medium text-ink-950 disabled:opacity-40"
          >
            {isPending ? "กำลังบันทึก..." : "บันทึก"}
          </button>
        </div>
      </div>
    </form>
  );
}