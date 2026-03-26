import React, { useState } from 'react';
import { CreditCard, Calendar, Trash2, Plus, Bell } from 'lucide-react';
import SmartInput from '../inputs/SmartInput';
import { useFinance } from '../../lib/financeContext';

const SubscriptionManager = () => {
    const { subscriptions, addSubscription, removeSubscription } = useFinance();
    const [isAdding, setIsAdding] = useState(false);
    const [newSub, setNewSub] = useState({ name: '', amount: '', cycle: 'Mensual', nextDate: '' });

    const handleAdd = (e) => {
        e.preventDefault();
        addSubscription({ ...newSub, amount: parseFloat(newSub.amount) });
        setIsAdding(false);
        setNewSub({ name: '', amount: '', cycle: 'Mensual', nextDate: '' });
    };

    const totalMonthly = subscriptions.reduce((sum, s) => sum + s.amount, 0);
    const totalYearly = totalMonthly * 12;

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount);
    };

    return (
        <div className="space-y-8 animate-fade-in text-white">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
                        <span className="w-2 h-8 bg-gradient-to-b from-purple-400 to-purple-600 rounded-full"></span>
                        SaaS Killer
                    </h2>
                    <p className="text-gray-400">Gestión de gastos recurrentes y suscripciones.</p>
                </div>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={18} /> Nueva Suscripción
                </button>
            </div>

            {/* SUMMARY CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-panel p-6 bg-purple-900/10 border-purple-500/30">
                    <p className="text-sm text-purple-300 uppercase tracking-widest font-bold mb-2">Gasto Mensual Fijo</p>
                    <p className="text-4xl font-bold font-mono text-white">{formatCurrency(totalMonthly)}</p>
                </div>
                <div className="glass-panel p-6 bg-purple-900/10 border-purple-500/30">
                    <p className="text-sm text-purple-300 uppercase tracking-widest font-bold mb-2">Proyección Anual</p>
                    <p className="text-4xl font-bold font-mono text-white">{formatCurrency(totalYearly)}</p>
                </div>
            </div>

            {/* FORM */}
            {isAdding && (
                <div className="glass-panel p-6 border-aurum-gold/50">
                    <h3 className="text-lg font-bold mb-4">Agregar Suscripción</h3>
                    <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                        <SmartInput label="Servicio" value={newSub.name} onChange={e => setNewSub({ ...newSub, name: e.target.value })} placeholder="Netflix, Adobe..." />
                        <SmartInput label="Costo" type="number" value={newSub.amount} onChange={e => setNewSub({ ...newSub, amount: e.target.value })} placeholder="0.00" />
                        <SmartInput label="Próximo Pago" type="date" value={newSub.nextDate} onChange={e => setNewSub({ ...newSub, nextDate: e.target.value })} />
                        <button type="submit" className="bg-aurum-gold text-black font-bold h-12 rounded-lg hover:bg-yellow-400 transition-colors">
                            Guardar
                        </button>
                    </form>
                </div>
            )}

            {/* LIST */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {subscriptions.map(sub => (
                    <div key={sub.id} className="glass-panel p-6 relative group hover:border-aurum-gold/50 transition-all">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-gray-800 rounded-xl">
                                <CreditCard size={24} className="text-purple-400" />
                            </div>
                            <button
                                onClick={() => removeSubscription(sub.id)}
                                className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-1">{sub.name}</h3>
                        <p className="text-sm text-gray-400 mb-6">{sub.cycle}</p>

                        <div className="flex justify-between items-end border-t border-gray-800 pt-4">
                            <div>
                                <p className="text-xs text-gray-500 flex items-center gap-1 mb-1">
                                    <Calendar size={12} /> Próx. cargo
                                </p>
                                <p className="text-sm text-gray-300 font-mono">{sub.nextDate}</p>
                            </div>
                            <p className="text-2xl font-bold font-mono text-purple-300">{formatCurrency(sub.amount)}</p>
                        </div>

                        <div className="absolute top-4 right-4 animate-pulse" title="Renovación Prox">
                            <Bell size={14} className="text-orange-400" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SubscriptionManager;
