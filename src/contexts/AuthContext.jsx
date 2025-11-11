// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Проверяем, есть ли сохраненные данные аутентификации
        const saved = localStorage.getItem('auth');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setUser(parsed.user || null);
                setToken(parsed.token || null);
            } catch (error) {
                console.error('Error parsing saved auth:', error);
                localStorage.removeItem('auth');
            }
        }
        setIsLoading(false);
    }, []);

    const login = ({ user: nextUser, token: nextToken }) => {
        setUser(nextUser);
        setToken(nextToken);
        localStorage.setItem('auth', JSON.stringify({ user: nextUser, token: nextToken }));
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('auth');
    };

    const updateUser = (userData) => {
        const updatedUser = { ...user, ...userData };
        setUser(updatedUser);
        localStorage.setItem('auth', JSON.stringify({ user: updatedUser, token }));
    };

    const value = {
        user,
        token,
        isLoading,
        login,
        logout,
        updateUser,
        isAuthenticated: !!user
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
