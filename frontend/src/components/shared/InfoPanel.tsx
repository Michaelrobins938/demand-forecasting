"use client";

import React, { useState } from 'react';
import { ChevronDown, BookOpen, Layers, Cpu, Zap, Target } from 'lucide-react';

interface InfoPanelProps {
    title: string;
    description: string;
    details?: string;
    useCase?: string;
    technical?: string;
}

export default function InfoPanel({ title, description, details, useCase, technical }: InfoPanelProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className="tactical-panel mt-8 overflow-hidden group/panel">
            {/* Gradient Border Accent */}
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-amber-500 via-red-500 to-purple-500 opacity-30 group-hover/panel:opacity-60 transition-opacity duration-500" />

            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full p-6 flex items-center justify-between group/btn text-left relative z-10"
            >
                <div className="flex items-center gap-6">
                    <div className="w-14 h-14 glass-surface flex items-center justify-center rounded-sm transition-all group-hover/btn:border-amber-500/30 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-transparent group-hover/btn:from-amber-500/20 transition-colors duration-300" />
                        <BookOpen size={22} className="text-amber-400 relative z-10" />
                    </div>
                    <div>
                        <h4 className="text-sm font-black uppercase tracking-[0.2em] text-white group-hover/btn:text-amber-400 transition-colors">
                            {title}
                        </h4>
                        <p className="text-[10px] text-zinc-500 font-bold mt-1 uppercase tracking-widest leading-none">
                            {description}
                        </p>
                    </div>
                </div>
                <div className={`p-3 glass-surface rounded-full transition-all duration-500 ${isExpanded ? 'rotate-180 text-amber-400 border-amber-500/30 shadow-[0_0_20px_-5px_rgba(245,158,11,0.5)]' : 'text-zinc-600'}`}>
                    <ChevronDown size={18} />
                </div>
            </button>

            {isExpanded && (
                <div className="px-6 pb-8 pt-4 border-t border-white/5 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Mission Intel */}
                        <div className="space-y-4 p-5 glass-surface rounded-sm border-l-2 border-l-cyan-500/30 group/card hover:border-l-cyan-500/60 transition-all">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-cyan-500/10 rounded-sm">
                                    <Layers size={14} className="text-cyan-400" />
                                </div>
                                <h5 className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Mission_Intel</h5>
                            </div>
                            <p className="text-[11px] leading-relaxed text-zinc-400 font-medium">
                                {details || "System parameters currently processing city-wide demand vectors based on ensemble LSTM/transformer inputs."}
                            </p>
                        </div>

                        {/* Strategic Utility */}
                        <div className="space-y-4 p-5 glass-surface rounded-sm border-l-2 border-l-amber-500/30 group/card hover:border-l-amber-500/60 transition-all">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-amber-500/10 rounded-sm">
                                    <Target size={14} className="text-amber-400" />
                                </div>
                                <h5 className="text-[10px] font-black uppercase tracking-widest text-amber-400">Strategic_Utility</h5>
                            </div>
                            <p className="text-[11px] leading-relaxed text-zinc-400 font-medium">
                                {useCase || "Deploy resources to high-density surge nodes to minimize latency and maximize throughput across the urban grid."}
                            </p>
                        </div>

                        {/* Kernel Method */}
                        <div className="space-y-4 p-5 glass-surface rounded-sm border-l-2 border-l-emerald-500/30 group/card hover:border-l-emerald-500/60 transition-all">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-emerald-500/10 rounded-sm">
                                    <Cpu size={14} className="text-emerald-400" />
                                </div>
                                <h5 className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Kernel_Method</h5>
                            </div>
                            <p className="text-[11px] leading-relaxed text-zinc-400 font-medium">
                                {technical || "XGBoost layer cross-referenced with Fourier transforms for seasonality decomposition. MAE < 4.2%."}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
