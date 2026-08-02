"use server";

import { connectDB } from "@/lib/db";
import Comment from "@/models/Comment";
import Post from "@/models/Post";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createComment(postId: string, content: string) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("กรุณา login ก่อน");
  }

  if (!content.trim()) {
    throw new Error("comment ห้ามว่าง");
  }

  await connectDB();

  // สร้าง comment และเพิ่ม commentCount พร้อมกัน
  // ใช้ Promise.all เพื่อรันทั้ง 2 คำสั่งขนานกัน (เร็วกว่ารันทีละอัน)
  await Promise.all([
    Comment.create({
      content: content.trim(),
      author: session.user.id,
      post: postId,
    }),
    Post.findByIdAndUpdate(postId, { $inc: { commentCount: 1 } }),
  ]);

  revalidatePath(`/post/${postId}`);
}

export async function getPostComments(postId: string) {
  await connectDB();

  const comments = await Comment.find({ post: postId })
    .sort({ createdAt: 1 }) // เก่าสุดอยู่บน (อ่านลำดับสนทนาได้ต่อเนื่อง)
    .populate("author", "name username image")
    .lean();

  return comments.map((c) => ({
    ...c,
    _id: c._id.toString(),
    author: { ...c.author, _id: c.author._id.toString() },
  }));
}

export async function getPostById(postId: string) {
  await connectDB();

  const post = await Post.findById(postId).populate("author", "name username image").lean();
  if (!post) return null;

  return {
    ...post,
    _id: post._id.toString(),
    likes: post.likes.map((id: any) => id.toString()), // ← เพิ่มบรรทัดนี้ถ้ายังไม่มี
    author: { ...post.author, _id: post.author._id.toString() },
  };
}