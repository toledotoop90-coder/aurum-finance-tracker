import React, { useState, useEffect } from 'react';
import { X, Save, Trash2 } from 'lucide-react';

const EditBudgetDialog = ({ isOpen, onClose, budgetItem, onSave, onDelete }) => {
    const [formData, setFormData] = useState({
        id: 0,
        category: '',
        budget: 0,
        actual: 0
    });

    useEffect(() => {
        if (isOpen) {
            setFormData({
                id: budgetItem?.id || 0,
                category: budgetItem?.category || '',
                budget: budgetItem?.budget || 0,
                actual: budgetItem?.actual || 0
            });
        }
    }, [isOpen, budgetItem]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'budget' || name === 'actual' ? Number(value) : value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-aurum-black border border-aurum-gold/30 rounded-2xl w-full max-w-sm p-6 shadow-2xl animate-fade-in mx-auto">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
                >
                    <X size={20} />
                </button>

                <h3 className="text-xl font-bold text-white mb-6">
                    {budgetItem ? 'Editar Presupuesto' : 'Nuevo Rubro'}
                </h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Categoría</label>
                        <input
                            type="text"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            className="w-full bg-aurum-dark border border-aurum-gray rounded-lg px-4 py-2 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                            placeholder="Ej. Comida"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Presupuesto ($)</label>
                            <input
                                type="number"
                                name="budget"
                                value={formData.budget}
                                onChange={handleChange}
                                className="w-full bg-aurum-dark border border-aurum-gray rounded-lg px-4 py-2 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                                placeholder="0.00"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Real ($)</label>
                            <input
                                type="number"
                                name="actual"
                                value={formData.actual}
                                onChange={handleChange}
                                className="w-full bg-aurum-dark border border-aurum-gray rounded-lg px-4 py-2 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                                placeholder="0.00"
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                        {budgetItem && (
                            <button
                                type="button"
                                onClick={() => onDelete(budgetItem.id)}
                                className="px-4 py-2 bg-red-500/10 text-red-500 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition-all flex items-center justify-center"
                            >
                                <Trash2 size={18} />
                            </button>
                        )}
                        <button
                            type="submit"
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-aurum-gold text-black font-bold rounded-lg hover:bg-white transition-all shadow-[0_0_15px_rgba(212,175,55,0.3)]"
                        >
                            <Save size={18} />
                            Guardar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditBudgetDialog;
