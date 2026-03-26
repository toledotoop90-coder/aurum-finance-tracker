import React, { useMemo } from 'react';
import { useStore } from '../../lib/store';
import { ArrowUpRight, Wallet, CreditCard, Activity, Plus, Trash2, Edit } from 'lucide-react';
import AssetAllocation from '../wealth/AssetAllocation';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import CashFlowManager from './CashFlowManager';

const PersonalDashboard = () => {
    const { isPrivacyMode, personalAssets, personalTransactions, removePersonalTransaction, addPersonalTransaction } = useStore();
    const [isManagerOpen, setIsManagerOpen] = React.useState(false);

    // Calculate Total Net Worth
    const netWorth = useMemo(() => {
        return personalAssets.reduce((acc, item) => {
            return item.type === 'asset' ? acc + item.value : acc + item.value; // Assets are positive, liabilities should be negative in store value
        }, 0);
    }, [personalAssets]);

    // Calculate Asset vs Liability
    const assetTotal = personalAssets.filter(a => a.type === 'asset').reduce((acc, a) => acc + a.value, 0);
    const liabilityTotal = personalAssets.filter(a => a.type === 'liability').reduce((acc, a) => acc + Math.abs(a.value), 0);

    // Calculate Monthly Cash Flow from Transactions
    const currentMonthFlow = useMemo(() => {
        const income = personalTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
        const expenses = personalTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
        return income - expenses;
    }, [personalTransactions]);

    // Mock Data for Mini Charts (keep visual for now, or drive by transactions later)
    const cashFlowData = [
        { day: 1, flow: 1200 }, { day: 5, flow: 1500 }, { day: 10, flow: 800 },
        { day: 15, flow: 2200 }, { day: 20, flow: 1800 }, { day: 25, flow: 3000 }, { day: 30, flow: 2500 }
    ];

    const formatCurrency = (val) => {
        if (isPrivacyMode) return '••••••';
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
    };

    const handleAddQuickTransaction = () => {
        // Quick add for demo - in reality this opens a modal
        const amount = prompt("Monto del gasto (negativo) o ingreso (positivo):");
        if (amount) {
            const desc = prompt("Descripción:");
            addPersonalTransaction({
                date: new Date().toISOString().split('T')[0],
                description: desc || 'Transacción Rápida',
                amount: Math.abs(Number(amount)),
                type: Number(amount) >= 0 ? 'income' : 'expense',
                category: 'General'
            });
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* 1. Hero Section: Net Worth */}
            <header className="flex flex-col md:flex-row justify-between items-end border-b border-white/10 pb-8">
                <div>
                    <p className="text-sm text-gray-500 uppercase tracking-widest mb-2 font-medium">Total Net Worth</p>
                    <h1 className="text-6xl md:text-7xl font-light text-white tracking-tighter">
                        {formatCurrency(netWorth)}
                    </h1>
                </div>
                <div className="flex gap-8 mt-6 md:mt-0">
                    <div className="text-right">
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Assets</p>
                        <p className="text-xl font-medium text-emerald-400">{formatCurrency(assetTotal)}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Liabilities</p>
                        <p className="text-xl font-medium text-red-400">{formatCurrency(liabilityTotal)}</p>
                    </div>
                </div>
            </header>

            {/* 2. Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Metric 1: Monthly Cash Flow */}
                <div className="bg-white/5 rounded-2xl p-6 border border-white/5 hover:border-aurum-gold/20 transition-all group overflow-hidden relative">
                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <p className="text-gray-400 text-xs uppercase tracking-wider">Monthly Cash Flow</p>
                                <button
                                    onClick={() => setIsManagerOpen(true)}
                                    className="px-2 py-0.5 text-[10px] font-bold text-aurum-gold bg-aurum-gold/10 hover:bg-aurum-gold hover:text-black rounded uppercase tracking-wider transition-all flex items-center gap-1"
                                >
                                    <Edit size={10} /> Gestionar
                                </button>
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-1">{formatCurrency(currentMonthFlow)}</h3>
                            <div className="flex items-center gap-1 text-emerald-500 text-xs font-medium bg-emerald-500/10 w-fit px-2 py-0.5 rounded-full">
                                <ArrowUpRight size={12} />
                                <span>Based on transactions</span>
                            </div>
                        </div>
                        <div className="p-2 bg-white/5 rounded-lg text-white group-hover:bg-aurum-gold/10 group-hover:text-aurum-gold transition-colors">
                            <Wallet size={20} />
                        </div>
                    </div>
                    {/* Mini Sparkline */}
                    <div className="absolute bottom-0 left-0 right-0 h-16 opacity-30 group-hover:opacity-50 transition-opacity">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={cashFlowData}>
                                <Area type="monotone" dataKey="flow" stroke="#10b981" fill="#10b981" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Metric 2: Top Performer (Dynamic) */}
                <div className="bg-white/5 rounded-2xl p-6 border border-white/5 hover:border-aurum-gold/20 transition-all group relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Activity size={48} className="text-aurum-gold" />
                    </div>
                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <div>
                            <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Top Performer</p>
                            {(() => {
                                const topAsset = personalAssets.reduce((prev, current) => {
                                    return (prev.change > current.change) ? prev : current
                                }, { change: 0, title: 'N/A', changePercent: 0 });

                                return (
                                    <>
                                        <h3 className="text-xl font-bold text-white mb-0 truncate max-w-[150px]" title={topAsset.title}>
                                            {topAsset.change > 0 ? topAsset.title : '—'}
                                        </h3>
                                        {topAsset.change > 0 && (
                                            <div className="flex flex-col mt-1">
                                                <span className="text-2xl font-bold text-aurum-gold">
                                                    +{formatCurrency(topAsset.change)}
                                                </span>
                                                <span className="text-xs text-emerald-500 font-medium bg-emerald-500/10 px-2 py-0.5 rounded w-fit mt-1">
                                                    +{topAsset.changePercent}% Efficiency
                                                </span>
                                            </div>
                                        )}
                                        {topAsset.change <= 0 && (
                                            <p className="text-sm text-gray-500 mt-1">No gains recorded yet.</p>
                                        )}
                                    </>
                                );
                            })()}
                        </div>
                    </div>
                </div>

                {/* Metric 3: Safe-to-Spend */}
                <div className="bg-white/5 rounded-2xl p-6 border border-white/5 hover:border-aurum-gold/20 transition-all group">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Safe to Spend</p>
                            <h3 className="text-2xl font-bold text-white mb-1">{formatCurrency(4200)}</h3>
                        </div>
                        <div className="p-2 bg-white/5 rounded-lg text-white group-hover:bg-aurum-gold/10 group-hover:text-aurum-gold transition-colors">
                            <CreditCard size={20} />
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. Main Content: Allocation & History */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
                {/* Left: Interactive Allocation */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-light text-white">Asset <span className="font-bold">Allocation</span></h3>
                        <button className="text-xs text-aurum-gold hover:text-white transition-colors">View Details</button>
                    </div>
                    <AssetAllocation />
                </div>

                {/* Right: Recent Transactions List (Connected to Store) */}
                <div className="lg:col-span-1 bg-white/5 rounded-2xl border border-white/5 p-6 h-fit">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-light text-white">Recent <span className="font-bold">Activity</span></h3>
                        <button
                            onClick={handleAddQuickTransaction}
                            className="p-2 bg-aurum-gold/10 rounded-full text-aurum-gold hover:bg-aurum-gold hover:text-black transition-all"
                        >
                            <Plus size={16} />
                        </button>
                    </div>

                    <div className="space-y-6 relative max-h-[400px] overflow-y-auto custom-scrollbar">
                        {/* Vertical Line */}
                        <div className="absolute left-[19px] top-2 bottom-2 w-[1px] bg-white/10 z-0"></div>

                        {personalTransactions.slice().reverse().map((tx) => (
                            <div key={tx.id} className="flex gap-4 relative z-10 group cursor-pointer items-start">
                                <div className="w-10 h-10 rounded-full bg-[#1a1a1a] border border-white/10 flex items-center justify-center shrink-0 group-hover:border-aurum-gold/50 transition-colors">
                                    <Activity size={16} className="text-gray-400 group-hover:text-aurum-gold" />
                                </div>
                                <div className="flex-1 pb-2 border-b border-white/5 group-last:border-0">
                                    <div className="flex justify-between items-center mb-1">
                                        <p className="text-sm font-medium text-white group-hover:text-aurum-gold transition-colors">{tx.description}</p>
                                        <p className="text-sm font-bold text-white">
                                            {isPrivacyMode ? '•••' : `${tx.type === 'income' ? '+' : '-'}${formatCurrency(tx.amount)}`}
                                        </p>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <p className="text-xs text-gray-500">{tx.date} • {tx.category}</p>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); if (confirm('Eliminar?')) removePersonalTransaction(tx.id); }}
                                            className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity p-1"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {personalTransactions.length === 0 && (
                            <p className="text-center text-sm text-gray-500 py-4">No recent activity.</p>
                        )}
                    </div>
                    <button className="w-full mt-6 py-3 rounded-xl bg-white/5 text-xs font-bold text-white uppercase tracking-wider hover:bg-white/10 transition-all border border-transparent hover:border-aurum-gold/20">
                        View All Application Data
                    </button>
                </div>
            </div>

            <CashFlowManager isOpen={isManagerOpen} onClose={() => setIsManagerOpen(false)} />
        </div>
    );
};

export default PersonalDashboard;
