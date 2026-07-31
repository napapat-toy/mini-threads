import mongoose, { Schema, models, model } from "mongoose";

const PostSchema = new Schema(
  {
    content: { type: String, required: true, maxlength: 280 },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    commentCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default models.Post || model("Post", PostSchema);