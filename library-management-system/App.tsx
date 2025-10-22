import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { UserRole } from './types';

// Layouts
import AdminLayout from './components/AdminLayout';
import UserLayout from './components/UserLayout';

// Public Pages
import Login from './pages/Login';
import Register from './pages/Register';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import AdminBooks from './pages/AdminBooks';
import AdminAddBook from './pages/AdminAddBook';
import AdminEditBook from './pages/AdminEditBook';
import AdminBorrowedBooks from './pages/AdminBorrowedBooks';

// User Pages
import UserDashboard from './pages/UserDashboard';
import UserBooks from './pages/UserBooks';
import UserMyBooks from './pages/UserMyBooks';

const ProtectedRoute: React.FC<{ children: React.ReactElement, allowedRoles?: UserRole[] }> = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return user.role === UserRole.Admin 
        ? <Navigate to="/admin/dashboard" replace />
        : <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

const AppRoutes: React.FC = () => {
    const { user, loading } = useAuth();

    if (loading) {
      return (
        <div className="flex h-screen items-center justify-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
        </div>
      );
    }

    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route path="/" element={
              <ProtectedRoute>
                {user?.role === UserRole.Admin ? <Navigate to="/admin/dashboard" /> : <Navigate to="/dashboard" />}
              </ProtectedRoute>
            } />
            
            {/* Admin Routes */}
            <Route 
                path="/admin" 
                element={
                    <ProtectedRoute allowedRoles={[UserRole.Admin]}>
                        <AdminLayout />
                    </ProtectedRoute>
                }
            >
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="books" element={<AdminBooks />} />
                <Route path="books/add" element={<AdminAddBook />} />
                <Route path="books/edit/:id" element={<AdminEditBook />} />
                <Route path="borrowed-books" element={<AdminBorrowedBooks />} />
            </Route>

            {/* User Routes */}
             <Route 
                path="/" 
                element={
                    <ProtectedRoute allowedRoles={[UserRole.User]}>
                        <UserLayout />
                    </ProtectedRoute>
                }
            >
                <Route path="dashboard" element={<UserDashboard />} />
                <Route path="books" element={<UserBooks />} />
                <Route path="my-books" element={<UserMyBooks />} />
            </Route>
            
            <Route path="*" element={<Navigate to={user ? "/" : "/login"} />} />
        </Routes>
    );
};


const App: React.FC = () => {
  return (
    <AuthProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AuthProvider>
  );
};

export default App;
