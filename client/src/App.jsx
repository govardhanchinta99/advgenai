import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';

import { ShopProvider } from './context/ShopContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import ShopMateChatbot from './components/ShopMateChatbot';

import Home from './pages/Home';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import AdminDashboard from './pages/AdminDashboard';
import SemanticSearch from './pages/SemanticSearch';
import Logout from './pages/Logout';
import Registerpage from './pages/Registerpage';
import LoginPage from './pages/LoginPage';
import ForgotPassword from './pages/ForgotPassword';
import BlogAdmin from './pages/BlogAdmin';
import BlogReview from './pages/BlogReview';
import NotFound from './pages/NotFound';

function AppLayout() {
    const location = useLocation();
    const hideChrome =
        location.pathname === '/login' ||
        location.pathname === '/register' ||
        location.pathname === '/forgot-password' ||
        location.pathname === '/logout';

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            {!hideChrome && <Navbar />}

            <main className="flex-1">
                <Routes>
                    {/* Public routes */}
                    <Route path="/" element={<Navigate to="/home" replace />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<Registerpage />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/logout" element={<Logout />} />

                    {/* Protected: any logged-in user (admin or user) */}
                    <Route
                        path="/home"
                        element={
                            <ProtectedRoute>
                                <Home />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/product/:id"
                        element={
                            <ProtectedRoute>
                                <ProductDetails />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/cart"
                        element={
                            <ProtectedRoute>
                                <Cart />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/semantic-search"
                        element={
                            <ProtectedRoute>
                                <SemanticSearch />
                            </ProtectedRoute>
                        }
                    />

                    {/* Protected: admin only */}
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute role="admin">
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/blogs"
                        element={
                            <ProtectedRoute role="admin">
                                <BlogAdmin />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/blogs/:id/review"
                        element={
                            <ProtectedRoute role="admin">
                                <BlogReview />
                            </ProtectedRoute>
                        }
                    />

                    {/* Catch-all 404 */}
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </main>

            {!hideChrome && <Footer />}
            {!hideChrome && <ShopMateChatbot />}
            <Toast />
        </div>
    );
}

function App() {
    return (
        <ShopProvider>
            <Router>
                <AppLayout />
            </Router>
        </ShopProvider>
    );
}

export default App;
