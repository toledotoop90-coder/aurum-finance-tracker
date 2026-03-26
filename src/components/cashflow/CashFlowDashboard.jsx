import React, { useState } from 'react';
import { useStore } from '../../lib/store';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Wallet, TrendingUp, AlertCircle, CheckCircle, Plus, Trash2, Home, ShoppingBag, Car, PartyPopper, HeartPulse, Tv, Music, Laptop, ShoppingCart } from 'lucide-react';

const CashFlowDashboard = () => {
    const { personalBudget, subscriptions, addSubscription, removeSubscription } = useStore();
    const [activeTab, setActiveTab] = useState('budget'); // 'budget' | 'subscriptions'

    // Icon Map
    const iconMap = {
        Home, ShoppingBag, Car, PartyPopper, HeartPulse, TrendingUp, Tv, Music, Laptop, ShoppingCart
    };

    // Calculate Totals
    const totalBudget = personalBudget.reduce((acc, item) => acc + item.budget, 0);
    const totalSpent = personalBudget.reduce((acc, item) => acc + item.actual, 0);
    const totalSubscriptions = subscriptions.reduce((acc, item) => {
        return item.cycle === 'monthly' ? acc + item.cost : acc + (item.cost / 12);
    }, 0);

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
    };

    const getProgressColor = (actual, budget) => {
        const percentage = (actual / budget) * 100;
        if (percentage > 100) return 'bg-red-500';
        if (percentage > 85) return 'bg-yellow-500';
        return 'bg-emerald-500';
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <header className="flex flex-col md:flex-row justify-between items-end border-b border-white/10 pb-8">
                <div>
                    <h2 className="text-4xl font-light text-white mb-2">Cash Flow <span className="font-bold text-aurum-gold">Manager</span></h2>
                    <p className="text-gray-400">Control inteligente de gastos y suscripciones.</p>
                </div>
                <div className="flex gap-4 mt-4 md:mt-0">
                    <button
                        onClick={() => setActiveTab('budget')}
                        className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${activeTab === 'budget' ? 'bg-aurum-gold text-black' : 'bg-white/5 text-gray-400 hover:text-white'}`}
                    >
                        Presupuesto
                    </button>
                    <button
                        onClick={() => setActiveTab('subscriptions')}
                        className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${activeTab === 'subscriptions' ? 'bg-aurum-gold text-black' : 'bg-white/5 text-gray-400 hover:text-white'}`}
                    >
                        SaaS Killer
                    </button>
                </div>
            </header>

            {/* BUDGET VIEW */}
            {activeTab === 'budget' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left: Summary & Chart */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                            <h3 className="text-lg font-bold text-white mb-6">Resumen Mensual</h3>
                            <div className="h-64 w-full relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={personalBudget}
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="actual"
                                        >
                                            {personalBudget.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(0,0,0,0)" />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#111', borderColor: '#333', borderRadius: '8px' }}
                                            itemStyle={{ color: '#fff' }}
                                            formatter={(value) => formatCurrency(value)}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                    <span className="text-xs text-gray-500 uppercase tracking-widest">Gastado</span>
                                    <span className="text-2xl font-bold text-white">{formatCurrency(totalSpent)}</span>
                                </div>
                            </div>
                            <div className="mt-6 space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-400">Presupuesto Total</span>
                                    <span className="text-white font-mono">{formatCurrency(totalBudget)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-400">Restante</span>
                                    <span className={`font-mono font-bold ${totalBudget - totalSpent < 0 ? 'text-red-500' : 'text-emerald-400'}`}>
                                        {formatCurrency(totalBudget - totalSpent)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Smart Categorization List */}
                    <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {personalBudget.map((item) => {
                            const Icon = iconMap[item.icon] || Wallet;
                            const percentage = Math.round((item.actual / item.budget) * 100);
                            const isOver = item.actual > item.budget;

                            return (
                                <div key={item.id} className="bg-white/5 p-5 rounded-2xl border border-white/5 hover:border-aurum-gold/20 transition-all group relative overflow-hidden">
                                    <div className="flex justify-between items-start mb-3 relative z-10">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: `${item.color}20` }}>
                                                <Icon size={18} style={{ color: item.color }} />
                                            </div>
                                            <div>
                                                <h4 className="text-white font-medium">{item.category}</h4>
                                                <p className="text-xs text-gray-500">{percentage}% usado</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-white font-mono font-bold">{formatCurrency(item.actual)}</p>
                                            <p className="text-xs text-gray-500">de {formatCurrency(item.budget)}</p>
                                        </div>
                                    </div>

                                    {/* Progress Bar */}
                                    <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden relative z-10">
                                        <div
                                            className={`h-full rounded-full transition-all duration-500 ${isOver ? 'bg-red-500' : 'bg-aurum-gold'}`}
                                            style={{ width: `${Math.min(percentage, 100)}%` }}
                                        ></div>
                                    </div>

                                    {/* Warning if over budget */}
                                    {isOver && (
                                        <div className="mt-3 flex items-center gap-2 text-red-400 text-xs bg-red-500/10 p-2 rounded-lg">
                                            <AlertCircle size={14} />
                                            <span>Excedido por {formatCurrency(item.actual - item.budget)}</span>
                                        </div>
                                    )}

                                    {/* Safe to Spend Indicator */}
                                    {!isOver && (
                                        <div className="mt-3 flex items-center gap-2 text-emerald-400 text-xs bg-emerald-500/10 p-2 rounded-lg">
                                            <CheckCircle size={14} />
                                            <span>Seguro para gastar: {formatCurrency(item.budget - item.actual)}</span>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* SUBSCRIPTIONS VIEW (SaaS Killer) */}
            {activeTab === 'subscriptions' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Summary Card */}
                    <div className="lg:col-span-1">
                        <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/40 p-8 rounded-3xl border border-indigo-500/30 text-center relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-20">
                                <Wallet size={100} className="text-white" />
                            </div>
                            <h3 className="text-gray-300 uppercase tracking-widest text-xs font-bold mb-2 relative z-10">Costo Mensual Recurrente</h3>
                            <p className="text-5xl font-bold text-white mb-2 relative z-10">{formatCurrency(totalSubscriptions)}</p>
                            <p className="text-indigo-300 text-sm relative z-10">≈ {formatCurrency(totalSubscriptions * 12)} al año</p>

                            <button
                                onClick={() => {
                                    const name = prompt('Nombre de la suscripción:');
                                    if (name) {
                                        const cost = Number(prompt('Costo mensual:'));
                                        addSubscription({
                                            name, cost, cycle: 'monthly', category: 'Software', icon: 'Laptop', renewalDate: new Date().toISOString().split('T')[0]
                                        });
                                    }
                                }}
                                className="mt-8 bg-white text-indigo-900 px-6 py-3 rounded-full font-bold hover:bg-indigo-50 transition-all flex items-center justify-center gap-2 w-full relative z-10"
                            >
                                <Plus size={18} /> Agregar Suscripción
                            </button>
                        </div>
                    </div>

                    {/* Subscriptions List */}
                    <div className="lg:col-span-2 space-y-4">
                        {subscriptions.map((sub) => {
                            const Icon = iconMap[sub.icon] || Laptop;
                            return (
                                <div key={sub.id} className="bg-white/5 p-4 rounded-xl border border-white/5 flex items-center justify-between group hover:border-indigo-500/30 transition-all">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                                            <Icon size={24} />
                                        </div>
                                        <div>
                                            <h4 className="text-white font-bold">{sub.name}</h4>
                                            <p className="text-xs text-gray-500 flex gap-2">
                                                <span className="bg-white/10 px-1.5 rounded text-gray-300">{sub.category}</span>
                                                <span>Renueva: {sub.renewalDate}</span>
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <p className="text-white font-mono font-bold">{formatCurrency(sub.cost)}</p>
                                            <p className="text-[10px] text-gray-500 uppercase">{sub.cycle === 'monthly' ? 'Mes' : 'Año'}</p>
                                        </div>
                                        <button
                                            onClick={() => removeSubscription(sub.id)}
                                            className="p-2 text-gray-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CashFlowDashboard;
