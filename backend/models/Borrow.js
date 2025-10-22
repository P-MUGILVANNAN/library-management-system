import mongoose from "mongoose";

const borrowSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true, // Who borrowed the book
    },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true, // Which book was borrowed
    },
    borrowDate: {
      type: Date,
      default: Date.now, // Automatically set when borrowed
    },
    dueDate: {
      type: Date,
      required: true, // Must specify return deadline
    },
    returnDate: {
      type: Date, // Filled when user returns the book
    },
    status: {
      type: String,
      enum: ["Borrowed", "Returned", "Overdue"],
      default: "Borrowed",
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

const Borrow = mongoose.model("Borrow", borrowSchema);

export default Borrow;
