'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface MagicCardProps {
    children: React.ReactNode;
    className?: string;
    gradientColor?: string;
}

export function MagicCard({ children, className, gradientColor = '#262626' }: MagicCardProps) {
    const [mousePosition, setMousePosition] = React.useState({ x: 0, y: 0 });
    const [isHovered, setIsHovered] = React.useState(false);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setMousePosition({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        });
    };

    return (
        <motion.div
            className={cn(
                'relative overflow-hidden rounded-xl border border-gray-700 bg-gray-900 p-6',
                'transition-all duration-300',
                className
            )}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            whileHover={{ scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 300 }}
        >
            {isHovered && (
                <div
                    className="pointer-events-none absolute inset-0 opacity-50 transition-opacity duration-300"
                    style={{
                        background: `radial-gradient(250px circle at ${mousePosition.x}px ${mousePosition.y}px, ${gradientColor}, transparent)`,
                    }}
                />
            )}
            <div className="relative z-10">{children}</div>
        </motion.div>
    );
}
