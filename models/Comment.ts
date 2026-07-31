import mongoose, { Schema, models, model } from "mongoose";

const CommentSchema = new Schema(
  {
    content: { type: String, required: true, maxlength: 280 },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    post: { type: Schema.Types.ObjectId, ref: "Post", required: true },
  },
  { timestamps: true }
);

export default models.Comment || model("Comment", CommentSchema);