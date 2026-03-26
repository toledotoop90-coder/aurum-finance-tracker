import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const CustomTooltip = ({ active, payload, label, privacy }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-aurum-black border border-aurum-gold/30 p-3 rounded-lg shadow-xl backdrop-blur-md">
                <p className="text-gray-400 text-xs mb-1">Año {label}</p>
                <p className="text-white font-medium">Proyectado: <span className="text-aurum-gold font-mono ml-2">{privacy ? '••••' : payload[0].value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</span></p>
                <p className="text-gray-400 text-xs mt-1">Capital Invested: {privacy ? '••••' : payload[1].value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</p>
            </div>
        );
    }
    return null;
};

const WealthForecaster = ({ privacy }) => {
    const [initialAmount, setInitialAmount] = useState(2500000);
    const [monthlyContribution, setMonthlyContribution] = useState(15000);
    const [annualReturn, setAnnualReturn] = useState(8);
    const [years, setYears] = useState(10);

    const chartData = useMemo(() => {
        const data = [];
        let currentAmount = initialAmount;
        const monthlyRate = annualReturn / 100 / 12;

        for (let i = 0; i <= years; i++) {
            data.push({
                year: 2026 + i,
                amount: Math.round(currentAmount),
                invested: Math.round(initialAmount + (monthlyContribution * 12 * i))
            });
            // Calculate next year
            for (let m = 0; m < 12; m++) {
                currentAmount = (currentAmount + monthlyContribution) * (1 + monthlyRate);
            }
        }
        return data;
    }, [initialAmount, monthlyContribution, annualReturn, years]);

    const formatCurrency = (val) => {
        if (privacy) return '••••';
        if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
        if (val >= 1000) return `$${(val / 1000).toFixed(0)}k`;
        return `$${val}`;
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Controls */}
            <div className="lg:col-span-1 bg-aurum-black/50 p-6 rounded-2xl border border-aurum-gray/50 h-full">
                <h3 className="text-xl font-bold text-white mb-6">Parametros de Proyección</h3>

                <div className="space-y-6">
                    <div>
                        <label className="block text-gray-400 text-sm mb-2">Aportación Mensual</label>
                        <input
                            type="range"
                            min="0"
                            max="50000"
                            step="500"
                            value={monthlyContribution}
                            onChange={(e) => setMonthlyContribution(Number(e.target.value))}
                            className="w-full h-2 bg-aurum-dark rounded-lg appearance-none cursor-pointer accent-aurum-gold mb-2"
                        />
                        <div className="flex justify-between">
                            <span className="text-xs text-gray-500">$0</span>
                            <span className="font-mono text-aurum-gold font-bold">{privacy ? '••••' : `$${monthlyContribution.toLocaleString()}`}</span>
                            <span className="text-xs text-gray-500">$50k</span>
                        </div>
                    </div>

                    <div>
                        <label className="block text-gray-400 text-sm mb-2">Retorno Anual Esperado</label>
                        <input
                            type="range"
                            min="1"
                            max="20"
                            step="0.5"
                            value={annualReturn}
                            onChange={(e) => setAnnualReturn(Number(e.target.value))}
                            className="w-full h-2 bg-aurum-dark rounded-lg appearance-none cursor-pointer accent-aurum-gold mb-2"
                        />
                        <div className="flex justify-between">
                            <span className="text-xs text-gray-500">1%</span>
                            <span className="font-mono text-aurum-gold font-bold">{annualReturn}%</span>
                            <span className="text-xs text-gray-500">20%</span>
                        </div>
                    </div>

                    <div>
                        <label className="block text-gray-400 text-sm mb-2">Horizonte de Tiempo</label>
                        <input
                            type="range"
                            min="1"
                            max="30"
                            step="1"
                            value={years}
                            onChange={(e) => setYears(Number(e.target.value))}
                            className="w-full h-2 bg-aurum-dark rounded-lg appearance-none cursor-pointer accent-aurum-gold mb-2"
                        />
                        <div className="flex justify-between">
                            <span className="text-xs text-gray-500">1 Año</span>
                            <span className="font-mono text-white font-bold">{years} Años</span>
                            <span className="text-xs text-gray-500">30 Años</span>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-aurum-gray/30">
                        <p className="text-sm text-gray-400 mb-1">Patrimonio Proyectado</p>
                        <p className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-aurum-gold to-white">
                            {privacy ? '•••••••' : `$${chartData[chartData.length - 1]?.amount.toLocaleString()}`}
                        </p>
                    </div>
                </div>
            </div>

            {/* Chart */}
            <div className="lg:col-span-2 bg-aurum-black/50 p-6 rounded-2xl border border-aurum-gray/50 min-h-[400px]">
                <h3 className="text-xl font-bold text-white mb-2">Crecimiento Compuesto</h3>
                <p className="text-gray-400 text-sm mb-6">Visualización del efecto bola de nieve en tu patrimonio.</p>

                <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6b7280" stopOpacity={0.1} />
                                    <stop offset="95%" stopColor="#6b7280" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" opacity={0.1} vertical={false} />
                            <XAxis
                                dataKey="year"
                                stroke="#4b5563"
                                tick={{ fill: '#9ca3af', fontSize: 12 }}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                stroke="#4b5563"
                                tick={{ fill: '#9ca3af', fontSize: 12 }}
                                tickFormatter={formatCurrency}
                                tickLine={false}
                                axisLine={false}
                            />
                            <Tooltip content={<CustomTooltip privacy={privacy} />} />
                            <Area
                                type="monotone"
                                dataKey="amount"
                                stroke="#D4AF37"
                                strokeWidth={3}
                                fillOpacity={1}
                                fill="url(#colorAmount)"
                                name="Valor Futuro"
                            />
                            <Area
                                type="monotone"
                                dataKey="invested"
                                stroke="#6b7280"
                                strokeWidth={2}
                                strokeDasharray="5 5"
                                fillOpacity={1}
                                fill="url(#colorInvested)"
                                name="Capital Invertido"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default WealthForecaster;
