import React, { useState } from 'react';
import { useFinance } from '../../lib/financeContext';
import { useStore } from '../../lib/store';
import { Target, AlertCircle, Coins, Info } from 'lucide-react';
import PrivacyBlur from '../common/PrivacyBlur';
import SmartInput from '../inputs/SmartInput';

const BudgetBar = ({ category, budget, spent, onUpdateBudget, description }) => {
    const percentage = Math.min((spent / budget) * 100, 100);
    const isOverBudget = spent > budget;
    const remaining = budget - spent;
    const isWarning = !isOverBudget && spent > budget * 0.9;

    return (
        <div className="glass-panel p-5 rounded-xl border border-gray-800 hover:border-aurum-gold/30 transition-all group/card relative overflow-hidden">
            {/* Background Glow Effect */}
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${isOverBudget ? 'from-red-500/10' : isWarning ? 'from-yellow-500/10' : 'from-aurum-gold/5'} to-transparent rounded-bl-full pointer-events-none transition-colors`}></div>

            <div className="flex justify-between items-start mb-4 relative z-10">
                <div>
                    <h4 className="font-bold text-white text-lg flex flex-col gap-0.5">
                        {category}
                        <span className="text-[10px] text-gray-400 font-normal tracking-wide">{description}</span>
                    </h4>
                    <p className="text-xs text-gray-400 mt-1 font-light tracking-wide">PRESUPUESTO MENSUAL</p>
                </div>
                <div className="flex flex-col items-end">
                    <div className="flex items-center gap-1">
                        <span className="text-gray-600 text-sm font-light">$</span>
                        <input
                            type="number"
                            value={budget}
                            onChange={(e) => onUpdateBudget(category, Number(e.target.value))}
                            className="w-24 bg-transparent border-b border-gray-700 hover:border-aurum-gold focus:border-aurum-gold text-right text-white font-mono font-bold outline-none transition-colors"
                        />
                    </div>
                </div>
            </div>

            <div className="relative w-full bg-gray-900 h-4 rounded-full overflow-hidden mb-4 shadow-inner border border-gray-800/50">
                {/* Striped Background Pattern */}
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(45deg,rgba(255,255,255,.15) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.15) 50%,rgba(255,255,255,.15) 75%,transparent 75%,transparent)', backgroundSize: '1rem 1rem' }}></div>
                <div
                    className={`h-full rounded-full transition-all duration-700 ease-out relative ${isOverBudget ? 'bg-gradient-to-r from-red-600 to-red-400' :
                        isWarning ? 'bg-gradient-to-r from-yellow-600 to-yellow-400' :
                            'bg-gradient-to-r from-emerald-600 to-aurum-gold'
                        }`}
                    style={{ width: `${percentage}%` }}
                >
                    {/* Shimmer Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" style={{ backgroundSize: '200% 100%' }}></div>
                </div>
            </div>

            <div className="flex justify-between items-center text-sm pt-2 border-t border-gray-800/50">
                <div className="flex flex-col">
                    <span className="text-gray-500 text-[10px] uppercase tracking-wider mb-0.5">Gastado</span>
                    <span className={`font-mono font-medium ${isOverBudget ? 'text-red-400' : 'text-gray-300'}`}>
                        <PrivacyBlur amount={spent} />
                    </span>
                </div>

                <div className="flex flex-col items-end">
                    <span className="text-gray-500 text-[10px] uppercase tracking-wider mb-0.5">Disponible</span>
                    <span className={`font-mono font-bold ${remaining < 0 ? 'text-red-500' : 'text-emerald-400'}`}>
                        <PrivacyBlur amount={remaining} />
                    </span>
                </div>
            </div>

            {isOverBudget && (
                <div className="absolute inset-0 border-2 border-red-500/20 rounded-xl pointer-events-none animate-pulse"></div>
            )}
        </div>
    );
};

const BudgetDashboard = () => {
    const { budgets, updateBudget, transactions } = useFinance();
    const { isPrivacyMode } = useStore();
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // Default current YYYY-MM

    // 1. Get all unique categories from both budgets and actual transactions
    // Removed 'Constitución' from default list
    // 1. Get all unique categories from both budgets and actual transactions
    // Removed 'Constitución' from default list
    const uniqueCategories = Array.from(new Set([
        ...Object.keys(budgets),
        ...transactions.filter(t => t.type === 'expense').map(t => t.category),
        'Operativo', 'Marketing', 'Nómina', 'Inventario', 'Constitución', 'Ventas', 'Inversión'
    ])).sort();

    // 2. Filter transactions by selected month
    const spendingByCategory = transactions
        .filter(t => t.type === 'expense' && t.date.startsWith(selectedMonth))
        .reduce((acc, t) => {
            acc[t.category] = (acc[t.category] || 0) + t.amount;
            return acc;
        }, {});

    const CATEGORY_DEFINITIONS = {
        'Operativo': 'Gastos fijos diarios: Renta, Luz, Agua, Internet y Software (SaaS).',
        'Marketing': 'Inversión en crecimiento: Meta Ads, Google Ads, Influencers y Contenido.',
        'Nómina': 'Equipo humano: Sueldos netos, IMSS, Infonavit y prestaciones.',
        'Inventario': 'Costo de ventas: Compra de producto, materias primas, envases y etiquetas.',
        'Constitución': 'Legal y Fiscal: Notario, Registro Público, Trámites SAT y Marcas (IMPI).',
        'Ventas': 'Comercial: Comisiones a vendedores, viáticos y herramientas de CRM.',
        'Inversión': 'CAPEX: Mobiliario, Equipo de Cómputo, Maquinaria y Reformas.'
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div className="glass-panel p-8 border-l-4 border-l-aurum-gold relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Target size={120} className="text-aurum-gold" />
                </div>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
                    <div>
                        <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                            <Target className="text-aurum-gold" size={32} />
                            Control Presupuestal
                        </h2>
                        <p className="text-gray-400 text-sm mt-2 max-w-lg">
                            Gestiona y monitorea el flujo de efectivo asignando límites inteligentes a cada área de tu negocio.
                        </p>
                    </div>
                    <div className="bg-aurum-black/50 p-1.5 rounded-lg border border-gray-700 flex items-center shadow-lg">
                        <span className="text-gray-400 text-xs px-3 font-medium uppercase tracking-wider">Periodo:</span>
                        <input
                            type="month"
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            className="bg-transparent text-white border-none outline-none text-sm font-bold cursor-pointer hover:text-aurum-gold transition-colors"
                        />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {uniqueCategories.map(cat => (
                    <BudgetBar
                        key={cat}
                        category={cat}
                        description={CATEGORY_DEFINITIONS[cat]}
                        budget={budgets[cat] || 0} // Default 0 si no existe
                        spent={spendingByCategory[cat] || 0}
                        onUpdateBudget={updateBudget}
                    />
                ))}
            </div>

            <div className="glass-panel p-6 mt-6 border border-gray-800/50">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2 border-b border-gray-800 pb-2">
                    <AlertCircle className="text-orange-400" size={18} />
                    Centro de Notificaciones y Alertas
                </h3>
                <div className="space-y-3">
                    {Object.keys(budgets).map(cat => {
                        const spent = spendingByCategory[cat] || 0;
                        const budget = budgets[cat];
                        if (budget > 0 && spent > budget) {
                            return (
                                <div key={cat} className="p-4 bg-red-500/10 border-l-4 border-red-500 rounded-r-lg flex items-center justify-between group hover:bg-red-500/20 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-red-500/20 p-2 rounded-full text-red-400">
                                            <AlertCircle size={20} />
                                        </div>
                                        <div>
                                            <span className="text-red-200 font-bold block">{cat}</span>
                                            <span className="text-red-400/80 text-xs">Presupuesto excedido</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-red-300 font-mono font-bold block">- <PrivacyBlur amount={spent - budget} /></span>
                                        <span className="text-[10px] text-red-500 uppercase tracking-wider font-bold">Sobregiro</span>
                                    </div>
                                </div>
                            );
                        }
                        if (budget > 0 && spent > budget * 0.9) {
                            return (
                                <div key={cat} className="p-4 bg-yellow-500/10 border-l-4 border-yellow-500 rounded-r-lg flex items-center justify-between group hover:bg-yellow-500/20 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-yellow-500/20 p-2 rounded-full text-yellow-400">
                                            <Coins size={20} />
                                        </div>
                                        <div>
                                            <span className="text-yellow-200 font-bold block">{cat}</span>
                                            <span className="text-yellow-400/80 text-xs text-yellow-500/70">Cerca del límite</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-yellow-300 font-mono font-bold block"><PrivacyBlur amount={budget - spent} /></span>
                                        <span className="text-[10px] text-yellow-500 uppercase tracking-wider font-bold">Restante</span>
                                    </div>
                                </div>
                            );
                        }
                        return null;
                    })}
                    {Object.keys(budgets).every(cat => (spendingByCategory[cat] || 0) <= budgets[cat]) && (
                        <div className="flex items-center justify-center p-8 text-center bg-gray-900/30 rounded-xl border border-dashed border-gray-700">
                            <div>
                                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-500/20 text-green-400 mb-3">
                                    <Coins size={24} />
                                </div>
                                <p className="text-gray-400 text-sm">Finanzas saludables. No hay alertas de sobregiro activas.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BudgetDashboard;
