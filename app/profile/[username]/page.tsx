import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getUserProfile } from "@/lib/actions/user";
import FollowButton from "@/components/user/FollowButton";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const session = await auth();
  const profile = await getUserProfile(username);

  if (!profile) notFound();

  const isOwnProfile = session?.user?.username === username;
  const isFollowing = profile.followers.some(
    (f: any) => f._id === session?.user?.id
  );

  return (
    <main className="mx-auto min-h-screen max-w-xl border-x border-ink-800 px-4 py-6">
      <div className="flex items-center gap-4">
        {profile.image && (
          <img
            src={profile.image}
            alt={profile.name}
            referrerPolicy="no-referrer"
            className="h-16 w-16 rounded-full object-cover"
          />
        )}
        <div>
          <h1 className="font-display text-lg font-semibold text-paper">
            {profile.name}
          </h1>
          <p className="font-mono text-sm text-paper-muted">@{profile.username}</p>
        </div>
      </div>

      {profile.bio && <p className="mt-3 text-sm text-paper">{profile.bio}</p>}

      <div className="mt-3 flex gap-4 font-mono text-xs text-paper-muted">
        <span>{profile.following.length} กำลังติดตาม</span>
        <span>{profile.followers.length} ผู้ติดตาม</span>
      </div>

      {!isOwnProfile && session?.user && (
        <div className="mt-4">
          <FollowButton targetUserId={profile._id} initiallyFollowing={isFollowing} />
        </div>
      )}
    </main>
  );
}