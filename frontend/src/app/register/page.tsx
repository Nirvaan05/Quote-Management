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

function RegisterContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { register } = useAuth();

    // Get role from URL params (default to none - let user choose)
    const roleParam = searchParams.get('role');
    const [selectedRole, setSelectedRole] = useState<'admin' | 'author' | null>(
        roleParam === 'admin' ? 'admin' : roleParam === 'author' ? 'author' : null
    );

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            await register(
                formData.username,
                formData.email,
                formData.password,
                selectedRole || 'author'
            );

            // Redirect based on role
            if (selectedRole === 'admin') {
                router.push('/admin');
            } else {
                router.push('/author');
            }
        } catch (err: any) {
            setError(err.message || 'Registration failed');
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
                            <h1 className="text-4xl font-bold text-white mb-2">Create Account</h1>
                            <p className="text-gray-400">Select your account type</p>
                        </div>

                        <div className="space-y-4">
                            <button
                                onClick={() => setSelectedRole('admin')}
                                className="group/btn relative flex h-14 w-full items-center justify-center rounded-lg bg-gray-800 px-4 font-medium text-white border border-gray-700 hover:border-cyan-500 transition-all duration-300"
                            >
                                <span className="text-lg">Admin Account</span>
                                <BottomGradient />
                            </button>

                            <button
                                onClick={() => setSelectedRole('author')}
                                className="group/btn relative flex h-14 w-full items-center justify-center rounded-lg bg-gray-800 px-4 font-medium text-white border border-gray-700 hover:border-cyan-500 transition-all duration-300"
                            >
                                <span className="text-lg">Author Account</span>
                                <BottomGradient />
                            </button>
                        </div>

                        <p className="text-center text-sm text-gray-500">
                            Already have an account?{' '}
                            <a href="/login" className="text-cyan-400 hover:text-cyan-300 transition-colors">
                                Login
                            </a>
                        </p>
                    </div>
                </BlurFade>
            </div>
        );
    }

    // Registration form
    return (
        <div className="flex min-h-screen items-center justify-center bg-black px-4">
            <BlurFade delay={0.2} blur="10px">
                <div className="w-full max-w-md">
                    <div className="rounded-2xl border border-gray-800 bg-gray-900/50 p-8 shadow-xl backdrop-blur-sm">
                        <div className="mb-8 text-center">
                            <h2 className="text-3xl font-bold text-white">
                                {selectedRole === 'admin' ? 'Create Admin Account' : 'Create Author Account'}
                            </h2>
                            <p className="mt-2 text-gray-400">
                                {selectedRole === 'admin'
                                    ? 'Get full access to manage and approve quotes'
                                    : 'Join as an author to submit your quotes'}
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
                                    placeholder="Choose a username"
                                    value={formData.username}
                                    onChange={handleInputChange}
                                    required
                                />
                            </LabelInputContainer>

                            <LabelInputContainer>
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="your@email.com"
                                    value={formData.email}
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

                            <LabelInputContainer>
                                <Label htmlFor="confirmPassword">Confirm Password</Label>
                                <Input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type="password"
                                    placeholder="••••••••"
                                    value={formData.confirmPassword}
                                    onChange={handleInputChange}
                                    required
                                />
                            </LabelInputContainer>

                            <button
                                type="submit"
                                disabled={loading}
                                className="group/btn relative block h-10 w-full rounded-lg bg-cyan-600 font-medium text-white hover:bg-cyan-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Creating account...' : 'Create account'}
                                <BottomGradient />
                            </button>
                        </form>

                        <p className="mt-6 text-center text-sm text-gray-500">
                            Already have an account?{' '}
                            <a href={`/login?role=${selectedRole}`} className="text-cyan-400 hover:text-cyan-300 transition-colors">
                                Login
                            </a>
                        </p>

                        <button
                            onClick={() => setSelectedRole(null)}
                            className="mt-4 w-full text-sm text-gray-500 hover:text-gray-400 transition-colors"
                        >
                            ← Change account type
                        </button>
                    </div>
                </div>
            </BlurFade>
        </div>
    );
}

export default function RegisterPage() {
    return (
        <React.Suspense fallback={
            <div className="flex min-h-screen items-center justify-center bg-black">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
            </div>
        }>
            <RegisterContent />
        </React.Suspense>
    );
}
