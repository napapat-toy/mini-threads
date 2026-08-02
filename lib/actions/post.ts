"use server";

import { connectDB } from "@/lib/db";
import Post from "@/models/Post";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import Comment from "@/models/Comment";

export async function createPost(content: string) {
  const session = await auth();

  if (!session?.user) {
    throw new Error("กรุณา login ก่อนโพสต์");
  }

  if (!content.trim()) {
    throw new Error("เนื้อหาโพสต์ห้ามว่าง");
  }

  if (content.length > 280) {
    throw new Error("โพสต์ยาวเกิน 280 ตัวอักษร");
  }

  await connectDB();

  await Post.create({
    content: content.trim(),
    author: session.user.id,
  });

  // บอก Next.js ว่าให้ดึงข้อมูลหน้า feed ใหม่ (cache invalidation)
  revalidatePath("/");
}

export async function getFeedPosts() {
  await connectDB();

  const posts = await Post.find()
    .sort({ createdAt: -1 })
    .limit(50)
    .populate("author", "name username image")
    .lean();

  return posts.map((post) => ({
    ...post,
    _id: post._id.toString(),
    likes: post.likes.map((id: any) => id.toString()), // ← เพิ่มบรรทัดนี้
    author: {
      ...post.author,
      _id: post.author._id.toString(),
    },
  }));
}

export async function toggleLike(postId: string) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("กรุณา login ก่อน");
  }

  await connectDB();

  const post = await Post.findById(postId);
  if (!post) throw new Error("ไม่พบโพสต์นี้");

  const userId = session.user.id;
  const alreadyLiked = post.likes.some((id: any) => id.toString() === userId);

  if (alreadyLiked) {
    await Post.findByIdAndUpdate(postId, { $pull: { likes: userId } });
  } else {
    await Post.findByIdAndUpdate(postId, { $addToSet: { likes: userId } });
  }

  revalidatePath("/");
}

export async function updatePost(postId: string, content: string) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("กรุณา login ก่อน");
  }

  if (!content.trim()) {
    throw new Error("เนื้อหาโพสต์ห้ามว่าง");
  }

  if (content.length > 280) {
    throw new Error("โพสต์ยาวเกิน 280 ตัวอักษร");
  }

  await connectDB();

  const post = await Post.findById(postId);
  if (!post) {
    throw new Error("ไม่พบโพสต์นี้");
  }

  // เช็คว่าเป็นเจ้าของโพสต์จริงหรือไม่ ก่อนแก้ไข
  if (post.author.toString() !== session.user.id) {
    throw new Error("ไม่มีสิทธิ์แก้ไขโพสต์นี้");
  }

  post.content = content.trim();
  await post.save();

  revalidatePath("/");
  revalidatePath(`/post/${postId}`);
}

export async function deletePost(postId: string) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("กรุณา login ก่อน");
  }

  await connectDB();

  const post = await Post.findById(postId);
  if (!post) {
    throw new Error("ไม่พบโพสต์นี้");
  }

  // เช็คสิทธิ์เจ้าของเหมือนกับ update
  if (post.author.toString() !== session.user.id) {
    throw new Error("ไม่มีสิทธิ์ลบโพสต์นี้");
  }

  // ลบ comment ที่ผูกกับโพสต์นี้ทั้งหมดไปด้วย ป้องกันข้อมูลกำพร้า (orphaned data)
  await Comment.deleteMany({ post: postId });
  await Post.findByIdAndDelete(postId);

  revalidatePath("/");
}