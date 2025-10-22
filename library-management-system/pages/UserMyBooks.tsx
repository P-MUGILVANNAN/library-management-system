import React, { useState, useEffect, useCallback } from 'react';
import { getMyBorrowRecords, returnBook } from '../services/api';
import { BorrowRecord, BookStatus } from '../types';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';

const UserMyBooks: React.FC = () => {
    const { user } = useAuth();
    const [borrowRecords, setBorrowRecords] = useState<BorrowRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [returningId, setReturningId] = useState<string | null>(null);

    const fetchMyBorrowedBooks = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        try {
            const allRecords = await getMyBorrowRecords();
            // Filter records for current user and active borrows (not returned)
            const myRecords = allRecords.filter(record => 
                (typeof record.user === 'string' ? record.user : record.user.id) === user.id && 
                record.status !== 'Returned'
            );
            setBorrowRecords(myRecords);
        } catch (error) {
            console.error("Failed to fetch borrowed books:", error);
        } finally {
            setLoading(false);
        }
    }, [user]);
    
    useEffect(() => {
        fetchMyBorrowedBooks();
    }, [fetchMyBorrowedBooks]);

    const handleReturnBook = async (borrowId: string) => {
        setReturningId(borrowId);
        try {
            await returnBook(borrowId);
            fetchMyBorrowedBooks(); // Refresh the list
        } catch (error) {
            console.error("Failed to return book:", error);
        } finally {
            setReturningId(null);
        }
    };

    // Helper function to get book title from borrow record
    const getBookTitle = (record: BorrowRecord): string => {
        if (typeof record.book === 'string') {
            return 'Loading...'; // You might want to fetch book details separately
        }
        return record.book.title;
    };

    // Helper function to get book author from borrow record
    const getBookAuthor = (record: BorrowRecord): string => {
        if (typeof record.book === 'string') {
            return 'Loading...'; // You might want to fetch book details separately
        }
        return record.book.author;
    };

    // Format date for display
    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleDateString();
    };

    if (loading) {
        return <Loader />;
    }

    return (
        <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">My Borrowed Books</h2>
            {borrowRecords.length === 0 ? (
                <p className="text-center py-10 text-gray-500 dark:text-gray-400">You have no books currently borrowed.</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {borrowRecords.map((record) => (
                        <div key={record.id || record._id} className="bg-white dark:bg-gray-700 rounded-lg shadow p-4 space-y-3 flex flex-col justify-between">
                           <div>
                                <p className="font-bold text-gray-900 dark:text-white">{getBookTitle(record)}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-300">by {getBookAuthor(record)}</p>
                                <div className={`inline-block mt-2 px-2 py-1 rounded text-xs ${
                                    record.status === 'Overdue' 
                                        ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' 
                                        : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                }`}>
                                    {record.status}
                                </div>
                            </div>
                             <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1 mt-2">
                                <p><strong>Borrowed:</strong> {formatDate(record.borrowDate)}</p>
                                <p><strong>Due Date:</strong> {formatDate(record.dueDate)}</p>
                                {record.returnDate && (
                                    <p><strong>Returned:</strong> {formatDate(record.returnDate)}</p>
                                )}
                            </div>
                            <div className="flex justify-end pt-3 mt-2 border-t border-gray-200 dark:border-gray-600">
                                <button 
                                    onClick={() => handleReturnBook(record.id || record._id!)}
                                    disabled={returningId === (record.id || record._id) || record.status === 'Returned'}
                                    className="w-full sm:w-auto px-3 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors text-sm disabled:bg-gray-400"
                                >
                                    {returningId === (record.id || record._id) 
                                        ? 'Returning...' 
                                        : record.status === 'Returned' 
                                            ? 'Already Returned'
                                            : 'Mark as Returned'
                                    }
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default UserMyBooks;