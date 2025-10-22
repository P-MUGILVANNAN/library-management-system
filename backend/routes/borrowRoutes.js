import express from "express";
import {
  borrowBook,
  getAllBorrowRecords,
  getBorrowById,
  returnBook,
  getMyBorrowRecords,
} from "../controllers/borrowController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

// 🔒 Protected Routes (User must be logged in)
router.post("/", protect, borrowBook); // Borrow a book
router.get("/", protect, admin, getAllBorrowRecords); // Admin can view all borrow records
router.get("/:id", protect, getBorrowById); // Get specific borrow record by ID
router.put("/:id/return", protect, returnBook); // Return a borrowed book
router.get("/my/records", protect, getMyBorrowRecords);

export default router;
