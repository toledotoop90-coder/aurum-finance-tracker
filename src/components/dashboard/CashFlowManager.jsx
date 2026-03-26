import React, { useState } from 'react';
import { useStore } from '../../lib/store';
import { Plus, Trash2, Edit2, X, Save, ArrowUpRight, ArrowDownRight, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CashFlowManager = ({ isOpen, onClose }) => {
    const {
        personalTransactions, addPersonalTransaction, updatePersonalTransaction, removePersonalTransaction,
        personalBudget, updatePersonalBudget,
        isPrivacyMode
    } = useStore();

    const [activeTab, setActiveTab] = useState('budget'); // 'budget', 'transactions', 'saas'
    const [searchTerm, setSearchTerm] = useState('');
    const [editingTxId, setEditingTxId] = useState(null);
    const [editingBudgetId, setEditingBudgetId] = useState(null);

    // Transaction Form
    const [txFormData, setTxFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        description: '',
        amount: '',
        type: 'expense',
        category: 'General'
    });

    // Budget Form
    const [budgetFormData, setBudgetFormData] = useState({
        category: '',
        budget: 0,
        icon: 'Wallet'
    });

    const resetForms = () => {
        setTxFormData({
            date: new Date().toISOString().split('T')[0],
            description: '',
            amount: '',
            type: 'expense',
            category: 'General'
        });
        setBudgetFormData({ category: '', budget: 0, icon: 'Wallet' });
        setEditingTxId(null);
        setEditingBudgetId(null);
    };

    const handleEditTx = (tx) => {
        setEditingTxId(tx.id);
        setTxFormData(tx);
        setActiveTab('transactions');
    };

    const handleEditBudget = (item) => {
        setEditingBudgetId(item.id);
        setBudgetFormData(item);
    };

    const handleSaveTx = (e) => {
        e.preventDefault();
        const payload = { ...txFormData, amount: Number(txFormData.amount) };
        if (editingTxId) updatePersonalTransaction({ ...payload, id: editingTxId });
        else addPersonalTransaction(payload);
        resetForms();
    };

    const handleSaveBudget = (e) => {
        e.preventDefault();
        if (editingBudgetId) {
            updatePersonalBudget({ ...budgetFormData, id: editingBudgetId, budget: Number(budgetFormData.budget) });
        }
        setEditingBudgetId(null);
    };

    const formatCurrency = (val) => {
        if (isPrivacyMode) return '••••';
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
    };

    // Calculate Budget Stats
    const totalBudget = personalBudget.reduce((acc, item) => acc + item.budget, 0);
    const totalSpent = personalBudget.reduce((acc, item) => acc + item.actual, 0);

    // Mock Data for Donut
    const budgetChartData = personalBudget.map(b => ({ name: b.category, value: b.actual, fill: b.color }));

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        onClick={onClose}
                    />
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 20 }}
                        className="relative bg-aurum-black border border-aurum-gray rounded-2xl w-full max-w-6xl p-6 shadow-2xl overflow-hidden flex flex-col h-[85vh]"
                    >
                        {/* Header & Tabs */}
                        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4 border-b border-gray-800 pb-4">
                            <div>
                                <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                                    Cash Flow <span className="text-aurum-gold">Manager</span>
                                </h3>
                                <p className="text-gray-400 text-sm">Control inteligente de gastos y presupuestos.</p>
                            </div>

                            <div className="flex bg-aurum-dark p-1 rounded-xl border border-aurum-gray/50">
                                {['budget', 'transactions', 'saas'].map(tab => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === tab ? 'bg-aurum-gold text-black shadow-lg' : 'text-gray-400 hover:text-white'}`}
                                    >
                                        {tab === 'budget' && 'Presupuesto'}
                                        {tab === 'transactions' && 'Transacciones'}
                                        {tab === 'saas' && 'SaaS Killer'}
                                    </button>
                                ))}
                            </div>

                            <button onClick={onClose} className="p-2 text-gray-500 hover:text-white transition-colors absolute top-4 right-4 md:static">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar p-2">

                            {/* TAB: PRESUPUESTO (BUDGET) */}
                            {activeTab === 'budget' && (
                                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full">
                                    {/* Left: Summary */}
                                    <div className="lg:col-span-1 bg-aurum-dark/50 p-6 rounded-2xl border border-aurum-gray/30 flex flex-col justify-center items-center relative">
                                        <h4 className="text-white font-bold mb-8 absolute top-6 left-6">Resumen Mensual</h4>
                                        <div className="relative w-48 h-48 flex items-center justify-center">
                                            {/* Simple CSS Donut for now or Recharts if available */}
                                            <div className="w-full h-full rounded-full border-[12px] border-gray-800 relative">
                                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                                    <span className="text-gray-500 text-xs uppercase tracking-widest">Gastado</span>
                                                    <span className="text-3xl font-bold text-white tracking-tighter">{formatCurrency(totalSpent)}</span>
                                                </div>
                                            </div>
                                            {/* Progress segment simulation */}
                                            <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                                <circle cx="50" cy="50" r="44" stroke="#D4AF37" strokeWidth="8" fill="none" strokeDasharray={`${(totalSpent / totalBudget) * 276} 276`} />
                                            </svg>
                                        </div>
                                        <div className="w-full mt-8 space-y-3">
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-400">Presupuesto Total</span>
                                                <span className="text-white font-bold">{formatCurrency(totalBudget)}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-400">Restante</span>
                                                <span className={`font-bold ${totalBudget - totalSpent >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                                    {formatCurrency(totalBudget - totalSpent)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right: Cards Grid */}
                                    <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4 content-start">
                                        {personalBudget.map(item => {
                                            const percent = (item.actual / item.budget) * 100;
                                            const isEditing = editingBudgetId === item.id;
                                            const isOver = item.actual > item.budget;

                                            return (
                                                <div key={item.id} className="bg-white/5 border border-white/5 rounded-2xl p-5 hover:border-aurum-gold/30 transition-all group relative">
                                                    {isEditing ? (
                                                        <form onSubmit={handleSaveBudget} className="space-y-3">
                                                            <input
                                                                value={budgetFormData.category}
                                                                onChange={e => setBudgetFormData({ ...budgetFormData, category: e.target.value })}
                                                                className="w-full bg-black/50 border border-aurum-gold rounded px-2 py-1 text-white text-sm"
                                                            />
                                                            <input
                                                                type="number"
                                                                value={budgetFormData.budget}
                                                                onChange={e => setBudgetFormData({ ...budgetFormData, budget: e.target.value })}
                                                                className="w-full bg-black/50 border border-aurum-gold rounded px-2 py-1 text-white text-sm"
                                                            />
                                                            <div className="flex gap-2 justify-end">
                                                                <button type="button" onClick={() => setEditingBudgetId(null)} className="text-xs text-gray-400">Cancelar</button>
                                                                <button type="submit" className="text-xs text-aurum-gold font-bold">Guardar</button>
                                                            </div>
                                                        </form>
                                                    ) : (
                                                        <>
                                                            <div className="flex justify-between items-start mb-3">
                                                                <div className="flex items-center gap-3">
                                                                    <div className="p-2 bg-white/5 rounded-lg text-gray-300">
                                                                        <Edit2 size={16} className="text-current" />
                                                                    </div>
                                                                    <div>
                                                                        <h4 className="font-bold text-white">{item.category}</h4>
                                                                        <p className="text-xs text-gray-500">{percent.toFixed(0)}% usado</p>
                                                                    </div>
                                                                </div>
                                                                <div className="text-right">
                                                                    <p className="font-bold text-white">{formatCurrency(item.actual)}</p>
                                                                    <p className="text-xs text-gray-500">de {formatCurrency(item.budget)}</p>
                                                                </div>
                                                            </div>

                                                            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden mb-3">
                                                                <div
                                                                    className={`h-full rounded-full ${isOver ? 'bg-red-500' : 'bg-aurum-gold'}`}
                                                                    style={{ width: `${Math.min(percent, 100)}%` }}
                                                                />
                                                            </div>

                                                            {isOver ? (
                                                                <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 px-3 py-2 rounded-lg border border-red-500/20">
                                                                    <ArrowDownRight size={14} />
                                                                    Excedido por {formatCurrency(item.actual - item.budget)}
                                                                </div>
                                                            ) : (
                                                                <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-lg border border-emerald-500/20">
                                                                    <ArrowUpRight size={14} />
                                                                    Seguro para gastar: {formatCurrency(item.budget - item.actual)}
                                                                </div>
                                                            )}

                                                            {/* EDIT PENCIL */}
                                                            <button
                                                                onClick={() => handleEditBudget(item)}
                                                                className="absolute top-4 right-4 p-2 text-gray-500 hover:text-aurum-gold hover:bg-white/5 rounded-full transition-all"
                                                                title="Editar Presupuesto"
                                                            >
                                                                <Edit2 size={16} />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* TAB: TRANSACTIONS (Reuse previous code) */}
                            {activeTab === 'transactions' && (
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    {/* Left: Input Form (Reuse logic) */}
                                    <div className="lg:col-span-1 bg-aurum-dark/50 p-6 rounded-xl border border-aurum-gray/30 h-fit">
                                        <h4 className="text-lg font-bold text-white mb-4 border-b border-gray-700 pb-2">
                                            {editingTxId ? 'Editar Concepto' : 'Nuevo Concepto'}
                                        </h4>
                                        <form onSubmit={handleSaveTx} className="space-y-4">
                                            {/* Simplified Form for brevity in this replace, assume reusing previous inputs but mapped to txFormData */}
                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Concepto</label>
                                                <input
                                                    type="text"
                                                    value={txFormData.description}
                                                    onChange={(e) => setTxFormData({ ...txFormData, description: e.target.value })}
                                                    className="w-full bg-aurum-dark border border-aurum-gray rounded-lg px-4 py-2 text-white focus:border-aurum-gold focus:outline-none"
                                                    placeholder="Ej. Nómina..."
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Monto ($)</label>
                                                <input
                                                    type="number"
                                                    value={txFormData.amount}
                                                    onChange={(e) => setTxFormData({ ...txFormData, amount: e.target.value })}
                                                    className="w-full bg-aurum-dark border border-aurum-gray rounded-lg px-4 py-2 text-white focus:border-aurum-gold focus:outline-none"
                                                />
                                            </div>
                                            <div className="flex gap-2 p-1 bg-aurum-dark border border-aurum-gray rounded-lg">
                                                <button type="button" onClick={() => setTxFormData({ ...txFormData, type: 'income' })} className={`flex-1 py-1 text-xs font-bold rounded ${txFormData.type === 'income' ? 'bg-emerald-500/20 text-emerald-500' : 'text-gray-400'}`}>Ingreso</button>
                                                <button type="button" onClick={() => setTxFormData({ ...txFormData, type: 'expense' })} className={`flex-1 py-1 text-xs font-bold rounded ${txFormData.type === 'expense' ? 'bg-red-500/20 text-red-500' : 'text-gray-400'}`}>Gasto</button>
                                            </div>
                                            <button type="submit" className="w-full py-3 bg-aurum-gold text-black font-bold rounded-xl mt-2 hover:bg-white transition-colors">
                                                {editingTxId ? 'Actualizar' : 'Agregar'}
                                            </button>
                                        </form>
                                    </div>

                                    {/* Right: List */}
                                    <div className="lg:col-span-2 space-y-2">
                                        {personalTransactions.slice().reverse().map(tx => (
                                            <div key={tx.id} className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/5 hover:border-aurum-gold/20 cursor-pointer" onClick={() => handleEditTx(tx)}>
                                                <div className="flex items-center gap-3">
                                                    <div className={`p-2 rounded-full ${tx.type === 'income' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                                                        {tx.type === 'income' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                                                    </div>
                                                    <div>
                                                        <p className="text-white font-medium text-sm">{tx.description}</p>
                                                        <p className="text-xs text-gray-500">{tx.date}</p>
                                                    </div>
                                                </div>
                                                <span className={`font-mono font-bold ${tx.type === 'income' ? 'text-emerald-400' : 'text-white'}`}>{formatCurrency(tx.amount)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* TAB: SAAS (Placeholder) */}
                            {activeTab === 'saas' && (
                                <div className="flex items-center justify-center h-full text-gray-500">
                                    <p>SaaS Killer (Gestor de Suscripciones) próximamente...</p>
                                </div>
                            )}

                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default CashFlowManager;
