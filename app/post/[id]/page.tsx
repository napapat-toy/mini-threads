import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getPostById, getPostComments } from "@/lib/actions/comment";
import CommentForm from "@/components/post/CommentForm";
import Link from "next/link";

function timeAgo(date: string) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "เมื่อสักครู่";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} นาทีที่แล้ว`;
  return `${Math.floor(minutes / 60)} ชม.ที่แล้ว`;
}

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

      <div className="border-b border-ink-800 px-4 py-4">
        <div className="flex items-center gap-2">
          <span className="font-display font-medium text-paper">{post.author.name}</span>
          <span className="font-mono text-xs text-paper-muted">@{post.author.username}</span>
        </div>
        <p className="mt-2 whitespace-pre-wrap text-[15px] text-paper">{post.content}</p>
        <p className="mt-2 font-mono text-xs text-paper-muted">{timeAgo(post.createdAt)}</p>
      </div>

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