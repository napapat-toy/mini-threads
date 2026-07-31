import mongoose, { Schema, models, model } from "mongoose";

const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    image: { type: String }, // รูปโปรไฟล์จาก Google
    username: { type: String, required: true, unique: true }, // ใช้ทำ URL /profile/xxx
    bio: { type: String, default: "", maxlength: 160 },
    followers: [{ type: Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export default models.User || model("User", UserSchema);