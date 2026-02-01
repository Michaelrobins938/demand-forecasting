"use client";

import React from 'react';

interface DiagnosticCardProps {
    label: string;
    value: string | number;
    unit?: string;
}

export default function DiagnosticCard({ label, value, unit }: DiagnosticCardProps) {
    const getColorScheme = (lbl: string) => {
        const lower = lbl.toLowerCase();
        if (lower.includes('error') || lower.includes('divergence') || lower.includes('mae'))
            return { text: 'text-red-400', glow: 'shadow-[0_0_20px_-5px_rgba(239,68,68,0.4)]', border: 'border-red-500/20' };
        if (lower.includes('drift') || lower.includes('latency'))
            return { text: 'text-cyan-400', glow: 'shadow-[0_0_20px_-5px_rgba(6,182,212,0.4)]', border: 'border-cyan-500/20' };
        if (lower.includes('accept') || lower.includes('confidence') || lower.includes('epoch'))
            return { text: 'text-emerald-400', glow: 'shadow-[0_0_20px_-5px_rgba(16,185,129,0.4)]', border: 'border-emerald-500/20' };
        return { text: 'text-white', glow: '', border: 'border-white/10' };
    };

    const colors = getColorScheme(label);

    return (
        <div className={`diagnostic-card p-6 clip-tactical group hover:scale-[1.02] cursor-help relative overflow-hidden transition-all duration-300 ${colors.border} ${colors.glow}`}>
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            {/* Glow Orb */}
            <div className={`absolute -top-8 -right-8 w-24 h-24 blur-[50px] opacity-0 group-hover:opacity-30 transition-all duration-500 ${label.toLowerCase().includes('mae') ? 'bg-red-500' :
                    label.toLowerCase().includes('drift') || label.toLowerCase().includes('latency') ? 'bg-cyan-500' :
                        'bg-emerald-500'
                }`} />

            <div className="relative z-10 text-center">
                <div className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.3em] mb-3 group-hover:text-zinc-400 transition-colors">
                    {label}
                </div>
                <div className={`text-2xl font-black italic tracking-tighter ${colors.text} transition-all duration-300`}>
                    {value}
                    {unit && <span className="text-[10px] ml-1.5 opacity-50 not-italic uppercase font-bold tracking-widest">{unit}</span>}
                </div>
            </div>

            {/* Bottom Accent Line */}
            <div className={`absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-current to-transparent opacity-0 group-hover:opacity-30 transition-opacity duration-500 ${colors.text}`} />
        </div>
    );
}
