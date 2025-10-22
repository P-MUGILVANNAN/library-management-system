import React, { useState, useEffect, useCallback } from 'react';
import { getBooks, borrowBook } from '../services/api'; // Changed to borrowBook
import { Book, BookStatus } from '../types';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';

const UserBooks: React.FC = () => {
    const { user } = useAuth();
    const [books, setBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [borrowingId, setBorrowingId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null); // Added error state

    const fetchBooks = useCallback(async () => {
        setLoading(true);
        setError(null); // Clear previous errors
        try {
            const data = await getBooks();
            setBooks(data);
        } catch (error) {
            console.error("Failed to fetch books:", error);
            setError("Failed to load books. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBooks();
    }, [fetchBooks]);
    
    const handleBorrow = async (book: Book) => {
      if (!user) {
        setError("Please log in to borrow books.");
        return;
      }
      
      if (book.status !== BookStatus.Available) {
        setError("This book is not available for borrowing.");
        return;
      }

      setBorrowingId(book._id);
      setError(null); // Clear previous errors
      
      try {
        const today = new Date();
        const returnDate = new Date();
        returnDate.setDate(today.getDate() + 14); // 2 week loan period
        
        // Use the dedicated borrowBook API instead of updateBook
        await borrowBook(book._id, returnDate.toISOString().split('T')[0]);
        
        // Refresh the list of books
        await fetchBooks();
        
      } catch (error: any) {
        console.error("Failed to borrow book:", error);
        setError(error.response?.data?.message || "Failed to borrow book. Please try again.");
      } finally {
        setBorrowingId(null);
      }
    };

    const filteredBooks = books.filter(book =>
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return <Loader />;
    }

    return (
        <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-md">
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-4 space-y-4 md:space-y-0">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Browse Library Books</h2>
                <input
                    type="text"
                    placeholder="Search books..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="px-4 py-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-auto"
                />
            </div>

            {/* Error Message */}
            {error && (
                <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBooks.map((book) => (
                    <div key={book._id} className="bg-white dark:bg-gray-700 rounded-lg shadow p-4 flex flex-col justify-between space-y-3">
                        <div>
                            <p className="font-bold text-lg text-gray-900 dark:text-white">{book.title}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-300">by {book.author}</p>
                            <p className="text-sm mt-2 text-gray-600 dark:text-gray-400">{book.description}</p>
                        </div>
                        <div className="flex justify-between items-center pt-3 border-t border-gray-200 dark:border-gray-600">
                             <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${book.status === BookStatus.Available ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'}`}>
                                {book.status}
                             </span>
                            <button 
                                onClick={() => handleBorrow(book)} 
                                disabled={book.status !== BookStatus.Available || borrowingId === book._id}
                                className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm disabled:bg-gray-400 disabled:cursor-not-allowed dark:disabled:bg-gray-500"
                            >
                                {borrowingId === book._id ? 'Borrowing...' : 'Borrow'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default UserBooks;