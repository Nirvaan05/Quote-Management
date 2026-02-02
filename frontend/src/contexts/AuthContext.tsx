'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI, getToken, clearToken } from '@/lib/api';

interface User {
    id: number;
    username: string;
    email: string;
    role: string;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (username: string, password: string, rememberMe: boolean) => Promise<void>;
    register: (username: string, email: string, password: string, role: string) => Promise<void>;
    logout: () => Promise<void>;
    isAdmin: boolean;
    isAuthor: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const token = getToken();
            if (token) {
                const userData = await authAPI.getMe();
                setUser(userData);
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            clearToken();
        } finally {
            setLoading(false);
        }
    };

    const login = async (username: string, password: string, rememberMe: boolean) => {
        const result = await authAPI.login({ username, password, remember_me: rememberMe });
        // Fetch user data after successful login
        const userData = await authAPI.getMe();
        setUser(userData);
    };

    const register = async (username: string, email: string, password: string, role: string) => {
        const result = await authAPI.register({ username, email, password, role });
        // Set user data directly from the registration response
        // The token is already set by the API call
        setUser({
            id: 0, // Will be updated on next page load
            username,
            email,
            role,
        });
    };

    const logout = async () => {
        await authAPI.logout();
        setUser(null);
    };

    const value: AuthContextType = {
        user,
        loading,
        login,
        register,
        logout,
        isAdmin: user?.role === 'admin',
        isAuthor: user?.role === 'author',
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
