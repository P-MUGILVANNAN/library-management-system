import React, { useState, useEffect, useCallback } from 'react';
import { getBooks, updateBook, getUsers, getBorrowRecords, returnBook } from '../services/api';
import { Book, BookStatus, User, BorrowRecord } from '../types';
import Loader from '../components/Loader';

const AdminBorrowedBooks: React.FC = () => {
    const [borrowedBooks, setBorrowedBooks] = useState<Book[]>([]);
    const [borrowRecords, setBorrowRecords] = useState<BorrowRecord[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchBorrowedBooks = useCallback(async () => {
        setLoading(true);
        try {
            // Fetch all data in parallel
            const [allBooks, allUsers, borrowRecordsData] = await Promise.all([
                getBooks(),
                getUsers(),
                getBorrowRecords()
            ]);
            
            setUsers(allUsers);
            setBorrowRecords(borrowRecordsData);
            
            // Filter for currently borrowed books
            const currentlyBorrowed = allBooks.filter(book => 
                book.status === BookStatus.Borrowed
            );
            setBorrowedBooks(currentlyBorrowed);
        } catch (error) {
            console.error("Failed to fetch borrowed books:", error);
        } finally {
            setLoading(false);
        }
    }, []);
    
    useEffect(() => {
        fetchBorrowedBooks();
    }, [fetchBorrowedBooks]);

    const handleReturnBook = async (bookId: string, borrowRecordId?: string) => {
        try {
            if (borrowRecordId) {
                // Use the borrow API to return the book
                await returnBook(borrowRecordId);
            } else {
                // Fallback: update book directly
                await updateBook(bookId, { 
                    status: BookStatus.Available, 
                    borrowedBy: undefined, 
                    borrowDate: undefined, 
                    returnDate: undefined 
                });
            }
            fetchBorrowedBooks(); // Refresh the list
        } catch (error) {
            console.error("Failed to return book:", error);
        }
    };

    const getUserName = (userId?: string) => {
        if (!userId) return 'Unknown';
        const user = users.find(u => u.id === userId);
        return user ? user.name : 'Unknown User';
    };

    const getBorrowInfo = (bookId: string) => {
        // Find the active borrow record for this book
        const record = borrowRecords.find(record => 
            (typeof record.book === 'string' ? record.book === bookId : record.book.id === bookId) &&
            (record.status === 'Borrowed' || record.status === 'Overdue')
        );
        
        return {
            borrowDate: record?.borrowDate ? new Date(record.borrowDate).toLocaleDateString() : 'N/A',
            dueDate: record?.dueDate ? new Date(record.dueDate).toLocaleDateString() : 'N/A',
            borrowId: record?.id || record?._id,
            status: record?.status || 'Unknown'
        };
    };

    const getBorrowRecordForBook = (bookId: string) => {
        return borrowRecords.find(record => 
            (typeof record.book === 'string' ? record.book === bookId : record.book.id === bookId) &&
            (record.status === 'Borrowed' || record.status === 'Overdue')
        );
    };

    const getBorrowerInfo = (bookId: string) => {
        const record = getBorrowRecordForBook(bookId);
        if (!record) return 'Unknown';
        
        if (typeof record.user === 'object') {
            return record.user.name;
        } else {
            return getUserName(record.user);
        }
    };

    if (loading) {
        return <Loader />;
    }

    return (
        <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Borrowed Books</h2>
            <div className="overflow-x-auto">
                 {/* Desktop Table */}
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 hidden md:table">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Book Title</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Borrowed By</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Borrow Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Due Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Action</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {borrowedBooks.length === 0 ? (
                             <tr>
                                <td colSpan={6} className="text-center py-10 text-gray-500 dark:text-gray-400">
                                    No books are currently borrowed.
                                </td>
                            </tr>
                        ) : borrowedBooks.map((book) => {
                            const borrowInfo = getBorrowInfo(book.id);
                            const record = getBorrowRecordForBook(book.id);
                            
                            return (
                                <tr key={book.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                                        {book.title}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                        {getBorrowerInfo(book.id)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                        {borrowInfo.borrowDate}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                        {borrowInfo.dueDate}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                            borrowInfo.status === 'Overdue' 
                                                ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                                : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                        }`}>
                                            {borrowInfo.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button 
                                            onClick={() => handleReturnBook(book.id, borrowInfo.borrowId)} 
                                            className="px-3 py-1 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors text-xs"
                                        >
                                            Mark as Returned
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                 
                 {/* Mobile Cards */}
                 <div className="grid grid-cols-1 gap-4 md:hidden">
                     {borrowedBooks.length === 0 ? (
                        <p className="text-center py-10 text-gray-500 dark:text-gray-400">
                            No books are currently borrowed.
                        </p>
                     ) : borrowedBooks.map((book) => {
                         const borrowInfo = getBorrowInfo(book.id);
                         const record = getBorrowRecordForBook(book.id);
                         
                         return (
                            <div key={book.id} className="bg-white dark:bg-gray-700 rounded-lg shadow p-4 space-y-3">
                               <div>
                                    <p className="font-bold text-gray-900 dark:text-white">{book.title}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-300">
                                        Borrowed by: {getBorrowerInfo(book.id)}
                                    </p>
                                </div>
                                 <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                                    <p><strong>Borrowed:</strong> {borrowInfo.borrowDate}</p>
                                    <p><strong>Due by:</strong> {borrowInfo.dueDate}</p>
                                    <p>
                                        <strong>Status:</strong> 
                                        <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                                            borrowInfo.status === 'Overdue' 
                                                ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                                : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                        }`}>
                                            {borrowInfo.status}
                                        </span>
                                    </p>
                                </div>
                                <div className="flex justify-end pt-3 border-t border-gray-200 dark:border-gray-600">
                                    <button 
                                        onClick={() => handleReturnBook(book.id, borrowInfo.borrowId)} 
                                        className="w-full px-3 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors text-sm"
                                    >
                                        Mark as Returned
                                    </button>
                                </div>
                            </div>
                         );
                     })}
                </div>
            </div>
        </div>
    );
};

export default AdminBorrowedBooks;