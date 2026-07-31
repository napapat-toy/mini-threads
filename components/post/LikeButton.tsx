"use client";

import { useOptimistic, useTransition } from "react";
import { toggleLike } from "@/lib/actions/post";

export default function LikeButton({
  postId,
  likes,
  currentUserId,
}: {
  postId: string;
  likes: string[];
  currentUserId?: string;
}) {
  // คำนวณสถานะจริงจาก prop ใหม่ทุก render เสมอ ไม่มีทางค้างค่าเก่า
  const isLiked = currentUserId ? likes.includes(currentUserId) : false;

  const [optimistic, setOptimistic] = useOptimistic(
    { liked: isLiked, count: likes.length },
    (_state, newLiked: boolean) => ({
      liked: newLiked,
      count: newLiked ? likes.length + 1 : likes.length - 1,
    })
  );

  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (!currentUserId) return;

    startTransition(async () => {
      setOptimistic(!optimistic.liked);
      await toggleLike(postId);
    });
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className={`font-mono text-xs transition-colors ${
        optimistic.liked ? "text-thread" : "text-paper-muted hover:text-thread"
      }`}
    >
      {optimistic.liked ? "♥" : "♡"} {optimistic.count}
    </button>
  );
}