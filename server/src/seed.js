import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import Article from "./models/Article.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function run() {
  await connectDB();

  const email = (process.env.ADMIN_EMAIL || "").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env");
  }

  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`Admin already exists: ${email}`);
  } else {
    await User.create({ email, password });
    console.log(`Admin created: ${email}`);
  }

  // Optional: npm run seed -- --articles
  if (process.argv.includes("--articles")) {
    const file = path.resolve(__dirname, "../../news-hub/src/data/articles.json");
    if (!fs.existsSync(file)) throw new Error(`Cannot find ${file}`);

    if ((await Article.countDocuments()) > 0) {
      console.log("Articles already exist, skipping import.");
    } else {
      const items = JSON.parse(fs.readFileSync(file, "utf8"));
      await Article.insertMany(
        items.map((a) => ({
          title: a.title,
          excerpt: a.excerpt,
          content: a.content,
          category: a.category,
          author: a.author,
          publishedAt: new Date(a.publishedAt),
          image: "", // empty = the frontend shows the category's default image
        }))
      );
      console.log(`Imported ${items.length} articles`);
    }
  }
}

run()
  .then(() => mongoose.disconnect())
  .catch((err) => {
    console.error(err.message);
    mongoose.disconnect().finally(() => process.exit(1));
  });