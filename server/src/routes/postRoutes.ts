import { Router } from "express";
import {
  createPost,
  getPosts,
  getPostBySlug,
  updatePost,
  deletePost,
} from "../controllers/postController";
import { authMiddleware } from "../middleware/auth";
import { upload } from "../middleware/upload";

const router = Router();

router.get("/", getPosts);
router.get("/:slug", getPostBySlug);
router.post("/", authMiddleware, upload.single("coverImage"), createPost);
router.put("/:slug", authMiddleware, upload.single("coverImage"), updatePost);
router.delete("/:slug", authMiddleware, deletePost);

export default router;
