import React, { useEffect, useState } from 'react';
import { getMyBorrowRecords } from '../services/api'; // You'll need to create this
import { BorrowRecord } from '../types';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import { Link } from 'react-router-dom';

const UserDashboard: React.FC = () => {
    const { user } = useAuth();
    const [borrowRecords, setBorrowRecords] = useState<BorrowRecord[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUserBooks = async () => {
            if (!user) return;
            try {
                // Use the borrow records endpoint instead of filtering books
                const records = await getMyBorrowRecords();
                // Filter for active borrows (not returned)
                const activeBorrows = records.filter(record => record.status !== 'Returned');
                setBorrowRecords(activeBorrows);
            } catch (error) {
                console.error("Failed to fetch user's books:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchUserBooks();
    }, [user]);

    // Helper function to get book info from borrow record
    const getBookInfo = (record: BorrowRecord) => {
        if (typeof record.book === 'string') {
            return { title: 'Loading...', author: 'Loading...' };
        }
        return {
            title: record.book.title,
            author: record.book.author
        };
    };

    // Format date for display
    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleDateString();
    };

    if (loading) {
        return <Loader />;
    }

    const activeBorrows = borrowRecords.filter(record => record.status !== 'Returned');

    return (
        <div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-8">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Welcome, {user?.name}!</h1>
                <p className="mt-2 text-gray-600 dark:text-gray-300">Here's a summary of your library activity.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                     <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Your Borrowed Books ({activeBorrows.length})</h2>
                     {activeBorrows.length > 0 ? (
                         <div className="space-y-4">
                             {activeBorrows.map(record => {
                                 const bookInfo = getBookInfo(record);
                                 return (
                                     <div key={record.id || record._id} className="p-4 border rounded-md dark:border-gray-700 flex flex-col sm:flex-row justify-between sm:items-center">
                                         <div>
                                             <p className="font-semibold text-gray-900 dark:text-white">{bookInfo.title}</p>
                                             <p className="text-sm text-gray-500 dark:text-gray-400">by {bookInfo.author}</p>
                                             <span className={`inline-block mt-1 px-2 py-1 rounded text-xs ${
                                                 record.status === 'Overdue' 
                                                     ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' 
                                                     : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                             }`}>
                                                 {record.status}
                                             </span>
                                         </div>
                                         <div className="mt-2 sm:mt-0 text-sm text-gray-600 dark:text-gray-300">
                                             <p>Due Date: <span className="font-medium">{formatDate(record.dueDate)}</span></p>
                                             <p>Borrowed: <span className="font-medium">{formatDate(record.borrowDate)}</span></p>
                                         </div>
                                     </div>
                                 );
                             })}
                         </div>
                     ) : (
                         <p className="text-gray-500 dark:text-gray-400">You haven't borrowed any books yet.</p>
                     )}
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md flex flex-col justify-center items-center text-center">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Ready for a new adventure?</h2>
                    <p className="mt-2 text-gray-600 dark:text-gray-300">Explore our collection and find your next favorite book.</p>
                    <Link to="/books" className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                        Browse Books
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;