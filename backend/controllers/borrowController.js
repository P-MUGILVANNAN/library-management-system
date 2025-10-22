import Borrow from "../models/Borrow.js";
import Book from "../models/Book.js";

// 📌 Borrow a Book
export const borrowBook = async (req, res) => {
  try {
    const { book, dueDate } = req.body;
    const user = req.user._id; // From auth middleware

    // Check if book exists
    const bookData = await Book.findById(book);
    if (!bookData) {
      return res.status(404).json({ message: "Book not found" });
    }

    // Check availability
    if (bookData.status !== "Available") {
      return res.status(400).json({ message: "Book is not available" });
    }

    // Create borrow record
    const newBorrow = await Borrow.create({
      user,
      book,
      dueDate,
    });

    // Update Book Status
    bookData.status = "Borrowed";
    await bookData.save();

    res.status(201).json({
      message: "Book borrowed successfully",
      data: newBorrow,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📌 Get All Borrow Records
export const getAllBorrowRecords = async (req, res) => {
  try {
    const records = await Borrow.find()
      .populate("user", "name email")
      .populate("book", "title author isbn");

    // Auto update overdue status
    records.forEach(async (record) => {
      if (
        record.status === "Borrowed" &&
        new Date() > new Date(record.dueDate)
      ) {
        record.status = "Overdue";
        await record.save();
      }
    });

    res.status(200).json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📌 Get Borrow Record by ID
export const getBorrowById = async (req, res) => {
  try {
    const record = await Borrow.findById(req.params.id)
      .populate("user", "name email")
      .populate("book", "title author isbn");

    if (!record) {
      return res.status(404).json({ message: "Borrow record not found" });
    }

    res.status(200).json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📌 Return a Book
export const returnBook = async (req, res) => {
  try {
    const borrowId = req.params.id;
    const record = await Borrow.findById(borrowId);

    if (!record) {
      return res.status(404).json({ message: "Borrow record not found" });
    }

    if (record.status === "Returned") {
      return res.status(400).json({ message: "Book already returned" });
    }

    // Update return date and status
    record.returnDate = Date.now();
    record.status = "Returned";
    await record.save();

    // Update book availability
    const bookData = await Book.findById(record.book);
    bookData.status = "Available";
    await bookData.save();

    res.status(200).json({
      message: "Book returned successfully",
      data: record,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📌 Get Current User's Borrow Records
export const getMyBorrowRecords = async (req, res) => {
  try {
    const userId = req.user._id;
    const records = await Borrow.find({ user: userId })
      .populate("book", "title author isbn genre description")
      .sort({ borrowDate: -1 });

    // Auto update overdue status
    records.forEach(async (record) => {
      if (
        record.status === "Borrowed" &&
        new Date() > new Date(record.dueDate)
      ) {
        record.status = "Overdue";
        await record.save();
      }
    });

    res.status(200).json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
