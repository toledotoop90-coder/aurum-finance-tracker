import React, { useState, useMemo, useEffect } from 'react';
import { AreaChart, Area, Line, ComposedChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { useStore } from '../../lib/store';
import { SlidersHorizontal, RefreshCcw, Eye, EyeOff } from 'lucide-react';

const AssetGrowthForecaster = ({ privacy }) => {
    const { personalAssets } = useStore(); // Read-only access to store assets
    const [years, setYears] = useState(10);
    const [selectedAssetId, setSelectedAssetId] = useState('all'); // 'all' or specific ID

    // Local simulation state: Key = asset.id, Value = simulated expected return
    const [simulatedRates, setSimulatedRates] = useState({});
    const [showSimulation, setShowSimulation] = useState(true);

    // Filter only assets
    const assets = useMemo(() => personalAssets.filter(a => a.type === 'asset'), [personalAssets]);

    // Sort assets by value descending
    const sortedAssets = useMemo(() => [...assets].sort((a, b) => b.value - a.value), [assets]);

    // Initialize/Sync simulated rates when assets load
    useEffect(() => {
        const rates = {};
        assets.forEach(a => {
            // If we already have a rate for this asset, keep it. Otherwise default to asset's stored expectedReturn
            rates[a.id] = simulatedRates[a.id] !== undefined ? simulatedRates[a.id] : (a.expectedReturn || 0);
        });
        setSimulatedRates(prev => ({ ...rates, ...prev }));
    }, [assets.length]); // Only reset if asset count changes (new asset added)

    // Handle local simulation slider change
    const handleRateChange = (id, newRate) => {
        setSimulatedRates(prev => ({ ...prev, [id]: newRate }));
    };

    // Reset simulation to baseline
    const resetSimulation = () => {
        const rates = {};
        assets.forEach(a => rates[a.id] = a.expectedReturn || 0);
        setSimulatedRates(rates);
    };

    const currentYear = new Date().getFullYear();

    const chartData = useMemo(() => {
        if (assets.length === 0) return [];

        // 1. Determine Timeline Start
        const acquisitionYears = assets.map(a => new Date(a.acquisitionDate).getFullYear()).filter(y => !isNaN(y));
        const minYear = acquisitionYears.length > 0 ? Math.min(...acquisitionYears) : currentYear - 5;

        const startYear = minYear;
        const endYear = currentYear + years;

        const data = [];

        for (let year = startYear; year <= endYear; year++) {
            const dataPoint = { year };
            let baselineTotal = 0;
            let simulatedTotal = 0;

            assets.forEach(asset => {
                const acqYear = new Date(asset.acquisitionDate).getFullYear();
                const yearDiff = year - acqYear;

                // --- Baseline Value Calculation (Store Data) ---
                let baselineVal = 0;
                if (year >= acqYear) {
                    if (year <= currentYear) {
                        // Historical Interpolation (Same logic for both)
                        const distinctYears = currentYear - acqYear;
                        if (distinctYears <= 0) {
                            baselineVal = asset.value;
                        } else {
                            const startVal = asset.originalValue > 0 ? asset.originalValue : asset.value;
                            const endVal = asset.value;
                            const ratio = endVal / startVal;
                            const cagr = Math.pow(ratio, 1 / distinctYears) - 1;
                            baselineVal = startVal * Math.pow(1 + cagr, yearDiff);
                        }
                    } else {
                        // Future Projection: Use STORE rate
                        const futureYears = year - currentYear;
                        const rate = (asset.expectedReturn || 0) / 100;
                        baselineVal = asset.value * Math.pow(1 + rate, futureYears);
                    }
                }

                // --- Simulated Value Calculation (Slider Data) ---
                let simulatedVal = 0;
                if (year >= acqYear) {
                    if (year <= currentYear) {
                        simulatedVal = baselineVal; // History is same
                    } else {
                        // Future Projection: Use LOCAL rate
                        const futureYears = year - currentYear;
                        const rate = (simulatedRates[asset.id] !== undefined ? simulatedRates[asset.id] : (asset.expectedReturn || 0)) / 100;
                        simulatedVal = asset.value * Math.pow(1 + rate, futureYears);
                    }
                }

                // Add to data point
                // We add individual asset baselines for stacking area
                dataPoint[`asset_${asset.id}`] = Math.round(baselineVal);

                // Aggregate totals based on selection
                if (selectedAssetId === 'all' || selectedAssetId === asset.id) {
                    baselineTotal += baselineVal;
                    simulatedTotal += simulatedVal;
                }
            });

            dataPoint.total = Math.round(baselineTotal);
            dataPoint.simulatedTotal = Math.round(simulatedTotal);

            data.push(dataPoint);
        }
        return data;
    }, [assets, years, currentYear, selectedAssetId, simulatedRates]);


    const formatCurrency = (val) => {
        if (privacy) return '••••';
        if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
        if (val >= 1000) return `$${(val / 1000).toFixed(0)}k`;
        return `$${val}`;
    };

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const isProjection = label > currentYear;
            const baseline = payload.find(p => p.dataKey === 'total');
            const simulated = payload.find(p => p.dataKey === 'simulatedTotal');

            if (!baseline) return null;

            return (
                <div className="bg-aurum-black/95 border border-aurum-gold/30 p-4 rounded-lg shadow-xl backdrop-blur-md min-w-[200px] z-50">
                    <div className="flex justify-between items-center mb-2 border-b border-gray-800 pb-2">
                        <p className="text-gray-400 text-xs">Año {label}</p>
                        {isProjection && <span className="text-[10px] bg-aurum-gold/20 text-aurum-gold px-1.5 rounded uppercase font-bold tracking-wider">Proyección</span>}
                        {!isProjection && <span className="text-[10px] bg-gray-700 text-gray-300 px-1.5 rounded uppercase font-bold tracking-wider">Histórico</span>}
                    </div>

                    <div className="mb-3 space-y-1 pb-3 border-b border-gray-800">
                        <div className="flex justify-between items-center gap-4">
                            <span className="text-gray-300 text-xs flex items-center gap-1">
                                <div className="w-2 h-2 rounded-full bg-aurum-gold"></div>
                                Base (Real)
                            </span>
                            <span className="text-white font-mono font-bold">
                                {formatCurrency(baseline.value)}
                            </span>
                        </div>
                        {isProjection && simulated && baseline.value !== simulated.value && (
                            <div className="flex justify-between items-center gap-4">
                                <span className="text-gray-300 text-xs flex items-center gap-1">
                                    <div className="w-2 h-0.5 bg-white border-t border-dashed"></div>
                                    Simulado
                                </span>
                                <span className={`font-mono font-bold ${simulated.value >= baseline.value ? 'text-emerald-400' : 'text-red-400'}`}>
                                    {formatCurrency(simulated.value)}
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="space-y-1 max-h-48 overflow-y-auto custom-scrollbar">
                        <p className="text-[10px] text-gray-500 uppercase mb-1">Composición (Base)</p>
                        {payload.filter(p => !['total', 'simulatedTotal'].includes(p.dataKey) && p.value > 0).sort((a, b) => b.value - a.value).map((entry, index) => {
                            const assetId = entry.dataKey.replace('asset_', '');
                            const asset = assets.find(a => a.id.toString() === assetId);
                            const name = asset ? asset.title : entry.name;

                            if (selectedAssetId !== 'all' && asset.id !== selectedAssetId) return null;

                            return (
                                <div key={index} className="flex justify-between gap-4 text-xs">
                                    <span style={{ color: entry.color }}>{name}</span>
                                    <span className="text-gray-300 font-mono">{formatCurrency(entry.value)}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            );
        }
        return null;
    };

    // Colors for the stacked chart
    const colors = ['#D4AF37', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#64748b'];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
            {/* Sidebar Controls */}
            <div className="lg:col-span-4 flex flex-col h-full bg-aurum-black/30 rounded-2xl border border-aurum-gray/30 overflow-hidden">
                <div className="p-4 border-b border-aurum-gray/30 bg-aurum-black/50">
                    <div className="flex justify-between items-center">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <SlidersHorizontal size={16} className="text-aurum-gold" />
                            Simulador
                        </h3>
                        <button onClick={resetSimulation} className="text-xs text-gray-400 hover:text-white flex items-center gap-1 transition-colors">
                            <RefreshCcw size={12} /> Reset
                        </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Ajusta tasas para ver escenarios "What If" (Línea punteada).</p>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar">
                    {/* View Filter */}
                    <div className="mb-4">
                        <label className="block text-xs font-medium text-gray-400 mb-2">Visualizar</label>
                        <select
                            value={selectedAssetId}
                            onChange={(e) => setSelectedAssetId(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                            className="w-full bg-aurum-dark border border-aurum-gray rounded-lg px-3 py-2 text-white text-sm focus:border-aurum-gold focus:outline-none"
                        >
                            <option value="all">Todos los Activos (Acumulado)</option>
                            {sortedAssets.map(asset => (
                                <option key={asset.id} value={asset.id}>{asset.title}</option>
                            ))}
                        </select>
                    </div>

                    {sortedAssets.map((asset) => {
                        const currentSimulatedRate = simulatedRates[asset.id] !== undefined ? simulatedRates[asset.id] : (asset.expectedReturn || 0);
                        const isDifferent = currentSimulatedRate !== asset.expectedReturn;

                        return (
                            <div key={asset.id} className={`group ${selectedAssetId !== 'all' && selectedAssetId !== asset.id ? 'opacity-30 pointer-events-none' : ''}`}>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm text-gray-300 font-medium truncate pr-2">{asset.title}</span>
                                    <div className="flex items-center gap-2">
                                        {/* Show diff if simulated differs from base */}
                                        {isDifferent && (
                                            <span className={`text-[10px] ${currentSimulatedRate > asset.expectedReturn ? 'text-emerald-400' : 'text-red-400'}`}>
                                                {currentSimulatedRate > asset.expectedReturn ? '▲' : '▼'} {currentSimulatedRate}%
                                            </span>
                                        )}
                                        <span className="text-[10px] text-gray-600">Base: {asset.expectedReturn || 0}%</span>
                                    </div>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="30"
                                    step="0.5"
                                    value={currentSimulatedRate}
                                    onChange={(e) => handleRateChange(asset.id, Number(e.target.value))}
                                    className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-white hover:accent-aurum-gold transition-all"
                                />
                            </div>
                        );
                    })}
                </div>

                <div className="p-4 bg-aurum-black/50 border-t border-aurum-gray/30">
                    <label className="block text-gray-400 text-xs mb-2">Proyección: <span className="text-white font-bold">+{years} Años</span></label>
                    <input
                        type="range"
                        min="1"
                        max="40"
                        step="1"
                        value={years}
                        onChange={(e) => setYears(Number(e.target.value))}
                        className="w-full h-2 bg-aurum-dark rounded-lg appearance-none cursor-pointer accent-white"
                    />
                </div>
            </div>

            {/* Chart Area */}
            <div className="lg:col-span-8 flex flex-col bg-aurum-black/30 rounded-2xl border border-aurum-gray/30 p-4 min-h-[400px]">
                <div className="flex justify-between items-end mb-4 px-2">
                    <div>
                        <div className="flex items-center gap-3">
                            <h4 className="text-white font-bold">Comparativa de Escenarios</h4>
                            <button
                                onClick={() => setShowSimulation(!showSimulation)}
                                className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-bold uppercase transition-all border ${showSimulation ? 'bg-white/10 text-white border-white/20' : 'bg-transparent text-gray-500 border-gray-700'}`}
                            >
                                {showSimulation ? <Eye size={12} /> : <EyeOff size={12} />}
                                {showSimulation ? 'Ocultar Simulación' : 'Mostrar Simulación'}
                            </button>
                        </div>
                        <div className="flex gap-4 text-xs mt-1">
                            <span className="text-gray-400 flex items-center gap-1"><div className="w-3 h-3 rounded bg-aurum-gold/50 border border-aurum-gold"></div>Proyección Real (Base)</span>
                            {showSimulation && (
                                <span className="text-gray-400 flex items-center gap-1"><div className="w-4 h-0 border-t-2 border-dashed border-white"></div>Simulación (What If)</span>
                            )}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="bg-white/5 px-3 py-1 rounded-lg border border-white/5">
                            <p className="text-xs text-gray-500 uppercase tracking-widest">Diferencia Final</p>
                            {(() => {
                                const lastPt = chartData[chartData.length - 1];
                                const diff = (lastPt?.simulatedTotal || 0) - (lastPt?.total || 0);
                                return (
                                    <p className={`text-xl font-bold font-mono ${diff >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {diff > 0 ? '+' : ''}{formatCurrency(diff)}
                                    </p>
                                );
                            })()}
                        </div>
                    </div>
                </div>

                <div className="flex-1 w-full min-h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="gridGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#333" stopOpacity={0.4} />
                                    <stop offset="100%" stopColor="#333" stopOpacity={0.05} />
                                </linearGradient>
                                {assets.map((asset, index) => (
                                    <linearGradient key={asset.id} id={`color_${asset.id}`} x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={colors[index % colors.length]} stopOpacity={0.6} />
                                        <stop offset="95%" stopColor={colors[index % colors.length]} stopOpacity={0.05} />
                                    </linearGradient>
                                ))}
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" opacity={0.1} vertical={false} />
                            <XAxis
                                dataKey="year"
                                stroke="#4b5563"
                                tick={{ fill: '#6b7280', fontSize: 10 }}
                                tickLine={false}
                                axisLine={false}
                                dy={10}
                            />
                            <YAxis
                                stroke="#4b5563"
                                tick={{ fill: '#6b7280', fontSize: 10 }}
                                tickFormatter={formatCurrency}
                                tickLine={false}
                                axisLine={false}
                                width={50}
                            />
                            <Tooltip content={<CustomTooltip />} />

                            {/* Reference line for TODAY */}
                            <ReferenceLine x={currentYear} stroke="#D4AF37" strokeDasharray="3 3" label={{ position: 'top', value: 'HOY', fill: '#D4AF37', fontSize: 10 }} />

                            {/* 1. Baseline Area (Stacked) - Shows the "Real Plan" composition */}
                            {sortedAssets.map((asset, index) => {
                                // If specific asset selected, hide others
                                if (selectedAssetId !== 'all' && asset.id !== selectedAssetId) return null;

                                return (
                                    <Area
                                        key={asset.id}
                                        type="monotone"
                                        dataKey={`asset_${asset.id}`}
                                        name={asset.title}
                                        stackId={selectedAssetId === 'all' ? "1" : undefined}
                                        stroke={colors[index % colors.length]}
                                        fill={`url(#color_${asset.id})`}
                                        fillOpacity={0.8}
                                        strokeWidth={1}
                                        activeDot={false}
                                    />
                                );
                            })}

                            {/* 2. Simulated Line (Dotted) - Shows the "What If" Total */}
                            {showSimulation && (
                                <Line
                                    type="monotone"
                                    dataKey="simulatedTotal"
                                    name="Simulación"
                                    stroke="#fff"
                                    strokeWidth={2}
                                    strokeDasharray="5 5"
                                    dot={false}
                                    activeDot={{ r: 6, fill: 'white' }}
                                />
                            )}

                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default AssetGrowthForecaster;
