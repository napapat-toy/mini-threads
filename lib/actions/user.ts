"use server";

import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function toggleFollow(targetUserId: string) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("กรุณา login ก่อน");
  }

  const currentUserId = session.user.id;

  if (currentUserId === targetUserId) {
    throw new Error("ไม่สามารถ follow ตัวเองได้");
  }

  await connectDB();

  const currentUser = await User.findById(currentUserId);
  const isFollowing = currentUser.following.some(
    (id: any) => id.toString() === targetUserId
  );

  if (isFollowing) {
    // Unfollow: ดึงออกจากทั้ง 2 ฝั่ง
    await User.findByIdAndUpdate(currentUserId, {
      $pull: { following: targetUserId },
    });
    await User.findByIdAndUpdate(targetUserId, {
      $pull: { followers: currentUserId },
    });
  } else {
    // Follow: เพิ่มเข้าทั้ง 2 ฝั่ง
    await User.findByIdAndUpdate(currentUserId, {
      $addToSet: { following: targetUserId }, // addToSet กันเพิ่มซ้ำ
    });
    await User.findByIdAndUpdate(targetUserId, {
      $addToSet: { followers: currentUserId },
    });
  }

  revalidatePath(`/profile`);
}

export async function getUserProfile(username: string) {
  await connectDB();

  const user = await User.findOne({ username })
    .populate("followers", "name username image")
    .populate("following", "name username image")
    .lean();

  if (!user) return null;

  return {
    ...user,
    _id: user._id.toString(),
    followers: user.followers.map((f: any) => ({
      ...f,
      _id: f._id.toString(),
    })),
    following: user.following.map((f: any) => ({
      ...f,
      _id: f._id.toString(),
    })),
  };
}