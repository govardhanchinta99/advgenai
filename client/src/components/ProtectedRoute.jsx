import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, role }) => {
    try {
        const token = localStorage.getItem('accessToken');
        const userJson = localStorage.getItem('user');

        if (!token || !userJson) {
            return <Navigate to="/login" replace />;
        }

        const user = JSON.parse(userJson);
        if (!user || !user.email) {
            throw new Error('Malformed user data');
        }

        if (role && user.role !== role) {
            return <Navigate to="/home" replace />;
        }

        return children;
    } catch (error) {
        console.error('Error reading auth from localStorage:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        return <Navigate to="/login" replace />;
    }
};

export default ProtectedRoute;
