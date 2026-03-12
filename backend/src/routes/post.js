import express from "express";
import Post from "../models/Post.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Get all posts
router.get("/", async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("userId", "name username role")
      .populate("replies.userId", "name username role")
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch posts" });
  }
});

// Create a new post
router.post("/", requireAuth, async (req, res) => {
  try {
    const { content, category, isAnonymous } = req.body;
    if (!content) return res.status(400).json({ error: "Content is required" });

    const newPost = new Post({
      userId: req.user._id,
      content,
      category: category || "General",
      isAnonymous: !!isAnonymous
    });

    await newPost.save();
    const populatedPost = await Post.findById(newPost._id).populate("userId", "name username role");
    res.status(201).json(populatedPost);
  } catch (error) {
    res.status(500).json({ error: "Failed to create post" });
  }
});

// Like/Unlike a post
router.post("/:id/like", requireAuth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });

    const index = post.likes.indexOf(req.user._id);
    if (index === -1) {
      post.likes.push(req.user._id);
    } else {
      post.likes.splice(index, 1);
    }

    await post.save();
    res.json({ likesCount: post.likes.length, isLiked: index === -1 });
  } catch (error) {
    res.status(500).json({ error: "Failed to like post" });
  }
});

// Add a reply
router.post("/:id/reply", requireAuth, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: "Reply content is required" });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });

    post.replies.push({
      userId: req.user._id,
      content
    });

    await post.save();
    const updatedPost = await Post.findById(post._id).populate("replies.userId", "name username role");
    res.json(updatedPost.replies[updatedPost.replies.length - 1]);
  } catch (error) {
    res.status(500).json({ error: "Failed to add reply" });
  }
});

export default router;
