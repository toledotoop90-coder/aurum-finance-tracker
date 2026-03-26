import React, { useState } from 'react';
import { X, Save, Trash2 } from 'lucide-react';

const EditAssetDialog = ({ isOpen, onClose, asset, onSave, onDelete }) => {
    const [formData, setFormData] = useState({
        id: asset?.id || 0,
        title: asset?.title || '',
        value: asset?.value || 0,
        originalValue: asset?.originalValue || 0, // Valor de compra
        acquisitionDate: asset?.acquisitionDate || new Date().toISOString().split('T')[0], // Fecha de compra
        maturityDate: asset?.maturityDate || '', // Fecha de término (opcional)
        expectedReturn: asset?.expectedReturn || 8, // Retorno anual esperado (%)
        change: asset?.change || 0,
        changePercent: asset?.changePercent || 0,
        type: asset?.type || 'asset',
        category: asset?.category || '',
        details: asset?.details || '',
    });

    const [showBenchmarks, setShowBenchmarks] = useState(false);

    React.useEffect(() => {
        if (isOpen) {
            setFormData({
                id: asset?.id || Date.now(),
                title: asset?.title || '',
                value: asset?.value || 0,
                originalValue: asset?.originalValue || 0,
                acquisitionDate: asset?.acquisitionDate || new Date().toISOString().split('T')[0],
                maturityDate: asset?.maturityDate || '',
                expectedReturn: asset?.expectedReturn || 8,
                change: asset?.change || 0,
                changePercent: asset?.changePercent || 0,
                type: asset?.type || 'asset',
                category: asset?.category || '',
                details: asset?.details || '',
            });
        }
    }, [isOpen, asset]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => {
            const newData = {
                ...prev,
                [name]: name === 'value' || name === 'change' || name === 'changePercent' || name === 'originalValue' || name === 'expectedReturn' ? Number(value) : value
            };

            // Auto-calculate Change logic
            // If we are changing 'value' (Current) or 'originalValue' (Purchase), we auto-update the Change fields
            if (name === 'value' || name === 'originalValue') {
                const currentVal = name === 'value' ? Number(value) : prev.value;
                const originalVal = name === 'originalValue' ? Number(value) : prev.originalValue;

                if (currentVal && originalVal) {
                    const diff = currentVal - originalVal;
                    newData.change = diff;
                    newData.changePercent = Number(((diff / originalVal) * 100).toFixed(2));
                }
            }

            return newData;
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-aurum-black border border-aurum-gold/30 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-fade-in mx-auto max-h-[90vh] overflow-y-auto custom-scrollbar">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
                >
                    <X size={20} />
                </button>

                <h3 className="text-xl font-bold text-white mb-6">
                    {asset ? 'Editar Activo' : 'Nuevo Activo'}
                </h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Nombre</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            className="w-full bg-aurum-dark border border-aurum-gray rounded-lg px-4 py-2 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                            placeholder="Ej. Inversiones"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Valor Total ($)</label>
                            <input
                                type="number"
                                name="value"
                                value={formData.value}
                                onChange={handleChange}
                                className="w-full bg-aurum-dark border border-aurum-gray rounded-lg px-4 py-2 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                                placeholder="0.00"
                                step="100"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Tipo</label>
                            <select
                                name="type"
                                value={formData.type}
                                onChange={handleChange}
                                className="w-full bg-aurum-dark border border-aurum-gray rounded-lg px-4 py-2 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                            >
                                <option value="asset">Activo</option>
                                <option value="liability">Pasivo (Deuda)</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 bg-white/5 p-3 rounded-xl border border-white/5 relative">
                        <div className="col-span-2 text-[10px] text-aurum-gold uppercase tracking-wider font-bold mb-1">Datos Históricos & Proyección</div>
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Valor Original</label>
                            <input
                                type="number"
                                name="originalValue"
                                value={formData.originalValue}
                                onChange={handleChange}
                                className="w-full bg-aurum-black border border-aurum-gray rounded-lg px-2 py-1.5 text-white text-sm focus:border-aurum-gold focus:outline-none"
                                placeholder="0.00"
                            />
                        </div>
                        <div className="relative">
                            <label className="block text-xs font-medium text-gray-400 mb-1 flex justify-between">
                                Retorno (%)
                                <button type="button" onClick={() => setShowBenchmarks(!showBenchmarks)} className="text-aurum-gold hover:underline text-[10px]">
                                    {showBenchmarks ? 'Ocultar' : 'Ayuda'}
                                </button>
                            </label>
                            <input
                                type="number"
                                name="expectedReturn"
                                value={formData.expectedReturn}
                                onChange={handleChange}
                                className="w-full bg-aurum-black border border-aurum-gray rounded-lg px-2 py-1.5 text-white text-sm focus:border-aurum-gold focus:outline-none"
                                placeholder="8.0"
                                step="0.1"
                            />
                            {showBenchmarks && (
                                <div className="absolute top-full right-0 z-50 w-48 bg-aurum-dark border border-aurum-gold/20 rounded-lg shadow-xl p-2 mt-1 text-[10px]">
                                    <div className="font-bold text-gray-300 mb-1 border-b border-gray-700 pb-1">Referencias Anuales:</div>
                                    <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-gray-400">
                                        <span>Cetes/Bonos:</span> <span className="text-right text-white">~10%</span>
                                        <span>Bienes Raíces:</span> <span className="text-right text-white">~8%</span>
                                        <span>SP500/Bolsa:</span> <span className="text-right text-white">~10%</span>
                                        <span>Crypto:</span> <span className="text-right text-white">~15%+</span>
                                        <span>Oro/Metales:</span> <span className="text-right text-white">~4%</span>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Fecha Compra</label>
                            <input
                                type="date"
                                name="acquisitionDate"
                                value={formData.acquisitionDate}
                                onChange={handleChange}
                                className="w-full bg-aurum-black border border-aurum-gray rounded-lg px-2 py-1.5 text-white text-sm focus:border-aurum-gold focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Fecha Término</label>
                            <input
                                type="date"
                                name="maturityDate"
                                value={formData.maturityDate || ''}
                                onChange={handleChange}
                                className="w-full bg-aurum-black border border-aurum-gray rounded-lg px-2 py-1.5 text-white text-sm focus:border-aurum-gold focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Categoría</label>
                        <select
                            name="category"
                            value={formData.category || (formData.type === 'liability' ? 'credit_card' : 'investment')}
                            onChange={handleChange}
                            className="w-full bg-aurum-dark border border-aurum-gray rounded-lg px-4 py-2 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                        >
                            {formData.type === 'asset' ? (
                                <>
                                    <option value="investment">Inversiones</option>
                                    <option value="cash">Efectivo / Banco</option>
                                    <option value="real_estate">Bienes Raíces</option>
                                    <option value="crypto">Criptomonedas</option>
                                    <option value="business">Negocios</option>
                                    <option value="ppr">PPR / Retiro</option>
                                    <option value="other">Otro</option>
                                </>
                            ) : (
                                <>
                                    <option value="credit_card">Tarjeta de Crédito</option>
                                    <option value="loan">Préstamo Personal</option>
                                    <option value="mortgage">Hipoteca</option>
                                    <option value="automotive">Crédito Automotriz</option>
                                    <option value="other">Otro</option>
                                </>
                            )}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Cambio ($)</label>
                            <input
                                type="number"
                                name="change"
                                value={formData.change}
                                onChange={handleChange}
                                className="w-full bg-aurum-dark border border-aurum-gray rounded-lg px-4 py-2 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                                placeholder="0.00"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Cambio (%)</label>
                            <input
                                type="number"
                                name="changePercent"
                                value={formData.changePercent}
                                onChange={handleChange}
                                className="w-full bg-aurum-dark border border-aurum-gray rounded-lg px-4 py-2 text-white focus:border-aurum-gold focus:outline-none transition-colors"
                                placeholder="0.00"
                                step="0.01"
                            />
                        </div>
                    </div>

                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 text-xs text-blue-200/80 flex gap-2 items-start">
                        <div className="mt-0.5">ℹ️</div>
                        <div className="space-y-1">
                            <p><span className="font-bold text-blue-300">Cambio ($):</span> Ganancia o pérdida neta en dinero desde la compra.</p>
                            <p><span className="font-bold text-blue-300">Cambio (%):</span> Rendimiento relativo de tu inversión.</p>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">Detalles / Comentarios</label>
                        <textarea
                            name="details"
                            value={formData.details}
                            onChange={handleChange}
                            rows={3}
                            className="w-full bg-aurum-dark border border-aurum-gray rounded-lg px-4 py-2 text-white focus:border-aurum-gold focus:outline-none transition-colors resize-none"
                            placeholder="Notas adicionales..."
                        />
                    </div>

                    <div className="pt-4 flex gap-3">
                        {asset && (
                            <button
                                type="button"
                                onClick={() => onDelete(asset.id)}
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
                            Guardar Cambios
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditAssetDialog;
