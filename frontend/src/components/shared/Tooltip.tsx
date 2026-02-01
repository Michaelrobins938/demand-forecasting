"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TooltipProps {
    children: React.ReactNode;
    content: React.ReactNode;
    position?: 'top' | 'bottom' | 'left' | 'right';
    width?: string;
}

const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-4',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-4',
    left: 'right-full top-1/2 -translate-y-1/2 mr-4',
    right: 'left-full top-1/2 -translate-y-1/2 ml-4',
};

export default function Tooltip({ children, content, position = 'top', width = 'w-80' }: TooltipProps) {
    const [isVisible, setIsVisible] = useState(false);

    return (
        <div
            className="relative inline-block w-full"
            onMouseEnter={() => setIsVisible(true)}
            onMouseLeave={() => setIsVisible(false)}
        >
            {children}
            <AnimatePresence>
                {isVisible && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: position === 'top' ? 8 : -8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: position === 'top' ? 8 : -8 }}
                        transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                        className={`absolute z-[100] pointer-events-none ${positionClasses[position]} ${width}`}
                    >
                        <div className="relative overflow-hidden">
                            {/* Gradient Border Effect */}
                            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/30 via-red-500/20 to-purple-500/30 rounded-sm p-[1px]">
                                <div className="w-full h-full bg-[#0a0a0c] rounded-sm" />
                            </div>

                            {/* Content */}
                            <div className="relative p-5 bg-gradient-to-br from-[#121214]/95 via-[#0a0a0c]/98 to-[#050506] backdrop-blur-2xl rounded-sm shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)]">
                                {/* Glow Orb */}
                                <div className="absolute -top-10 -right-10 w-20 h-20 bg-amber-500/20 blur-[40px]" />

                                {/* Header */}
                                <div className="text-[9px] font-black uppercase tracking-[0.25em] text-amber-400 mb-3 flex items-center gap-2 relative z-10">
                                    <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                                    Intelligence_Vector
                                </div>

                                {/* Body */}
                                <div className="text-[11px] leading-relaxed text-zinc-300 font-medium relative z-10">
                                    {content}
                                </div>

                                {/* Decorative Corner */}
                                <div className="absolute bottom-0 right-0 w-8 h-8 border-r border-b border-amber-500/20" />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
