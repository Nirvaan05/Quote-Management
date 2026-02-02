"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, MenuItem } from "./navbar-menu";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

export function Navbar({ className }: { className?: string }) {
    const [active, setActive] = useState<string | null>(null);
    const router = useRouter();
    const { user, logout } = useAuth();

    const handleAdminClick = (e: React.MouseEvent) => {
        e.preventDefault();
        if (user) {
            router.push('/admin');
        } else {
            router.push('/login?role=admin');
        }
    };

    const handleAuthorClick = (e: React.MouseEvent) => {
        e.preventDefault();
        if (user) {
            router.push('/author');
        } else {
            router.push('/login?role=author');
        }
    };

    const handleLogout = async () => {
        await logout();
        router.push('/');
    };

    return (
        <div className={cn("fixed top-4 inset-x-0 max-w-md mx-auto z-50", className)}>
            <Menu setActive={setActive}>
                <MenuItem setActive={setActive} active={active} item="Quotes">
                    <div className="flex flex-col space-y-4 text-sm">
                        <a href="/" className="text-gray-400 hover:text-white transition-colors">
                            View Approved
                        </a>
                    </div>
                </MenuItem>
                <MenuItem setActive={setActive} active={active} item="Dashboard">
                    <div className="flex flex-col space-y-4 text-sm">
                        <button
                            onClick={handleAdminClick}
                            className="text-gray-400 hover:text-white transition-colors text-left"
                        >
                            Admin Panel
                        </button>
                        <button
                            onClick={handleAuthorClick}
                            className="text-gray-400 hover:text-white transition-colors text-left"
                        >
                            Author Panel
                        </button>
                    </div>
                </MenuItem>
                <MenuItem setActive={setActive} active={active} item="Account">
                    <div className="flex flex-col space-y-4 text-sm">
                        {user ? (
                            <button
                                onClick={handleLogout}
                                className="text-gray-400 hover:text-white transition-colors text-left"
                            >
                                Logout ({user.username})
                            </button>
                        ) : (
                            <>
                                <a href="/login" className="text-gray-400 hover:text-white transition-colors">
                                    Login
                                </a>
                                <a href="/register" className="text-gray-400 hover:text-white transition-colors">
                                    Register
                                </a>
                            </>
                        )}
                    </div>
                </MenuItem>
            </Menu>
        </div>
    );
}
