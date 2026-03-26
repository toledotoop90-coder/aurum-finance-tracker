import React, { useState, useEffect } from 'react';
import { useFinance } from '../../lib/financeContext';
import { X } from 'lucide-react';

const ProductForm = ({ onClose, initialData = null }) => {
    const { addProduct, updateProduct } = useFinance();

    // Default form state
    const [formData, setFormData] = useState({
        name: '',
        sku: '',
        cost: '',
        price: '',
        stock: '',
        minStock: ''
    });

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        }
    }, [initialData]);

    const handleSubmit = (e) => {
        e.preventDefault();

        const finalData = {
            ...formData,
            cost: Number(formData.cost),
            price: Number(formData.price),
            stock: Number(formData.stock),
            minStock: Number(formData.minStock)
        };

        if (initialData) {
            updateProduct(finalData);
        } else {
            addProduct(finalData);
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="glass-panel w-full max-w-lg border-aurum-gold/30 animate-scale-up relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                >
                    <X size={24} />
                </button>

                <h2 className="text-2xl font-bold text-white mb-6 border-b border-gray-700 pb-2">
                    {initialData ? 'Editar Producto' : 'Nuevo Producto'}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs text-gray-400">SKU (Código)</label>
                            <input
                                type="text"
                                required
                                value={formData.sku}
                                onChange={e => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                                className="w-full bg-black/40 border border-gray-700 rounded p-2 text-white focus:border-aurum-gold outline-none font-mono"
                                placeholder="PROD-001"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs text-gray-400">Nombre del Producto</label>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-black/40 border border-gray-700 rounded p-2 text-white focus:border-aurum-gold outline-none"
                                placeholder="Ej. Creatina 500g"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 bg-white/5 p-4 rounded-lg">
                        <div className="space-y-1">
                            <label className="text-xs text-gray-400">Costo Unitario (MXN)</label>
                            <input
                                type="number"
                                required
                                min="0"
                                value={formData.cost}
                                onChange={e => setFormData({ ...formData, cost: e.target.value })}
                                className="w-full bg-black/40 border border-gray-700 rounded p-2 text-white focus:border-aurum-gold outline-none font-mono"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs text-aurum-gold">Precio Venta (MXN)</label>
                            <input
                                type="number"
                                required
                                min="0"
                                value={formData.price}
                                onChange={e => setFormData({ ...formData, price: e.target.value })}
                                className="w-full bg-black/40 border border-aurum-gold/50 rounded p-2 text-aurum-gold font-bold focus:border-aurum-gold outline-none font-mono"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs text-gray-400">Stock Inicial</label>
                            <input
                                type="number"
                                required
                                min="0"
                                value={formData.stock}
                                onChange={e => setFormData({ ...formData, stock: e.target.value })}
                                className="w-full bg-black/40 border border-gray-700 rounded p-2 text-white focus:border-aurum-gold outline-none font-mono"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs text-red-400">Alerta Mínimo</label>
                            <input
                                type="number"
                                required
                                min="0"
                                value={formData.minStock}
                                onChange={e => setFormData({ ...formData, minStock: e.target.value })}
                                className="w-full bg-black/40 border border-red-900/50 rounded p-2 text-white focus:border-red-500 outline-none font-mono"
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 rounded-lg border border-gray-600 text-gray-400 hover:text-white transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-3 rounded-lg bg-aurum-gold text-black font-bold hover:bg-yellow-500 transition-colors shadow-lg shadow-aurum-gold/10"
                        >
                            Guardar Producto
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProductForm;
