"use client";

import { useState } from "react";
import Link from "next/link";
import LikeButton from "./LikeButton";
import PostMenu from "./PostMenu";
import EditPostForm from "./EditPostForm";

interface PostCardProps {
  post: {
    _id: string;
    content: string;
    createdAt: string;
    likes: string[];
    commentCount: number;
    author: {
      _id: string;
      name: string;
      username: string;
      image?: string;
    };
  };
  currentUserId?: string;
  isLast?: boolean;
}

function timeAgo(date: string) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "เมื่อสักครู่";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} นาทีที่แล้ว`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ชม.ที่แล้ว`;
  return `${Math.floor(hours / 24)} วันที่แล้ว`;
}

export default function PostCard({ post, currentUserId, isLast }: PostCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const isOwner = currentUserId === post.author._id;

  return (
    <div className="relative flex gap-4 px-4">
      <div className="flex flex-col items-center">
        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-ink-800">
          {post.author.image && (
            <img
              src={post.author.image}
              alt={post.author.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          )}
        </div>
        {!isLast && <div className="mt-2 w-px flex-1 border-l border-dashed border-ink-800" />}
      </div>

      <div className="flex-1 pb-6">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <Link
              href={`/profile/${post.author.username}`}
              className="font-display text-[15px] font-medium text-paper hover:underline"
            >
              {post.author.name}
            </Link>
            <span className="font-mono text-xs text-paper-muted">@{post.author.username}</span>
            <span className="font-mono text-xs text-paper-muted">· {timeAgo(post.createdAt)}</span>
          </div>

          {/* เมนูโชว์เฉพาะโพสต์ของตัวเองเท่านั้น */}
          {isOwner && !isEditing && (
            <PostMenu postId={post._id} onEditClick={() => setIsEditing(true)} />
          )}
        </div>

        {isEditing ? (
          <EditPostForm
            postId={post._id}
            initialContent={post.content}
            onCancel={() => setIsEditing(false)}
            onSuccess={() => setIsEditing(false)}
          />
        ) : (
          <Link href={`/post/${post._id}`}>
            <p className="mt-1 whitespace-pre-wrap text-[15px] leading-relaxed text-paper">
              {post.content}
            </p>
          </Link>
        )}

        <div className="mt-3 flex items-center gap-5">
          <LikeButton postId={post._id} likes={post.likes} currentUserId={currentUserId} />
          <Link href={`/post/${post._id}`} className="font-mono text-xs text-paper-muted hover:text-paper">
            💬 {post.commentCount}
          </Link>
        </div>
      </div>
    </div>
  );
}