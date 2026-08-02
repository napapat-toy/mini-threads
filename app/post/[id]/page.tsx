import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getPostById, getPostComments } from "@/lib/actions/comment";
import PostCard from "@/components/post/PostCard";
import CommentForm from "@/components/post/CommentForm";

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const post = await getPostById(id);
  if (!post) notFound();

  const comments = await getPostComments(id);

  return (
    <main className="mx-auto min-h-screen max-w-xl border-x border-ink-800">
      <header className="border-b border-ink-800 px-4 py-4">
        <Link href="/" className="font-mono text-sm text-paper-muted hover:text-paper">
          ← กลับ
        </Link>
      </header>

      {/* ใช้ PostCard ตัวเดิม แทนโค้ดแยกที่เคยเขียนไว้ */}
      <PostCard post={post} currentUserId={session?.user?.id} isLast />

      {session?.user && <CommentForm postId={post._id} />}

      <div>
        {comments.map((comment: any) => (
          <div key={comment._id} className="border-b border-ink-800 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-medium text-paper">
                {comment.author.name}
              </span>
              <span className="font-mono text-xs text-paper-muted">
                @{comment.author.username}
              </span>
            </div>
            <p className="mt-1 text-sm text-paper">{comment.content}</p>
          </div>
        ))}
      </div>
    </main>
  );
}