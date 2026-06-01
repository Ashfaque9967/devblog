import { Request, Response } from "express";
import { Post } from "../models/Post";
import { AuthRequest } from "../middleware/auth";

import cloudinary from "../config/cloudinary";

export const createPost = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    // Multer should populate req.body, but fallback to empty object
    const body = req.body || {};
    const title = body.title || "";
    const content = body.content || "";
    const file = (req as any).file;

    let slug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const existingSlug = await Post.findOne({ slug });
    if (existingSlug) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    let coverImage = null;
    if (file?.path) {
      const result = await (cloudinary.uploader.upload as any)(file.path, {
        folder: "devblog",
        transformation: [{ width: 1200, height: 630, crop: "limit" }],
      });
      coverImage = result.secure_url;
    }

    const post = await Post.create({
      title,
      slug,
      content,
      coverImage,
      author: (req as AuthRequest).userId,
      published: true,
    });

    res.status(201).json({
      message: "Post created successfully",
      post,
    });
  } catch (error) {
    console.error("Create post error:", error);
    res.status(500).json({ message: "Failed to create post" });
  }
};

export const getPosts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { search } = req.query;

    const query: any = { published: true };

    if (search && typeof search === "string") {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ];
    }

    const posts = await Post.find(query)
      .populate("author", "name")
      .sort({ createdAt: -1 });

    res.json({
      posts,
    });
  } catch (error) {
    console.error("Get posts error:", error);
    res.status(500).json({ message: "Failed to fetch posts" });
  }
};

export const getPostBySlug = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { slug } = req.params;

    const post = await Post.findOne({ slug, published: true }).populate(
      "author",
      "name",
    );

    if (!post) {
      res.status(404).json({ message: "Post not found" });
      return;
    }

    res.json({ post });
  } catch (error) {
    console.error("Get post error:", error);
    res.status(500).json({ message: "Failed to fetch post" });
  }
};

export const updatePost = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { slug } = req.params;
    const body = req.body || {};
    const title = body.title || "";
    const content = body.content || "";
    const coverImageField = body.coverImage as string | undefined;
    const file = (req as any).file;
    const userId = (req as AuthRequest).userId;

    const post = await Post.findOne({ slug });

    if (!post) {
      res.status(404).json({ message: "Post not found" });
      return;
    }

    if (post.author.toString() !== userId) {
      res.status(403).json({ message: "Not authorized to edit this post" });
      return;
    }

    // Handle image changes
    let coverImage: string | null = post.coverImage;
    if (file && file.path) {
      // New image uploaded
      const result = await (cloudinary.uploader.upload as any)(file.path, {
        folder: "devblog",
        transformation: [{ width: 1200, height: 630, crop: "limit" }],
      });
      coverImage = result.secure_url;
    } else if (coverImageField === "null") {
      // Explicitly removed
      coverImage = null;
    }
    // If neither, keep existing image

    post.title = title || post.title;
    post.content = content || post.content;
    post.coverImage = coverImage;

    await post.save();

    res.json({
      message: "Post updated successfully",
      post,
    });
  } catch (error) {
    console.error("Update post error:", error);
    res.status(500).json({ message: "Failed to update post" });
  }
};

export const deletePost = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { slug } = req.params;
    const userId = (req as AuthRequest).userId;

    const post = await Post.findOne({ slug });

    if (!post) {
      res.status(404).json({ message: "Post not found" });
      return;
    }

    if (post.author.toString() !== userId) {
      res.status(403).json({ message: "Not authorized to delete this post" });
      return;
    }

    await Post.deleteOne({ _id: post._id });

    res.json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error("Delete post error:", error);
    res.status(500).json({ message: "Failed to delete post" });
  }
};

