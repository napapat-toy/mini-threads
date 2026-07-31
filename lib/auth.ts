import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { connectDB } from "./db";
import User from "@/models/User";

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  providers: [Google],
  callbacks: {
    async signIn({ user }) {
      await connectDB();

      // เช็คว่ามี user นี้ใน database แล้วหรือยัง
      const existingUser = await User.findOne({ email: user.email });

      if (!existingUser) {
        // สร้าง username จาก email (ตัดก่อน @ แล้วต่อเลขสุ่มกันชนกัน)
        const baseUsername = user.email!.split("@")[0];
        const randomSuffix = Math.floor(Math.random() * 10000);

        await User.create({
          name: user.name,
          email: user.email,
          image: user.image,
          username: `${baseUsername}${randomSuffix}`,
        });
      }

      return true;
    },
    async session({ session }) {
      await connectDB();

      const dbUser = await User.findOne({ email: session.user.email });
      if (dbUser) {
        // แนบ id และ username จาก database เข้าไปใน session
        // เพื่อให้ทุกหน้าที่เรียก session รู้ว่า user คนนี้คือใครใน DB
        session.user.id = dbUser._id.toString();
        session.user.username = dbUser.username;
      }

      return session;
    },
  },
});