import mongoose from "mongoose";

export const CATEGORIES = [
  "Technology",
  "Science",
  "Health",
  "Business",
  "Design",
  "Politics",
  "Soccer",
  "Entertainment",
  "Travel",
  "Education",
];

const articleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    excerpt: { type: String, required: true, trim: true, maxlength: 400 },
    content: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: CATEGORIES },
    author: { type: String, required: true, trim: true, maxlength: 100 },
    image: { type: String, default: "" },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

articleSchema.index({ category: 1, publishedAt: -1 });

export default mongoose.model("Article", articleSchema);