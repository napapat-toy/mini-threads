import { auth } from "@/lib/auth";
import { getFeedPosts } from "@/lib/actions/post";
import PostForm from "@/components/post/PostForm";
import PostCard from "@/components/post/PostCard";
import Link from "next/link";

export default async function HomePage() {
  const session = await auth();
  const posts = await getFeedPosts();

  return (
    <main className="mx-auto min-h-screen max-w-xl border-x border-ink-800">
      <header className="border-b border-ink-800 px-4 py-4">
        <h1 className="font-display text-xl font-semibold text-paper">Threads</h1>
      </header>

      {session?.user ? (
        <PostForm />
      ) : (
        
         <Link href="/api/auth/signin"
          className="block border-b border-ink-800 px-4 py-4 text-center text-sm text-thread"
        >
          Sign in with Google เพื่อเริ่มโพสต์
        </Link>
      )}

      <div className="pt-4">
        {posts.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-paper-muted">
            ยังไม่มีโพสต์ — เป็นคนแรกที่เล่าเรื่องสิ
          </p>
        ) : (
          posts.map((post, i) => (
            <PostCard key={post._id} post={post} isLast={i === posts.length - 1} currentUserId={session?.user?.id} />
          ))
        )}
      </div>
    </main>
  );
}