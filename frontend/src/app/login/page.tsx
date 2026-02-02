'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { BlurFade } from '@/components/ui/BlurFade';

const BottomGradient = () => {
    return (
        <>
            <span className="absolute inset-x-0 -bottom-px block h-px w-full bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-0 transition duration-500 group-hover/btn:opacity-100" />
            <span className="absolute inset-x-10 -bottom-px mx-auto block h-px w-1/2 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-0 blur-sm transition duration-500 group-hover/btn:opacity-100" />
        </>
    );
};

const LabelInputContainer = ({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) => {
    return (
        <div className={cn("flex w-full flex-col space-y-2", className)}>
            {children}
        </div>
    );
};

function LoginContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { login } = useAuth();

    // Get role from URL params (default to none - let user choose)
    const roleParam = searchParams.get('role');
    const [selectedRole, setSelectedRole] = useState<'admin' | 'author' | null>(
        roleParam === 'admin' ? 'admin' : roleParam === 'author' ? 'author' : null
    );

    const [formData, setFormData] = useState({
        username: '',
        password: '',
        rememberMe: false,
    });
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            await login(formData.username, formData.password, formData.rememberMe);

            // Redirect based on role
            if (selectedRole === 'admin') {
                router.push('/admin');
            } else if (selectedRole === 'author') {
                router.push('/author');
            } else {
                router.push('/');
            }
        } catch (err: any) {
            setError(err.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    // Role selection screen
    if (!selectedRole) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-black px-4">
                <BlurFade delay={0.2} blur="10px">
                    <div className="w-full max-w-md space-y-8">
                        <div className="text-center">
                            <h1 className="text-4xl font-bold text-white mb-2">Welcome Back</h1>
                            <p className="text-gray-400">Select how you'd like to login</p>
                        </div>

                        <div className="space-y-4">
                            <button
                                onClick={() => setSelectedRole('admin')}
                                className="group/btn relative flex h-14 w-full items-center justify-center rounded-lg bg-gray-800 px-4 font-medium text-white border border-gray-700 hover:border-cyan-500 transition-all duration-300"
                            >
                                <span className="text-lg">Admin Panel</span>
                                <BottomGradient />
                            </button>

                            <button
                                onClick={() => setSelectedRole('author')}
                                className="group/btn relative flex h-14 w-full items-center justify-center rounded-lg bg-gray-800 px-4 font-medium text-white border border-gray-700 hover:border-cyan-500 transition-all duration-300"
                            >
                                <span className="text-lg">Author Login</span>
                                <BottomGradient />
                            </button>
                        </div>

                        <p className="text-center text-sm text-gray-500">
                            Don't have an account?{' '}
                            <a href="/register" className="text-cyan-400 hover:text-cyan-300 transition-colors">
                                Sign up
                            </a>
                        </p>
                    </div>
                </BlurFade>
            </div>
        );
    }

    // Login form
    return (
        <div className="flex min-h-screen items-center justify-center bg-black px-4">
            <BlurFade delay={0.2} blur="10px">
                <div className="w-full max-w-md">
                    <div className="rounded-2xl border border-gray-800 bg-gray-900/50 p-8 shadow-xl backdrop-blur-sm">
                        <div className="mb-8 text-center">
                            <h2 className="text-3xl font-bold text-white">
                                {selectedRole === 'admin' ? 'Admin Panel' : 'Author Login'}
                            </h2>
                            <p className="mt-2 text-gray-400">
                                {selectedRole === 'admin'
                                    ? 'Access admin dashboard and manage quotes'
                                    : 'Login to submit and manage your quotes'}
                            </p>
                            <span
                                className={
                                    selectedRole === 'admin'
                                        ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/50"
                                        : "bg-gray-700 text-gray-300 border border-gray-600"
                                        + " mt-3 inline-block rounded-full px-3 py-1 text-xs font-medium"
                                }
                            >
                                {selectedRole === 'admin' ? 'Administrator' : 'Author'}
                            </span>
                        </div>

                        {error && (
                            <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500/50 p-3 text-sm text-red-400">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <LabelInputContainer>
                                <Label htmlFor="username">Username</Label>
                                <Input
                                    id="username"
                                    name="username"
                                    type="text"
                                    placeholder="Enter your username"
                                    value={formData.username}
                                    onChange={handleInputChange}
                                    required
                                />
                            </LabelInputContainer>

                            <LabelInputContainer>
                                <Label htmlFor="password">Password</Label>
                                <Input
                                    id="password"
                                    name="password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    required
                                />
                            </LabelInputContainer>

                            <div className="flex items-center">
                                <input
                                    id="rememberMe"
                                    name="rememberMe"
                                    type="checkbox"
                                    checked={formData.rememberMe}
                                    onChange={handleInputChange}
                                    className="w-4 h-4 text-cyan-600 bg-gray-700 border-gray-600 rounded focus:ring-cyan-500"
                                />
                                <label htmlFor="rememberMe" className="ml-2 text-sm text-gray-300">
                                    Remember me
                                </label>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="group/btn relative block h-10 w-full rounded-lg bg-cyan-600 font-medium text-white hover:bg-cyan-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Logging in...' : 'Login'}
                                <BottomGradient />
                            </button>
                        </form>

                        <p className="mt-6 text-center text-sm text-gray-500">
                            Don't have an account?{' '}
                            <a href={`/register?role=${selectedRole}`} className="text-cyan-400 hover:text-cyan-300 transition-colors">
                                Sign up
                            </a>
                        </p>

                        <button
                            onClick={() => setSelectedRole(null)}
                            className="mt-4 w-full text-sm text-gray-500 hover:text-gray-400 transition-colors"
                        >
                            ← Change login type
                        </button>
                    </div>
                </div>
            </BlurFade>
        </div>
    );
}

export default function LoginPage() {
    return (
        <React.Suspense fallback={
            <div className="flex min-h-screen items-center justify-center bg-black">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
            </div>
        }>
            <LoginContent />
        </React.Suspense>
    );
}
