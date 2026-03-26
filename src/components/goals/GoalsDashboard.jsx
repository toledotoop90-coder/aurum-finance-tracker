import React, { useState } from 'react';
import { useStore } from '../../lib/store';
import { Plus, Target, Plane, Home, Shield, Car, Heart, Trash2, Edit2, X, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const GoalIcon = ({ icon, className }) => {
    switch (icon) {
        case 'Home': return <Home className={className} />;
        case 'Plane': return <Plane className={className} />;
        case 'Shield': return <Shield className={className} />;
        case 'Car': return <Car className={className} />;
        case 'Heart': return <Heart className={className} />;
        default: return <Target className={className} />;
    }
};

const GoalsDashboard = () => {
    const { lifeGoals, addLifeGoal, updateLifeGoal, removeLifeGoal, isPrivacyMode, personalAssets } = useStore();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingGoal, setEditingGoal] = useState(null);

    const [formData, setFormData] = useState({
        title: '',
        targetAmount: 0,
        currentAmount: 0,
        deadline: '',
        icon: 'Target'
    });

    const handleOpenDialog = (goal = null) => {
        if (goal) {
            setEditingGoal(goal);
            setFormData(goal);
        } else {
            setEditingGoal(null);
            setFormData({
                title: '',
                targetAmount: 0,
                currentAmount: 0,
                deadline: '',
                icon: 'Target',
                linkedAssetId: null
            });
        }
        setIsDialogOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingGoal) {
            updateLifeGoal({ ...formData, id: editingGoal.id });
        } else {
            addLifeGoal(formData);
        }
        setIsDialogOpen(false);
    };

    const formatCurrency = (val) => {
        if (isPrivacyMode) return '••••••';
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
    };

    return (
        <div className="space-y-8 animate-fade-in relative min-h-screen">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2">Metas de Vida</h2>
                    <p className="text-gray-400">Define tus objetivos y visualiza tu progreso.</p>
                </div>
                <button
                    onClick={() => handleOpenDialog()}
                    className="flex items-center gap-2 px-6 py-3 bg-aurum-gold text-black font-bold rounded-xl hover:bg-white transition-all shadow-lg shadow-aurum-gold/20"
                >
                    <Plus size={20} /> Nueva Meta
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {lifeGoals.map((goal) => {
                    const progress = (goal.currentAmount / goal.targetAmount) * 100;
                    return (
                        <motion.div
                            layout
                            key={goal.id}
                            className="bg-aurum-black/50 border border-aurum-gray/50 p-6 rounded-2xl hover:border-aurum-gold/30 transition-all group relative"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <div className="p-4 bg-aurum-dark border border-aurum-gray rounded-xl text-aurum-gold group-hover:bg-aurum-gold group-hover:text-black transition-colors">
                                    <GoalIcon icon={goal.icon} size={24} />
                                </div>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => handleOpenDialog(goal)}
                                        className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button
                                        onClick={() => removeLifeGoal(goal.id)}
                                        className="p-2 text-red-400 hover:text-white hover:bg-red-500/20 rounded-lg"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>

                            <h3 className="text-xl font-bold text-white mb-1">{goal.title}</h3>
                            <p className="text-sm text-gray-500 mb-6">Meta: {goal.deadline}</p>

                            <div className="space-y-4">
                                <div className="flex justify-between items-end">
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Ahorrado</p>
                                        <p className="text-2xl font-bold text-white">{formatCurrency(goal.currentAmount)}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-gray-500 mb-1">Objetivo</p>
                                        <p className="text-sm font-medium text-gray-300">{formatCurrency(goal.targetAmount)}</p>
                                    </div>
                                </div>

                                <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-aurum-gold to-yellow-300 rounded-full transition-all duration-1000 ease-out"
                                        style={{ width: `${Math.min(progress, 100)}%` }}
                                    ></div>
                                </div>

                                <div className="text-right">
                                    <span className="text-xs font-bold text-aurum-gold">{progress.toFixed(1)}% Completado</span>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Dialog Overlay */}
            <AnimatePresence>
                {isDialogOpen && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                            onClick={() => setIsDialogOpen(false)}
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative bg-aurum-black border border-aurum-gold/30 rounded-2xl w-full max-w-lg p-8 shadow-2xl"
                        >
                            <button
                                onClick={() => setIsDialogOpen(false)}
                                className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
                            >
                                <X size={20} />
                            </button>

                            <h3 className="text-2xl font-bold text-white mb-6">
                                {editingGoal ? 'Editar Meta' : 'Nueva Meta de Vida'}
                            </h3>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Nombre de la Meta</label>
                                    <input
                                        type="text"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full bg-aurum-dark border border-aurum-gray rounded-xl px-4 py-3 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                                        placeholder="Ej. Casa en la Playa"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Monto Objetivo ($)</label>
                                        <input
                                            type="number"
                                            value={formData.targetAmount}
                                            onChange={(e) => setFormData({ ...formData, targetAmount: Number(e.target.value) })}
                                            className="w-full bg-aurum-dark border border-aurum-gray rounded-xl px-4 py-3 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                                            placeholder="0.00"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Ahorro Actual ($)</label>
                                        <input
                                            type="number"
                                            value={formData.currentAmount}
                                            onChange={(e) => setFormData({ ...formData, currentAmount: Number(e.target.value) })}
                                            className="w-full bg-aurum-dark border border-aurum-gray rounded-xl px-4 py-3 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Vincular con Activo (Opcional)</label>
                                        <select
                                            value={formData.linkedAssetId || ''}
                                            onChange={(e) => {
                                                const assetId = Number(e.target.value);
                                                const asset = personalAssets.find(a => a.id === assetId);
                                                setFormData({
                                                    ...formData,
                                                    linkedAssetId: assetId || null,
                                                    currentAmount: asset ? asset.value : formData.currentAmount // Auto-fill amount if linked
                                                });
                                            }}
                                            className="w-full bg-aurum-dark border border-aurum-gray rounded-xl px-4 py-3 text-white focus:border-aurum-gold focus:outline-none transition-colors appearance-none"
                                        >
                                            <option value="">-- Sin Vincular --</option>
                                            {personalAssets.filter(a => a.type === 'asset').map(asset => (
                                                <option key={asset.id} value={asset.id}>{asset.title} ({formatCurrency(asset.value)})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Fecha Límite</label>
                                        <input
                                            type="date"
                                            value={formData.deadline}
                                            onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                                            className="w-full bg-aurum-dark border border-aurum-gray rounded-xl px-4 py-3 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Icono</label>
                                        <select
                                            value={formData.icon}
                                            onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                                            className="w-full bg-aurum-dark border border-aurum-gray rounded-xl px-4 py-3 text-white focus:border-aurum-gold focus:outline-none transition-colors appearance-none"
                                        >
                                            <option value="Target">🎯 Objetivo</option>
                                            <option value="Home">🏠 Casa</option>
                                            <option value="Plane">✈️ Viaje</option>
                                            <option value="Car">🚗 Auto</option>
                                            <option value="Shield">🛡️ Fondo</option>
                                            <option value="Heart">❤️ Salud/Familia</option>
                                        </select>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-aurum-gold text-black font-bold rounded-xl hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)] mt-4"
                                >
                                    <Save size={20} />
                                    Guardar Meta
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default GoalsDashboard;
