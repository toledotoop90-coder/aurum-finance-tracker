import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useFinance } from '../../lib/financeContext';
import { ArrowRight, Wallet, TrendingDown } from 'lucide-react';

const FinancialFlow = () => {
    const { transactions } = useFinance();

    const data = useMemo(() => {
        const income = transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);

        const expenses = transactions
            .filter(t => t.type === 'expense');

        const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);

        const expensesByCategory = expenses.reduce((acc, t) => {
            acc[t.category] = (acc[t.category] || 0) + t.amount;
            return acc;
        }, {});

        // Convert to array and sort by amount
        const categories = Object.entries(expensesByCategory)
            .map(([name, amount]) => ({
                name,
                amount,
                percentage: income > 0 ? (amount / income) * 100 : 0
            }))
            .sort((a, b) => b.amount - a.amount);

        const profit = income - totalExpenses;
        const profitMargin = income > 0 ? (profit / income) * 100 : 0;

        return { income, totalExpenses, categories, profit, profitMargin };
    }, [transactions]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(amount);
    };

    return (
        <div className="space-y-8 animate-fade-in text-white">
            <div className="mb-8">
                <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
                    <span className="w-2 h-8 bg-gradient-to-b from-blue-400 to-blue-600 rounded-full"></span>
                    Flujo Financiero (Sankey)
                </h2>
                <p className="text-gray-400">Visualización del caudal de dinero: Desde el Ingreso hasta su distribución en gastos y utilidad.</p>
            </div>

            <div className="glass-panel p-8 relative overflow-hidden min-h-[600px] flex items-center justify-between gap-12">

                {/* SOURCE: INCOME */}
                <div className="w-64 flex flex-col justify-center gap-4 z-10">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                        className="bg-gradient-to-br from-green-900/80 to-green-800/50 border border-green-500/30 p-6 rounded-2xl shadow-[0_0_30px_rgba(34,197,94,0.1)] relative"
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-green-500/20 rounded-lg text-green-400">
                                <Wallet size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-green-100">Ingresos Totales</h3>
                        </div>
                        <p className="text-3xl font-bold font-mono text-white tracking-tight">{formatCurrency(data.income)}</p>
                        <p className="text-xs text-green-400 mt-2 font-medium">ORIGEN DE FONDOS</p>

                        {/* Outgoing Connectors base */}
                        <div className="absolute right-0 top-1/2 w-4 h-4 translate-x-1/2 bg-green-500 rounded-full blur-[2px]"></div>
                    </motion.div>
                </div>

                {/* VISUAL FLOW LINES (SVG CENTER) */}
                <div className="flex-1 h-full relative self-stretch">
                    <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
                        <defs>
                            <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#22c55e" stopOpacity="0.5" />
                                <stop offset="100%" stopColor="#d4af37" stopOpacity="0.5" />
                            </linearGradient>
                        </defs>
                        {data.categories.map((cat, index) => {
                            // Calculate simple bezier curves
                            // Start is middle left, End is distributed vertically on right
                            const startY = 300; // Approx center
                            const totalItems = data.categories.length + 1; // +1 for profit
                            const step = 500 / totalItems;
                            const endY = 50 + (index * step);

                            return (
                                <motion.path
                                    key={cat.name}
                                    d={`M 0,${startY} C 150,${startY} 150,${endY} 100%,${endY}`}
                                    fill="none"
                                    stroke="url(#flowGradient)"
                                    strokeWidth={Math.max(2, cat.percentage / 2)} // Thickness based on amount
                                    initial={{ pathLength: 0, opacity: 0 }}
                                    animate={{ pathLength: 1, opacity: 0.4 }}
                                    transition={{ duration: 1, delay: 0.2 + (index * 0.1) }}
                                    className="hover:opacity-80 transition-opacity"
                                />
                            );
                        })}
                        {/* Profit Line */}
                        <motion.path
                            d={`M 0,300 C 150,300 150,${550} 100%,${550}`}
                            fill="none"
                            stroke="#3b82f6"
                            strokeWidth={Math.max(2, data.profitMargin / 2)}
                            strokeOpacity="0.5"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1, delay: 1 }}
                        />
                    </svg>
                </div>

                {/* DESTINATION: EXPENSES & PROFIT */}
                <div className="w-72 flex flex-col justify-start gap-4 z-10 py-10">
                    {data.categories.map((cat, index) => (
                        <motion.div
                            key={cat.name}
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 + (index * 0.1) }}
                            className="bg-aurum-black/40 border border-gray-800 p-3 rounded-xl flex items-center justify-between group hover:border-aurum-gold/50 transition-colors relative"
                        >
                            {/* Connector Dot */}
                            <div className="absolute left-0 top-1/2 w-2 h-2 -translate-x-1/2 bg-aurum-gold/50 rounded-full"></div>

                            <div className="flex items-center gap-3">
                                <div className="text-gray-400 group-hover:text-aurum-gold transition-colors">
                                    <ArrowRight size={14} />
                                </div>
                                <div>
                                    <p className="font-bold text-sm text-gray-200">{cat.name}</p>
                                    <div className="w-full bg-gray-800 h-1 rounded-full mt-1 w-20">
                                        <div
                                            className="bg-aurum-gold h-1 rounded-full"
                                            style={{ width: `${Math.min(cat.percentage, 100)}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="font-mono font-bold text-sm">{formatCurrency(cat.amount)}</p>
                                <p className="text-[10px] text-gray-500">{cat.percentage.toFixed(1)}% del Ingreso</p>
                            </div>
                        </motion.div>
                    ))}

                    {/* PROFIT CARD */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: 1.2 }}
                        className="mt-6 bg-gradient-to-r from-blue-900/40 to-blue-800/20 border border-blue-500/30 p-4 rounded-xl shadow-[0_0_20px_rgba(59,130,246,0.15)] relative"
                    >
                        <div className="absolute left-0 top-1/2 w-2 h-2 -translate-x-1/2 bg-blue-500 rounded-full"></div>
                        <div className="flex justify-between items-center mb-1">
                            <h4 className="text-blue-300 font-bold flex items-center gap-2">
                                <TrendingDown className="rotate-180" size={16} /> Utilidad Neta
                            </h4>
                            <span className="bg-blue-500/20 text-blue-300 text-xs px-2 py-0.5 rounded-full border border-blue-500/20">
                                {data.profitMargin.toFixed(1)}% Margen
                            </span>
                        </div>
                        <p className="text-2xl font-bold font-mono text-white text-right">{formatCurrency(data.profit)}</p>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default FinancialFlow;
