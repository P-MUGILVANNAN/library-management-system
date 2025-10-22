import axios from "axios";
import { Book, BorrowRecord, User, UserRole } from "../types";

// --- Base URL ---
const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

// --- Helper: Attach JWT token dynamically ---
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- BOOKS API ---
// ✅ Get all books
export const getBooks = async (): Promise<Book[]> => {
  const { data } = await API.get("/books");
  return data;
};

// ✅ Get book by ID
export const getBookById = async (id: string): Promise<Book> => {
  const { data } = await API.get(`/books/${id}`);
  return data;
};

// ✅ Add a new book (Admin only)
export const addBook = async (bookData: Omit<Book, "id">): Promise<Book> => {
  const { data } = await API.post("/books", bookData);
  return data;
};

// ✅ Update book (Admin only)
export const updateBook = async (
  id: string,
  updatedData: Partial<Book>
): Promise<Book> => {
  const { data } = await API.put(`/books/${id}`, updatedData);
  return data;
};

// ✅ Delete a book (Admin only)
export const deleteBook = async (id: string): Promise<void> => {
  await API.delete(`/books/${id}`);
};

// --- USERS & AUTH API ---
// ✅ Register user
export const registerUser = async (userData: {
  name: string;
  email: string;
  password: string;
}): Promise<User> => {
  const { data } = await API.post("/auth/register", userData);
  return data;
};

// ✅ Login user
// ✅ Login user
export const loginUser = async (credentials: {
  email: string;
  password: string;
}): Promise<{ token: string; user: User }> => {
  const { data } = await API.post("/auth/login", credentials);
  if (data.token) {
    localStorage.setItem("token", data.token);
  }
  
  // Transform the API response to match the expected format
  const user: User = {
    id: data._id,
    name: data.name,
    email: data.email,
    role: data.role as UserRole, // Cast to UserRole enum
  };
  
  return {
    token: data.token,
    user: user
  };
};

// ✅ Get all users (Admin only)
export const getUsers = async (): Promise<User[]> => {
  const { data } = await API.get("/auth/users");
  return data;
};

// ✅ Get logged-in user profile
export const getProfile = async (): Promise<User> => {
  const { data } = await API.get("/auth/profile");
  return data;
};

// ✅ Logout user
export const logoutUser = (): void => {
  localStorage.removeItem("token");
};

// --- BORROW API ---
// ✅ Borrow a book
export const borrowBook = async (bookId: string, dueDate: string) => {
  const { data } = await API.post("/borrow", { book: bookId, dueDate });
  return data;
};

// ✅ Return a book
export const returnBook = async (borrowId: string) => {
  const { data } = await API.put(`/borrow/${borrowId}/return`);
  return data;
};

// ✅ Get all borrow records (Admin)
export const getBorrowRecords = async () => {
  const { data } = await API.get("/borrow");
  return data;
};

// ✅ Get current user's borrow records
export const getMyBorrowRecords = async (): Promise<BorrowRecord[]> => {
  const { data } = await API.get("/borrow/my/records");
  return data;
};
// ✅ Get borrow record by ID
export const getBorrowById = async (id: string) => {
  const { data } = await API.get(`/borrow/${id}`);
  return data;
};
