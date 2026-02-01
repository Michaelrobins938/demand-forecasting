"use client";

import React, { useState, useEffect } from 'react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
    ComposedChart, Line
} from 'recharts';
import {
    Zap, Clock, Layers, Filter, Activity, ShieldAlert,
    Globe, Cpu, Map, Download, RefreshCw, Radio, Info, Target, BarChart3, Settings, Play, Pause
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import StatCard from '../components/shared/StatCard';
import Tooltip from '../components/shared/Tooltip';
import InfoPanel from '../components/shared/InfoPanel';
import DiagnosticCard from '../components/shared/DiagnosticCard';

const NEIGHBORHOOD_DATA = [
    { name: 'Financial Dist', demand: 92, surge: 2.4, status: 'Critical' },
    { name: 'SoMa', demand: 78, surge: 1.8, status: 'Rising' },
    { name: 'Mission', demand: 45, surge: 1.1, status: 'Stable' },
    { name: 'Marina', demand: 62, surge: 1.4, status: 'Stable' },
    { name: 'Sunset', demand: 24, surge: 1.0, status: 'Nominal' },
];

const GRID_SIZE = 8;

export default function ForecastingDashboard() {
    const [selectedNode, setSelectedNode] = useState<any>(null);
    const [isSyncing, setIsSyncing] = useState(false);
    const [viewMode, setViewMode] = useState<'demand' | 'supply'>('demand');
    const [mounted, setMounted] = useState(false);
    const [isLiveMode, setIsLiveMode] = useState(true);

    const [gridData, setGridData] = useState<any[]>([]);
    const [forecastData, setForecastData] = useState<any[]>([]);
    const [optimizerMode, setOptimizerMode] = useState(false);
    const [activeDispatchLog, setActiveDispatchLog] = useState(0);

    useEffect(() => {
        setMounted(true);
        setGridData(Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => ({
            id: i,
            demand: Math.random() * 100,
            surge: Math.random() > 0.8 ? 1.5 + Math.random() : 1.0
        })));
        setForecastData(Array.from({ length: 24 }, (_, i) => ({
            time: `${i}:00`,
            demand: i > 7 && i < 11 || i > 16 && i < 20 ? 85 + Math.random() * 20 : 20 + Math.random() * 15,
            supply: i > 7 && i < 11 || i > 16 && i < 20 ? 70 + Math.random() * 10 : 30 + Math.random() * 10,
            surge: i > 7 && i < 11 || i > 16 && i < 20 ? 1.5 + Math.random() : 1.0
        })));
    }, []);

    const handleSync = () => {
        setIsSyncing(true);
        setTimeout(() => setIsSyncing(false), 2000);
    };

    const dispatchLogs = [
        {
            id: 1,
            time: '12:04:12',
            event: 'ALGO_REALLOCATION',
            details: 'Moving 14 units from SUNSET_ZONE to FINANCIAL_DIST.',
            icon: Cpu,
            impact: 'Reducing latency in core business hubs by 12%.'
        },
        {
            id: 2,
            time: '12:05:45',
            event: 'SURGE_THRESHOLD_HIT',
            details: 'SOMA_H3_L7 cell exceeded 2.4x multiplier.',
            icon: ShieldAlert,
            impact: 'Activating dynamic pricing to stabilize node entropy.'
        },
        {
            id: 3,
            time: '12:07:01',
            event: 'WEATHER_BIAS_SYNC',
            details: 'Ingesting heavy rain forecast for next 60 minutes.',
            icon: Globe,
            impact: 'Scaling all demand projections by +15.4%.'
        }
    ];

    const getSurgeColor = (surge: number) => {
        if (surge > 2.0) return 'grid-cell-surge shadow-neon-red';
        if (surge > 1.5) return 'grid-cell-rising shadow-neon-amber';
        if (surge > 1.2) return 'bg-zinc-800/80 border border-white/10 shadow-volumetric';
        return 'grid-cell-idle opacity-40';
    };

    if (!mounted) return <div className="min-h-screen bg-black" />;

    return (
        <div className="min-h-screen text-zinc-100 font-mono selection:bg-amber-500/30">
            <div className="scan-line" />

            {/* Command Header */}
            <header className="p-8 border-b border-white/5 bg-black/60 backdrop-blur-3xl sticky top-0 z-50">
                <div className="max-w-[1800px] mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="flex items-center gap-6">
                        <Tooltip content="System Status Indicator: Amber pulse indicates the Urban Strategy Engine is currently running in live mode, actively monitoring demand events across the city network.">
                            <div className="p-4 bg-amber-600 text-white shadow-[0_0_30px_rgba(245,158,11,0.3)] clip-tactical group cursor-help transition-all hover:scale-105">
                                <Radio size={28} className="animate-pulse" />
                            </div>
                        </Tooltip>
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <Tooltip content="Region Index: Unique identifier for the metropolitan service area. SF_BAY_01 covers the entire San Francisco Bay Area including Oakland and the Peninsula.">
                                    <div className="px-3 py-0.5 glass-surface border-amber-500/30 text-amber-500 text-[9px] font-black tracking-widest uppercase flex items-center gap-2 clip-tactical cursor-help">
                                        <Globe size={10} />
                                        REGION_INDEX::SF_BAY_01
                                    </div>
                                </Tooltip>
                                <div className="h-px w-8 bg-white/10" />
                                <Tooltip content="Engine Status: The predictive model that runs demand forecasts. 'ACTIVE' means it is processing real-time data streams from all urban zones.">
                                    <span className="text-[9px] text-zinc-600 font-bold uppercase tracking-[0.2em] italic cursor-help flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        STRATEGY_ENGINE_ACTIVE
                                    </span>
                                </Tooltip>
                            </div>
                            <h1 className="text-4xl font-black italic tracking-tighter uppercase leading-none">
                                URBAN <span className="neon-text-amber">FORECAST</span>
                            </h1>
                            <p className="text-[10px] text-zinc-600 mt-2 uppercase tracking-widest font-bold">Spatio-Temporal Demand Optimization System</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <Tooltip content="YIELD_STRATEGY_ADVISOR: Toggles high-efficiency strategy recommendations and highlights supply-balancing movements required to optimize the urban network.">
                            <button
                                onClick={() => setOptimizerMode(!optimizerMode)}
                                className={`flex items-center gap-3 px-6 py-4 glass-surface border text-[10px] font-black uppercase tracking-widest transition-all group ${optimizerMode ? 'border-amber-500 text-amber-400 bg-amber-500/10' : 'border-zinc-700 text-zinc-500'}`}
                            >
                                <Target size={14} className={optimizerMode ? 'animate-spin-slow' : ''} />
                                {optimizerMode ? 'STRATEGY_ADVISOR_ON' : 'STANDARD_VIEW'}
                            </button>
                        </Tooltip>
                        <Tooltip content="Toggle Live Mode: When enabled, the system continuously polls for new data every 30 seconds. Disable to freeze the current view for analysis.">
                            <button
                                onClick={() => setIsLiveMode(!isLiveMode)}
                                className={`flex items-center gap-3 px-6 py-4 glass-surface border text-[10px] font-black uppercase tracking-widest transition-all group ${isLiveMode ? 'border-emerald-500/50 text-emerald-500' : 'border-zinc-700 text-zinc-500'}`}
                            >
                                {isLiveMode ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
                                {isLiveMode ? 'LIVE_MODE' : 'PAUSED'}
                            </button>
                        </Tooltip>
                        <Tooltip content="Sync Ensemble Weights: Force the local prediction model to download the latest global training weights from the central server. Use after major model updates.">
                            <button
                                onClick={handleSync}
                                disabled={isSyncing}
                                className="flex items-center gap-3 px-8 py-4 glass-surface border border-white/5 text-[10px] font-black uppercase tracking-widest hover:border-amber-500/50 transition-all group overflow-hidden relative"
                            >
                                <RefreshCw size={14} className={`${isSyncing ? 'animate-spin' : 'group-hover:rotate-180'} transition-transform duration-700 text-amber-500`} />
                                {isSyncing ? 'SYNCING...' : 'Sync_Weights'}
                            </button>
                        </Tooltip>
                        <Tooltip content="Commit Strategy: Immediately apply the current optimal driver allocation recommendations to the network management system. This action aligns fleet distribution with the 4-hour demand projection.">
                            <button className="flex items-center gap-3 px-10 py-4 bg-red-600 text-white font-black italic tracking-tighter uppercase text-sm shadow-[0_0_40px_rgba(220,38,38,0.2)] hover:bg-red-500 transition-all clip-tactical group">
                                <Zap size={18} className="group-hover:scale-125 transition-transform" />
                                COMMIT_STRATEGY
                            </button>
                        </Tooltip>
                    </div>
                </div>
            </header>

            <main className="p-8">
                <div className="max-w-[1800px] mx-auto space-y-10">

                    {/* Primary Metrics with Full Explanations */}
                    <section>
                        <div className="flex items-center gap-4 mb-6">
                            <BarChart3 size={20} className="text-amber-500" />
                            <h2 className="text-xl font-black italic uppercase tracking-tight">Optimization Metrics</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <Tooltip content="Network Response Time: The average time (in minutes) between a service request and arrival across all 124 active city zones. Lower values indicate efficient platform performance.">
                                <StatCard label="Response Time" value="4.2m" trend="-12.4%" trendType="up" color="#f59e0b" />
                            </Tooltip>
                            <Tooltip content="Fulfillment Rate: The percentage of total service requests that are successfully matched to available capacity. 98.4% means only 1.6% of requests result in unfulfilled demand.">
                                <StatCard label="Fulfillment Rate" value="98.4%" trend="+2.1%" trendType="up" color="#10b981" />
                            </Tooltip>
                            <Tooltip content="Yield Density: The projected revenue per hour normalized across the entire service region. This metric tracks how effectively the current positioning strategy maximizes efficiency.">
                                <StatCard label="Yield Density" value="$842/h" trend="+8.4%" trendType="up" color="#ef4444" />
                            </Tooltip>
                            <Tooltip content="Yield Volatility: A measure of demand predictability across the urban network. 'Low' volatility means patterns are consistent with models, allowing for accurate proactive positioning.">
                                <StatCard label="Yield Volatility" value="Low" trend="STABLE" trendType="neutral" color="#a855f7" />
                            </Tooltip>
                        </div>
                        <InfoPanel
                            title="Optimization Intelligence Overview"
                            description="Real-Time Network Health Indicators"
                            details="These metrics represent the primary health signals of the urban service network. They are calculated every 60 seconds using the combined output of over 1,200 data sources including GPS telemetry, request logs, and external mobility APIs."
                            useCase="Monitor these metrics during peak periods. Deviations from historical baselines indicate a supply-demand imbalance that requires strategy commitment to normalize."
                            technical="Response Time is computed as the median of a rolling 5-minute window. Fulfillment is the ratio of (completed_trips / total_requests). Yield is aggregated from all completed transactions within the trailing 60 minutes."
                        />
                    </section>

                    <div className="grid grid-cols-12 gap-8">
                        {/* Spatial Intelligence */}
                        <div className="col-span-12 lg:col-span-5 space-y-8">
                            <section className="tactical-panel p-10 clip-tactical border-l-4 border-l-amber-600/30">
                                <div className="flex justify-between items-center mb-10">
                                    <div className="flex items-center gap-6">
                                        <Tooltip content="Spatial Grid Icon: Represents the H3 hexagonal indexing system used to divide the city into uniform geographic cells for demand analysis.">
                                            <div className="w-16 h-16 glass-surface flex items-center justify-center relative overflow-hidden group/icon cursor-help">
                                                <div className="absolute inset-0 bg-amber-600/10 group-hover:bg-amber-600/20 transition-colors" />
                                                <Map className="text-amber-500 relative z-10" size={32} />
                                            </div>
                                        </Tooltip>
                                        <div>
                                            <h3 className="text-2xl font-black italic uppercase tracking-tighter text-white">Spatial Grid</h3>
                                            <Tooltip content="H3 Resolution Level 7: Each cell in this grid represents approximately 5.16 km² of land area. This resolution provides a balance between granularity and computational efficiency.">
                                                <div className="flex items-center gap-3 mt-1 cursor-help">
                                                    <Layers size={12} className="text-zinc-600" />
                                                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.3em]">H3_RESOLUTION_L7</p>
                                                </div>
                                            </Tooltip>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <Tooltip content="Filter Button: Apply filters to the grid to show only cells matching specific criteria (e.g., surge > 1.5x, demand > 80%).">
                                            <button className="p-3 glass-surface border-white/5 text-zinc-400 hover:text-amber-500 hover:border-amber-500/30 transition-all"><Filter size={18} /></button>
                                        </Tooltip>
                                        <Tooltip content="Layers Button: Toggle between different data overlays including traffic density, historical demand, and driver availability.">
                                            <button className="p-3 glass-surface border-white/5 text-zinc-400 hover:text-amber-500 hover:border-amber-500/30 transition-all"><Layers size={18} /></button>
                                        </Tooltip>
                                        <Tooltip content="Settings Button: Configure grid display options such as color scale, cell opacity, and label visibility.">
                                            <button className="p-3 glass-surface border-white/5 text-zinc-400 hover:text-amber-500 hover:border-amber-500/30 transition-all"><Settings size={18} /></button>
                                        </Tooltip>
                                    </div>
                                </div>

                                <div className="grid grid-cols-8 gap-2 aspect-square p-6 glass-surface border-white/5 bg-black/20 clip-modern">
                                    {gridData.map((hex) => (
                                        <Tooltip key={hex.id} content={`Node ID: ${hex.id} | Demand Intensity: ${hex.demand.toFixed(1)}% | Surge Multiplier: ${hex.surge.toFixed(2)}x | Click to select this cell for detailed analysis.`}>
                                            <div
                                                onClick={() => setSelectedNode(hex)}
                                                className={`cursor-pointer transition-all duration-300 hover:scale-110 hover:z-50 ${getSurgeColor(hex.surge)} ${selectedNode?.id === hex.id ? 'ring-2 ring-amber-500 scale-110 z-50' : 'opacity-80'
                                                    }`}
                                            ></div>
                                        </Tooltip>
                                    ))}
                                </div>

                                {selectedNode && (
                                    <div className="mt-8 p-6 glass-surface border-l-4 border-l-amber-500 animate-in fade-in slide-in-from-bottom-4 duration-300">
                                        <div className="flex items-center gap-3 mb-4">
                                            <Target size={16} className="text-amber-500" />
                                            <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">SELECTED_NODE_INTEL</span>
                                        </div>
                                        <div className="grid grid-cols-3 gap-6">
                                            <div>
                                                <div className="text-[9px] font-black uppercase text-zinc-600 tracking-widest mb-1">Node ID</div>
                                                <div className="text-xl font-black text-white">{selectedNode.id}</div>
                                            </div>
                                            <div>
                                                <div className="text-[9px] font-black uppercase text-zinc-600 tracking-widest mb-1">Demand</div>
                                                <div className="text-xl font-black text-white">{selectedNode.demand.toFixed(1)}%</div>
                                            </div>
                                            <div>
                                                <div className="text-[9px] font-black uppercase text-zinc-600 tracking-widest mb-1">Surge</div>
                                                <div className={`text-xl font-black ${selectedNode.surge > 1.5 ? 'text-red-500' : 'text-white'}`}>{selectedNode.surge.toFixed(2)}x</div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="mt-10 grid grid-cols-3 gap-4">
                                    {[
                                        { label: 'Idle', color: 'bg-zinc-900', val: 'Low', desc: 'Surge < 1.2x' },
                                        { label: 'Rising', color: 'bg-amber-900/50', val: 'Med', desc: '1.2x - 2.0x' },
                                        { label: 'Surge', color: 'bg-red-600', val: 'High', desc: 'Surge > 2.0x' }
                                    ].map((leg) => (
                                        <Tooltip key={leg.label} content={`${leg.label} State: Cells in this state have a surge multiplier of ${leg.desc}. ${leg.label === 'Surge' ? 'Requires immediate driver reallocation.' : ''}`}>
                                            <div className="glass-surface p-4 text-center border-white/5 cursor-help hover:border-amber-500/20 transition-all">
                                                <div className={`w-3 h-3 ${leg.color} mx-auto mb-3 rounded-full ${leg.label === 'Surge' ? 'shadow-[0_0_10px_red] animate-pulse' : ''}`} />
                                                <div className="text-[9px] font-black uppercase text-zinc-500 tracking-widest mb-1">{leg.label}</div>
                                                <div className="text-xs font-black text-white">{leg.val}</div>
                                            </div>
                                        </Tooltip>
                                    ))}
                                </div>

                                <InfoPanel
                                    title="Spatial Network Intelligence"
                                    description="Geographic Demand Decomposition"
                                    details="The grid uses the H3 hexagonal indexing system to divide the city into 64 uniform zones. Each cell represents a distinct geographic area with its own demand characteristics, allowing for hyper-local efficiency optimization."
                                    useCase="Identify high-demand zones (red cells) and compare them to low-activity areas (dark cells). Use the 'Commit Strategy' action to shift capacity from idle zones into high-demand areas to optimize wait times."
                                    technical="Cell color is determined by the surge multiplier: < 1.2x (dark), 1.2-2.0x (amber), > 2.0x (red). Demand intensity is the percentile rank of request volume within the trailing 15-minute window."
                                />
                            </section>

                            <section className="tactical-panel p-10 clip-tactical border-l-4 border-l-red-600/30 grad-red group">
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex items-center gap-4">
                                        <Tooltip content="Shield Alert: This section highlights geographic zones currently experiencing critical surge levels that require immediate operational attention.">
                                            <ShieldAlert size={24} className="text-red-500 cursor-help group-hover:animate-bounce" />
                                        </Tooltip>
                                        <h3 className="text-xl font-black italic uppercase tracking-tight text-white">Critical Nodes</h3>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_red]" />
                                        <span className="text-[9px] font-black text-red-500 uppercase tracking-widest">IMMEDIATE_ACTION</span>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    {NEIGHBORHOOD_DATA.filter(n => n.surge > 1.5).map((n, i) => (
                                        <Tooltip key={i} content={`${n.name}: Currently experiencing a ${n.surge}x surge multiplier with ${n.demand}% demand intensity. Status: ${n.status}. Consider reallocating 15-20% of drivers from adjacent low-demand zones.`}>
                                            <div className="glass-surface p-6 flex justify-between items-center group/item hover:border-red-600/50 transition-all border-l-2 border-l-red-600 cursor-help relative overflow-hidden">
                                                <div className="relative z-10">
                                                    <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-1">{n.name}</div>
                                                    <div className="text-lg font-black italic text-white uppercase tracking-tight">SURGE_ALERT</div>
                                                    {optimizerMode && (
                                                        <div className="text-[8px] text-red-400 font-bold mt-2 flex items-center gap-2">
                                                            <Target size={10} /> RECO: MOVE +12 UNITS FROM SUNSET
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="text-right relative z-10">
                                                    <div className="text-2xl font-black text-red-500 italic neon-text-red">{n.surge}x</div>
                                                    <div className="text-[9px] font-bold text-zinc-700 uppercase">Multiplier</div>
                                                </div>
                                                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover/item:opacity-20 transition-opacity">
                                                    <Zap size={40} className="text-red-500" />
                                                </div>
                                            </div>
                                        </Tooltip>
                                    ))}
                                </div>
                                <div className="mt-8">
                                    <InfoPanel
                                        title="Critical Zone Alerts"
                                        description="High-Priority Demand Areas"
                                        details="This panel surfaces any neighborhood where request volume significantly exceeds available capacity. These are areas where demand is outpacing supply, leading to longer wait times and potential service gaps."
                                        useCase="Use these alerts as an indicator for 'Commit Strategy' actions. Addressing these imbalances within 5-10 minutes ensures network stability and optimal service availability."
                                        technical="Threshold is dynamically set based on the city's current Median Volatility Index (MVI). Filtered for p > 0.05 confidence on demand stability."
                                    />
                                </div>
                            </section>

                            {/* Dispatch Event Stream */}
                            <section className="tactical-panel p-8 clip-tactical border-l-4 border-l-cyan-600/30 grad-cyan">
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex items-center gap-4">
                                        <div className="p-2 bg-cyan-500/20 rounded-lg">
                                            <Activity size={20} className="text-cyan-400" />
                                        </div>
                                        <h3 className="text-lg font-black italic uppercase tracking-tight text-white">Strategy_Event_Stream</h3>
                                    </div>
                                    <span className="text-[9px] font-black text-cyan-400 px-3 py-1 bg-cyan-500/5 rounded border border-cyan-500/20 tracking-widest uppercase">ANALYSIS_LOG</span>
                                </div>
                                <div className="space-y-4">
                                    {dispatchLogs.map((log, i) => (
                                        <motion.div
                                            key={log.id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            onMouseEnter={() => setActiveDispatchLog(i)}
                                            className={`p-4 rounded-xl border border-white/5 cursor-pointer transition-all ${activeDispatchLog === i ? 'bg-cyan-500/10 border-cyan-500/30 scale-[1.02]' : 'bg-black/40 border-white/5 opacity-60'}`}
                                        >
                                            <div className="flex justify-between items-center mb-1">
                                                <div className="flex items-center gap-2">
                                                    <log.icon size={12} className="text-cyan-400" />
                                                    <span className="text-[10px] font-black text-white uppercase tracking-tighter">{log.event}</span>
                                                </div>
                                                <span className="text-[8px] font-bold text-zinc-600">[{log.time}]</span>
                                            </div>
                                            <p className="text-[10px] text-zinc-400 font-bold mb-2 leading-tight">{log.details}</p>
                                            {activeDispatchLog === i && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    className="border-t border-cyan-500/20 pt-2"
                                                >
                                                    <span className="text-[8px] font-black text-cyan-500 uppercase flex items-center gap-2">
                                                        <Target size={8} /> IMPACT: {log.impact}
                                                    </span>
                                                </motion.div>
                                            )}
                                        </motion.div>
                                    ))}
                                </div>
                            </section>
                        </div>

                        {/* Forecast Center */}
                        <div className="col-span-12 lg:col-span-7 space-y-8">
                            <section className="tactical-panel p-12 clip-tactical border-l-4 border-l-amber-600/30">
                                <div className="flex justify-between items-start mb-12">
                                    <div className="space-y-3">
                                        <h2 className="text-4xl font-black italic tracking-tighter uppercase text-white leading-none">Prediction <br /> <span className="neon-text-amber">Telemetry</span></h2>
                                        <Tooltip content="Model Ensemble: The prediction system uses a stacked ensemble of Facebook Prophet (for seasonality) and LSTM neural networks (for short-term patterns). This dual-model approach provides both stability and sensitivity to local events.">
                                            <div className="flex items-center gap-3 cursor-help">
                                                <Cpu size={14} className="text-zinc-600" />
                                                <p className="text-xs text-zinc-500 font-bold uppercase tracking-tight">Ensemble: Prophet + LSTM v4.1</p>
                                            </div>
                                        </Tooltip>
                                    </div>
                                    <div className="flex bg-black/40 p-1.5 border border-white/5 backdrop-blur-xl">
                                        <Tooltip content="Demand View: Display the predicted ride request volume across the 24-hour forecast window. Higher values indicate expected periods of increased rider activity.">
                                            <button
                                                onClick={() => setViewMode('demand')}
                                                className={`px-10 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'demand' ? 'bg-amber-600 text-white shadow-xl' : 'text-zinc-600 hover:text-white'
                                                    }`}
                                            >
                                                Demand
                                            </button>
                                        </Tooltip>
                                        <Tooltip content="Supply View: Display the projected driver availability across the 24-hour window. Use this to identify periods where supply may not meet demand (supply-demand gaps).">
                                            <button
                                                onClick={() => setViewMode('supply')}
                                                className={`px-10 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'supply' ? 'bg-amber-600 text-white shadow-xl' : 'text-zinc-600 hover:text-white'
                                                    }`}
                                            >
                                                Supply
                                            </button>
                                        </Tooltip>
                                    </div>
                                </div>

                                <div className="h-[400px] relative">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <ComposedChart data={forecastData}>
                                            <defs>
                                                <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.5} />
                                                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                                                </linearGradient>
                                                <linearGradient id="colorSupply" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#ffffff" stopOpacity={0.1} />
                                                    <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="5 5" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                            <XAxis
                                                dataKey="time"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fill: '#71717a', fontSize: 10, fontWeight: 900, fontFamily: 'monospace' }}
                                            />
                                            <YAxis hide domain={[0, 150]} />
                                            <RechartsTooltip
                                                cursor={{ stroke: 'rgba(245, 158, 11, 0.4)', strokeWidth: 2 }}
                                                contentStyle={{ backgroundColor: '#09090b', borderColor: '#444', border: '1px solid rgba(255,255,255,0.1)' }}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="demand"
                                                stroke="#f59e0b"
                                                strokeWidth={4}
                                                fillOpacity={1}
                                                fill="url(#colorDemand)"
                                                animationDuration={2000}
                                                name="Demand"
                                            />
                                            <Area
                                                type="stepAfter"
                                                dataKey="supply"
                                                stroke="#52525b"
                                                strokeWidth={2}
                                                fillOpacity={1}
                                                fill="url(#colorSupply)"
                                                animationDuration={1500}
                                                strokeDasharray="8 8"
                                                name="Supply"
                                            />
                                            <Line
                                                type="monotone"
                                                dataKey="surge"
                                                stroke="#ef4444"
                                                strokeWidth={2}
                                                dot={false}
                                                name="Surge Index"
                                            />
                                        </ComposedChart>
                                    </ResponsiveContainer>
                                </div>

                                <div className="mt-10 pt-8 border-t border-white/5 grid grid-cols-2 gap-10">
                                    <Tooltip content="Peak Insight: The model has identified 17:30 as the highest-demand timeslot for today, projected to be 42% above the daily baseline. Pre-position drivers in high-demand zones 30-45 minutes before this peak.">
                                        <div className="flex items-center gap-6 cursor-help">
                                            <div className="p-5 glass-surface text-amber-500 rounded-sm">
                                                <Clock size={28} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-1">Target Peak</p>
                                                <p className="text-3xl font-black italic text-white uppercase tracking-tighter">17:30 <span className="text-amber-500 text-xl">+42%</span></p>
                                            </div>
                                        </div>
                                    </Tooltip>
                                    <Tooltip content="Model Confidence: The P90 confidence interval indicates that the model is 92.4% certain the actual demand will fall within +/- 4.2% of the predicted values. Higher confidence allows for more aggressive driver positioning.">
                                        <div className="flex items-center gap-6 cursor-help">
                                            <div className="p-5 glass-surface text-emerald-500 rounded-sm">
                                                <Activity size={28} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-1">Confidence</p>
                                                <p className="text-3xl font-black italic text-white uppercase tracking-tighter">92.4% <span className="text-emerald-500 text-xl">P90</span></p>
                                            </div>
                                        </div>
                                    </Tooltip>
                                </div>

                                <InfoPanel
                                    title="Prediction Telemetry Engine"
                                    description="24-Hour Demand Forecasting"
                                    details="The chart displays three key signals: (1) Demand Curve (amber line) - projected ride request volume; (2) Supply Baseline (dashed line) - expected driver availability; (3) Surge Index (red line) - the dynamic pricing multiplier that activates when demand exceeds supply."
                                    useCase="Look for 'gaps' where the amber demand line rises significantly above the dashed supply line. These gaps are periods where surge pricing will activate. Pre-position drivers 30-45 minutes before these gaps to capture the surge window."
                                    technical="Prophet handles day-of-week and holiday effects. LSTM captures short-term patterns (weather, events, traffic). The ensemble output is calibrated using a 30-day rolling window with MAE < 4.2%."
                                />
                            </section>

                            <section className="tactical-panel p-10 clip-tactical border-l-4 border-l-emerald-600/30">
                                <div className="flex items-center gap-4 mb-8">
                                    <Tooltip content="System Diagnostics: Real-time health metrics for the underlying prediction engine. These values indicate whether the model is performing within acceptable tolerances.">
                                        <Cpu size={20} className="text-emerald-500 cursor-help" />
                                    </Tooltip>
                                    <h3 className="text-xl font-black italic uppercase tracking-tight">System Diagnostics</h3>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                    <Tooltip content="Kernel MAE (Mean Absolute Error): The average prediction error magnitude. A value of 0.042 means the model is typically off by about 4.2% from actual demand. Lower is better.">
                                        <DiagnosticCard label="Kernel MAE" value="0.042" />
                                    </Tooltip>
                                    <Tooltip content="Training Drift: Measures how much the incoming data distribution differs from the training data. A value of 0.002 indicates the model is still well-calibrated. Values > 0.05 suggest retraining is needed.">
                                        <DiagnosticCard label="Training Drift" value="0.002" />
                                    </Tooltip>
                                    <Tooltip content="Node Latency: The time (in milliseconds) for the prediction service to respond to a single request. 12ms indicates fast, production-ready performance.">
                                        <DiagnosticCard label="Node Latency" value="12" unit="ms" />
                                    </Tooltip>
                                    <Tooltip content="Epoch: The current training generation of the model. Higher epochs indicate more training iterations and typically better performance.">
                                        <DiagnosticCard label="Model Epoch" value="1284" />
                                    </Tooltip>
                                </div>
                                <InfoPanel
                                    title="Diagnostic Intelligence"
                                    description="Model Health Monitoring"
                                    details="These metrics are sampled every 30 seconds directly from the prediction kernel. They provide early warning signals if the model begins to degrade or if the underlying data distribution shifts unexpectedly."
                                    useCase="If 'Training Drift' exceeds 0.05 or 'Kernel MAE' rises above 0.10, trigger a manual model refresh using the 'Sync Weights' button in the header. This will pull the latest calibrated weights from the central training server."
                                />
                            </section>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="p-8 border-t border-white/5 bg-black/80 backdrop-blur-xl">
                <div className="max-w-[1800px] mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex items-center gap-12">
                        <Tooltip content="Console Version: The current software release of the Urban Forecast system.">
                            <div className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.5em] cursor-help">FORECAST_CONSOLE_V4.1</div>
                        </Tooltip>
                        <Tooltip content="Engine Epoch: The current training iteration of the deployed prediction model.">
                            <div className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.5em] cursor-help">ENGINE_EPOCH::1284.2</div>
                        </Tooltip>
                    </div>
                    <div className="flex gap-12">
                        <Tooltip content="Telemetry Dump: Download the last 24 hours of prediction data as a Parquet file for offline analysis or auditing.">
                            <button className="text-[10px] font-black text-zinc-600 hover:text-white transition-colors uppercase tracking-widest flex items-center gap-3">
                                <Download size={14} />
                                Telemetry_Dump
                            </button>
                        </Tooltip>
                        <div className="text-[10px] font-black text-zinc-800 uppercase tracking-[1em]">URBAN_INTEL_SYSTEMS</div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
