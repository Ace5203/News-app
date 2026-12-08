import { Router } from "express";
import mongoose from "mongoose";
import Article, { CATEGORIES } from "../models/Article.js";
import { requireAdmin } from "../middleware/auth.js";
import { upload, deleteUploadedFile } from "../middleware/upload.js";

const router = Router();

function toClient(req, doc) {
  const a = doc.toObject ? doc.toObject() : doc;
  let image = a.image || "";
  if (image.startsWith("/uploads/")) {
    image = `${req.protocol}://${req.get("host")}${image}`;
  }
  return {
    id: String(a._id),
    title: a.title,
    excerpt: a.excerpt,
    content: a.content,
    category: a.category,
    author: a.author,
    image,
    publishedAt: new Date(a.publishedAt).toISOString(),
  };
}

function readFields(body = {}) {
  const text = (v) => (typeof v === "string" ? v.trim() : "");
  return {
    title: text(body.title),
    excerpt: text(body.excerpt),
    content: text(body.content),
    category: text(body.category),
    author: text(body.author),
    publishedAt: body.publishedAt ? new Date(body.publishedAt) : null,
  };
}

function validate(f) {
  const errors = [];
  if (!f.title) errors.push("Title is required");
  if (!f.excerpt) errors.push("Short description is required");
  if (!f.content) errors.push("Content is required");
  if (!f.author) errors.push("Author is required");
  if (!CATEGORIES.includes(f.category)) {
    errors.push(`Category must be one of: ${CATEGORIES.join(", ")}`);
  }
  if (f.publishedAt && Number.isNaN(f.publishedAt.getTime())) {
    errors.push("Publication date is invalid");
  }
  return errors;
}

const discardUpload = (req) => {
  if (req.file) deleteUploadedFile(`/uploads/${req.file.filename}`);
};

// Public: list all articles (newest first)
router.get("/", async (req, res, next) => {
  try {
    const articles = await Article.find().sort({ publishedAt: -1, createdAt: -1 });
    res.json(articles.map((a) => toClient(req, a)));
  } catch (err) {
    next(err);
  }
});

// Public: one article
router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Article not found" });
    }
    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ message: "Article not found" });
    res.json(toClient(req, article));
  } catch (err) {
    next(err);
  }
});

// Admin: create
router.post("/", requireAdmin, upload.single("image"), async (req, res, next) => {
  try {
    const fields = readFields(req.body);
    const errors = validate(fields);
    if (errors.length) {
      discardUpload(req);
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const article = await Article.create({
      ...fields,
      publishedAt: fields.publishedAt || new Date(),
      image: req.file ? `/uploads/${req.file.filename}` : "",
    });
    res.status(201).json(toClient(req, article));
  } catch (err) {
    discardUpload(req);
    next(err);
  }
});

// Admin: update
router.put("/:id", requireAdmin, upload.single("image"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      discardUpload(req);
      return res.status(404).json({ message: "Article not found" });
    }

    const article = await Article.findById(req.params.id);
    if (!article) {
      discardUpload(req);
      return res.status(404).json({ message: "Article not found" });
    }

    const fields = readFields(req.body);
    const errors = validate(fields);
    if (errors.length) {
      discardUpload(req);
      return res.status(400).json({ message: "Validation failed", errors });
    }

    article.title = fields.title;
    article.excerpt = fields.excerpt;
    article.content = fields.content;
    article.category = fields.category;
    article.author = fields.author;
    if (fields.publishedAt) article.publishedAt = fields.publishedAt;

    if (req.file) {
      deleteUploadedFile(article.image);
      article.image = `/uploads/${req.file.filename}`;
    } else if (req.body.removeImage === "true") {
      deleteUploadedFile(article.image);
      article.image = "";
    }

    await article.save();
    res.json(toClient(req, article));
  } catch (err) {
    discardUpload(req);
    next(err);
  }
});

// Admin: delete
router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Article not found" });
    }
    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ message: "Article not found" });

    deleteUploadedFile(article.image);
    await article.deleteOne();
    res.json({ message: "Article deleted" });
  } catch (err) {
    next(err);
  }
});

export default router;