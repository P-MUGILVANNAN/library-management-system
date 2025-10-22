export interface BorrowRecord {
  id: string;
  _id?: string;
  user: string | User; // Can be user ID or populated user object
  book: string | Book; // Can be book ID or populated book object
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'Borrowed' | 'Returned' | 'Overdue';
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export enum UserRole {
  Admin = 'Admin',
  User = 'User',
}

export enum BookStatus {
  Available = 'Available',
  Borrowed = 'Borrowed',
}

export interface Book {
  _id: string;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  description: string;
  status: BookStatus;
  borrowedBy?: string; // userId
  borrowDate?: string;
  returnDate?: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  loading: boolean;
}
