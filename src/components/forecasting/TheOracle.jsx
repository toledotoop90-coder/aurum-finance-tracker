import React, { useState } from 'react';
import { useStore } from '../../lib/store';
import { Sparkles, Save, RotateCcw } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const TheOracle = () => {
    const { oracleParams, updateOracleParams, isPrivacyMode, personalAssets } = useStore();
    const [localParams, setLocalParams] = useState(oracleParams);
    const [isDirty, setIsDirty] = useState(false);
    const [useInflation, setUseInflation] = useState(false);

    // Calculate Real Net Worth from Store
    const currentNetWorth = React.useMemo(() => {
        return personalAssets.reduce((acc, item) => {
            return item.type === 'asset' ? acc + item.value : acc + item.value; // Store handles liabilities as intended (usually neg, but if stored pos then subtract. Store check: liabilities are negative in store.js line 39). Wait, line 39 says `value: -250000`. So simple sum works. 
        }, 0);
    }, [personalAssets]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setLocalParams(prev => ({ ...prev, [name]: Number(value) }));
        setIsDirty(true);
    };

    const handleSave = () => {
        updateOracleParams(localParams);
        setIsDirty(false);
    };

    const generateProjection = () => {
        const data = [];
        const yearsToProject = localParams.retirementAge - localParams.currentAge;
        let currentWealth = currentNetWorth; // Start with REAL Net Worth

        for (let i = 0; i <= yearsToProject; i++) {
            const year = new Date().getFullYear() + i;
            const age = localParams.currentAge + i;

            if (i > 0) {
                // Calculate Effective Rate
                let rate = localParams.investmentReturn;
                if (useInflation) {
                    rate = rate - localParams.inflationRate;
                }

                // Add contributions + Growth
                // Note: Contributions should also technically grow with inflation (salary increase), 
                // but for simplicity we keep them constant in nominal terms, meaning in real terms they decrease effectively if not adjusted. 
                // However, usually people assume "I contribute X of today's dollars". 
                // If we work in Real Terms: Contribution is constant X purchasing power. 
                // If we work in Nominal Terms: Contribution is constant X dollars.
                // Let's keep it simple: Compound the Wealth. Add the Contribution.

                currentWealth = (currentWealth * (1 + (rate / 100))) + (localParams.monthlyContribution * 12);
            }

            data.push({
                age,
                year,
                wealth: Math.round(currentWealth)
            });
        }
        return data;
    };

    const data = generateProjection();
    const finalAmount = data[data.length - 1]?.wealth || 0;

    const formatCurrency = (val) => {
        if (isPrivacyMode) return '••••••';
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in pb-12">
            {/* Sidebar Controls */}
            <div className="lg:col-span-4 space-y-6">
                <div className="bg-aurum-black/50 p-6 rounded-2xl border border-aurum-gray/50">
                    <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                        <Sparkles className="text-aurum-gold" /> The Oracle
                    </h2>
                    <p className="text-gray-400 text-sm mb-6">
                        Proyecta tu **Libertad Financiera** usando tu patrimonio real actual.
                    </p>

                    {/* Inflation Toggle */}
                    <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl mb-6 border border-white/5">
                        <span className="text-sm text-gray-300 font-medium flex items-center gap-2">
                            <RotateCcw size={14} className={useInflation ? "text-aurum-gold" : "text-gray-500"} />
                            Ajustar por Inflación
                        </span>
                        <button
                            onClick={() => setUseInflation(!useInflation)}
                            className={`w-12 h-6 rounded-full p-1 transition-colors ${useInflation ? 'bg-aurum-gold' : 'bg-gray-700'}`}
                        >
                            <div className={`w-4 h-4 bg-black rounded-full shadow-md transform transition-transform ${useInflation ? 'translate-x-6' : 'translate-x-0'}`} />
                        </button>
                    </div>

                    <div className="space-y-5">
                        <div className="p-4 bg-aurum-gold/10 rounded-xl border border-aurum-gold/20">
                            <p className="text-xs text-aurum-gold uppercase font-bold tracking-wider mb-1">Punto de Partida (Net Worth)</p>
                            <p className="text-xl font-bold text-white font-mono">{formatCurrency(currentNetWorth)}</p>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Edad Actual</label>
                            <input
                                type="number"
                                name="currentAge"
                                value={localParams.currentAge}
                                onChange={handleChange}
                                className="w-full bg-aurum-dark border border-aurum-gray rounded-xl px-4 py-3 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Edad de Retiro</label>
                            <input
                                type="number"
                                name="retirementAge"
                                value={localParams.retirementAge}
                                onChange={handleChange}
                                className="w-full bg-aurum-dark border border-aurum-gray rounded-xl px-4 py-3 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Aportación Mensual ($)</label>
                            <input
                                type="number"
                                name="monthlyContribution"
                                value={localParams.monthlyContribution}
                                onChange={handleChange}
                                className="w-full bg-aurum-dark border border-aurum-gray rounded-xl px-4 py-3 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Retorno (%)</label>
                                <input
                                    type="number"
                                    name="investmentReturn"
                                    value={localParams.investmentReturn}
                                    onChange={handleChange}
                                    className="w-full bg-aurum-dark border border-aurum-gray rounded-xl px-4 py-3 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                                    step="0.1"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Inflación (%)</label>
                                <input
                                    type="number"
                                    name="inflationRate"
                                    value={localParams.inflationRate}
                                    onChange={handleChange}
                                    className="w-full bg-aurum-dark border border-aurum-gray rounded-xl px-4 py-3 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                                    step="0.1"
                                    disabled={!useInflation}
                                />
                            </div>
                        </div>

                        {isDirty && (
                            <button
                                onClick={handleSave}
                                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-aurum-gold text-black font-bold rounded-xl hover:bg-white transition-all shadow-lg animate-pulse"
                            >
                                <Save size={20} /> Actualizar Oráculo
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Visualizer */}
            <div className="lg:col-span-8 flex flex-col">
                <div className="bg-aurum-black/50 p-8 rounded-2xl border border-aurum-gray/50 flex-1 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 text-right z-10">
                        <p className="text-sm text-gray-500 uppercase tracking-widest mb-1">
                            Fortuna a los {localParams.retirementAge} {useInflation ? '(Real)' : '(Nominal)'}
                        </p>
                        <h3 className="text-5xl font-bold text-white tracking-tighter">{formatCurrency(finalAmount)}</h3>
                        <p className="text-emerald-400 text-sm mt-2 font-medium flex justify-end items-center gap-2">
                            {useInflation ? (
                                <span className="bg-white/10 px-2 py-1 rounded text-xs text-gray-300">Poder Adquisitivo Hoy</span>
                            ) : (
                                <span className="bg-white/10 px-2 py-1 rounded text-xs text-gray-300">Valor Futuro</span>
                            )}
                        </p>
                    </div>

                    <div className="h-[500px] w-full mt-12">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="wealthGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                                <XAxis dataKey="age" stroke="#666" tick={{ fill: '#666' }} />
                                <YAxis stroke="#666" tick={{ fill: '#666' }} tickFormatter={(v) => `$${v / 1000}k`} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#000', borderColor: '#333', color: '#fff' }}
                                    formatter={(value) => [formatCurrency(value), useInflation ? 'Valor Real' : 'Valor Nominal']}
                                    labelFormatter={(label) => `Edad: ${label}`}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="wealth"
                                    stroke="#D4AF37"
                                    fill="url(#wealthGradient)"
                                    strokeWidth={3}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TheOracle;
