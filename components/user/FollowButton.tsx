"use client";

import { useState, useTransition } from "react";
import { toggleFollow } from "@/lib/actions/user";

export default function FollowButton({
  targetUserId,
  initiallyFollowing,
}: {
  targetUserId: string;
  initiallyFollowing: boolean;
}) {
  const [isFollowing, setIsFollowing] = useState(initiallyFollowing);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    // Optimistic update: เปลี่ยน UI ทันทีก่อนรอ server ตอบ ทำให้รู้สึกเร็ว
    setIsFollowing((prev) => !prev);

    startTransition(async () => {
      try {
        await toggleFollow(targetUserId);
      } catch (err) {
        // ถ้า server error ให้ revert กลับ
        setIsFollowing((prev) => !prev);
      }
    });
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
        isFollowing
          ? "border border-ink-800 text-paper hover:border-red-400 hover:text-red-400"
          : "bg-thread text-ink-950"
      }`}
    >
      {isFollowing ? "กำลังติดตาม" : "ติดตาม"}
    </button>
  );
}