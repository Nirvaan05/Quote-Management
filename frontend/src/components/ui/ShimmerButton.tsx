'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ShimmerButtonProps {
    children: React.ReactNode;
    className?: string;
    shimmerColor?: string;
    borderRadius?: string;
    background?: string;
    onClick?: () => void;
    disabled?: boolean;
    type?: 'button' | 'submit' | 'reset';
}

export function ShimmerButton({
    children,
    className,
    shimmerColor = '#ffffff',
    borderRadius = '8px',
    background = '#00A8E8',
    onClick,
    disabled,
    type = 'button',
}: ShimmerButtonProps) {
    return (
        <motion.button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={cn(
                'relative inline-flex items-center justify-center overflow-hidden px-6 py-3 font-medium text-white',
                'transition-all duration-300 hover:scale-105 active:scale-95',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                className
            )}
            style={{
                borderRadius,
                background,
            }}
            whileHover={{ boxShadow: '0 10px 40px rgba(0, 168, 232, 0.4)' }}
            whileTap={{ scale: 0.95 }}
        >
            <div
                className="absolute inset-0 overflow-hidden"
                style={{ borderRadius }}
            >
                <div
                    className="absolute inset-0 animate-shimmer"
                    style={{
                        background: `linear-gradient(90deg, transparent 0%, ${shimmerColor}40 50%, transparent 100%)`,
                        backgroundSize: '200% 100%',
                    }}
                />
            </div>
            <span className="relative z-10">{children}</span>
        </motion.button>
    );
}

