"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deletePost } from "@/lib/actions/post";

export default function PostMenu({
  postId,
  onEditClick,
}: {
  postId: string;
  onEditClick: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // ปิดเมนูเมื่อคลิกนอกพื้นที่เมนู
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleDelete() {
    const confirmed = window.confirm("ลบโพสต์นี้ถาวร? ไม่สามารถกู้คืนได้");
    if (!confirmed) return;

    startTransition(async () => {
      await deletePost(postId);
      setIsOpen(false);
      router.push("/"); // เผื่ออยู่หน้ารายละเอียดโพสต์ที่เพิ่งลบ ให้กลับหน้าแรก
    });
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="rounded-full p-1 text-paper-muted transition-colors hover:bg-ink-800 hover:text-paper"
        aria-label="ตัวเลือกเพิ่มเติม"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="5" cy="12" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="19" cy="12" r="2" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-8 z-10 w-36 overflow-hidden rounded-lg border border-ink-800 bg-ink-900 shadow-lg">
          <button
            onClick={() => {
              onEditClick();
              setIsOpen(false);
            }}
            className="block w-full px-4 py-2 text-left text-sm text-paper hover:bg-ink-800"
          >
            แก้ไข
          </button>
          <button
            onClick={handleDelete}
            disabled={isPending}
            className="block w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-ink-800 disabled:opacity-40"
          >
            {isPending ? "กำลังลบ..." : "ลบ"}
          </button>
        </div>
      )}
    </div>
  );
}