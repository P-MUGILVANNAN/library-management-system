import express from "express";
import {
  getBooks,
  getBookById,
  addBook,
  updateBook,
  deleteBook,
} from "../controllers/bookController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public Routes
router.get("/", getBooks); // Get all books
router.get("/:id", getBookById); // Get book by ID

// Protected Admin Routes
router.post("/", protect, admin, addBook); // Add new book
router.put("/:id", protect, admin, updateBook); // Update existing book
router.delete("/:id", protect, admin, deleteBook); // Delete book

export default router;
