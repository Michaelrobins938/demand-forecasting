"use client";

import React from 'react';

export interface StatCardProps {
    label: string;
    value: string | number;
    trend?: string;
    trendType?: 'up' | 'down' | 'neutral';
    color?: string;
}

const colorMap: Record<string, { glow: string; border: string; neon: string }> = {
    '#f59e0b': { glow: 'bg-amber-500', border: 'border-l-amber-500/50', neon: 'neon-text-amber' },
    '#10b981': { glow: 'bg-emerald-500', border: 'border-l-emerald-500/50', neon: 'neon-text-emerald' },
    '#ef4444': { glow: 'bg-red-500', border: 'border-l-red-500/50', neon: 'neon-text-red' },
    '#a855f7': { glow: 'bg-purple-500', border: 'border-l-purple-500/50', neon: 'text-purple-400' },
    '#06b6d4': { glow: 'bg-cyan-500', border: 'border-l-cyan-500/50', neon: 'neon-text-cyan' },
};

export default function StatCard({ label, value, trend, trendType = 'neutral', color = '#f59e0b' }: StatCardProps) {
    const scheme = colorMap[color] || colorMap['#f59e0b'];

    return (
        <div className={`stat-card-premium group clip-tactical cursor-help border-l-4 ${scheme.border}`}>
            {/* Multi-Layer Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

            {/* Volumetric Glow Orb */}
            <div
                className={`glow-orb ${scheme.glow}`}
            />

            <div className="relative z-10">
                {/* Label with Accent Dot */}
                <div className="flex items-center gap-3 mb-4">
                    <div className={`w-2 h-2 rounded-full ${scheme.glow} animate-pulse shadow-lg`} style={{ boxShadow: `0 0 10px ${color}` }} />
                    <span className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.25em]">
                        {label}
                    </span>
                </div>

                {/* Value Display */}
                <div className="flex items-end justify-between gap-4">
                    <span className={`text-4xl font-black italic tracking-tighter text-white group-hover:${scheme.neon} transition-all duration-500`}>
                        {value}
                    </span>

                    {trend && (
                        <div className="flex flex-col items-end mb-1">
                            <span className={`text-[11px] font-black tracking-wider flex items-center gap-1.5 ${trendType === 'up' ? 'text-emerald-400' :
                                    trendType === 'down' ? 'text-red-400' :
                                        'text-zinc-500'
                                }`}>
                                <span className={`inline-block transition-transform duration-300 ${trendType === 'up' ? 'text-emerald-400 group-hover:-translate-y-0.5' :
                                        trendType === 'down' ? 'text-red-400 group-hover:translate-y-0.5' : ''
                                    }`}>
                                    {trendType === 'up' ? '▲' : trendType === 'down' ? '▼' : '●'}
                                </span>
                                {trend}
                            </span>
                            <span className="text-[8px] text-zinc-700 font-bold uppercase tracking-[0.15em] mt-0.5">vs BASELINE</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute bottom-0 right-0 w-1/3 h-full opacity-5 group-hover:opacity-10 transition-opacity duration-500">
                <div className="absolute inset-0 bg-gradient-to-l from-white to-transparent" />
            </div>

            {/* Micro Grid Pattern */}
            <div className="absolute bottom-6 right-6 w-12 h-12 opacity-10 group-hover:opacity-20 transition-opacity">
                <div className="grid grid-cols-3 gap-1 h-full">
                    {[...Array(9)].map((_, i) => (
                        <div key={i} className="bg-white/30 rounded-sm" />
                    ))}
                </div>
            </div>
        </div>
    );
}
