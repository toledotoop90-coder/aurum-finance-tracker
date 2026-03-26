import React, { useState, useEffect } from 'react';
import SmartInput from './SmartInput';
import { useFinance } from '../../lib/financeContext';
import {
    Briefcase,
    Hammer,
    Users,
    Package,
    Megaphone,
    ShoppingBag,
    TrendingUp,
    ArrowUpCircle,
    ArrowDownCircle,
    FileText,
    Upload,
    CheckCircle2
} from 'lucide-react';

const RUBROS = {
    'Constitución': [
        { value: 'Notario', label: 'Honorarios Notario' },
        { value: 'Registro Público', label: 'Registro Público (RPPC)' },
        { value: 'Trámites SAT', label: 'Trámites SAT / FIEL' },
        { value: 'Marcas', label: 'Registro de Marca (IMPI)' },
        { value: 'Renta Fiscal', label: 'Domicilio Fiscal' }
    ],
    'Operativo': [
        { value: 'Renta', label: 'Renta de Oficina/Local' },
        { value: 'Luz', label: 'Energía Eléctrica (CFE)' },
        { value: 'Agua', label: 'Servicio de Agua' },
        { value: 'Internet', label: 'Internet / Telefonía' },
        { value: 'Software', label: 'Software / SaaS (Zoom, Slack, etc)' },
        { value: 'Limpieza', label: 'Insumos de Limpieza' },
        { value: 'Mantenimiento', label: 'Mantenimiento General' }
    ],
    'Nómina': [
        { value: 'Sueldos Base', label: 'Sueldos Base' },
        { value: 'Comisiones', label: 'Bonos y Comisiones' },
        { value: 'IMSS', label: 'IMSS / Infonavit' },
        { value: 'Prestaciones', label: 'Prestaciones de Ley' },
        { value: 'Finiquitos', label: 'Liquidaciones / Finiquitos' }
    ],
    'Inventario': [
        { value: 'Materia Prima', label: 'Materia Prima (Bulk)' },
        { value: 'Envases', label: 'Envases y Frascos' },
        { value: 'Etiquetas', label: 'Etiquetas y Empaque' },
        { value: 'Maquila', label: 'Servicio de Maquila' },
        { value: 'Fletes Entrada', label: 'Fletes de Insumos' }
    ],
    'Marketing': [
        { value: 'Meta Ads', label: 'Publicidad en Meta (FB/IG)' },
        { value: 'Google Ads', label: 'Publicidad en Google' },
        { value: 'Influencers', label: 'Colaboración Influencers' },
        { value: 'Creación Contenido', label: 'Producción de Contenido' },
        { value: 'Agencia', label: 'Igualada Agencia' }
    ],
    'Ventas': [
        { value: 'Comisiones Ventas', label: 'Comisiones a Vendedores' },
        { value: 'Logística', label: 'Paquetería / Envíos Cliente' },
        { value: 'Pasarelas', label: 'Comisiones Pasarela (Stripe/PayPal)' }
    ],
    'Inversión': [
        { value: 'Mobiliario', label: 'Mobiliario y Equipo' },
        { value: 'Computo', label: 'Equipo de Cómputo' },
        { value: 'Maquinaria', label: 'Maquinaria de Producción' },
        { value: 'Reformas', label: 'Adecuaciones / Reformas' },
        { value: 'Efectivo', label: 'Efectivo' },
        { value: 'Inversión Socios', label: 'Inversión de Socios' }
    ]
};

const CATEGORY_ICONS = {
    'Constitución': Briefcase,
    'Operativo': Hammer,
    'Nómina': Users,
    'Inventario': Package,
    'Marketing': Megaphone,
    'Ventas': ShoppingBag,
    'Inversión': TrendingUp
};

const TransactionForm = () => {
    const { addTransaction, updateTransaction, editingTransaction, setEditingTransaction } = useFinance();
    const [formData, setFormData] = useState({
        type: 'expense',
        category: '',
        subCategory: '',
        amount: '',
        description: '',
        isCapex: false,
        attachment: null,
    });

    useEffect(() => {
        if (editingTransaction) {
            setFormData({
                ...editingTransaction,
                subCategory: editingTransaction.subCategory || ''
            });
        } else {
            setFormData({
                type: 'expense',
                category: '',
                subCategory: '',
                amount: '',
                description: '',
                isCapex: false,
                attachment: null,
            });
        }
    }, [editingTransaction]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.amount || !formData.category) return;
        const transactionData = { ...formData, amount: parseFloat(formData.amount) };
        if (editingTransaction) updateTransaction(transactionData);
        else addTransaction(transactionData);

        setFormData({
            type: 'expense',
            category: '',
            subCategory: '',
            amount: '',
            description: '',
            isCapex: false,
            attachment: null
        });
        setEditingTransaction(null);
    };

    const handleCategoryClick = (cat) => {
        setFormData({ ...formData, category: cat, subCategory: '' });
    };

    return (
        <div className="glass-panel p-8 max-w-4xl mx-auto border-t-4 border-t-aurum-gold shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-8 flex items-center justify-between">
                <span className="flex items-center gap-3">
                    <span className="w-2 h-8 bg-gradient-to-b from-aurum-gold to-yellow-600 rounded-full"></span>
                    {editingTransaction ? 'Editar Movimiento' : 'Registrar Nuevo Movimiento'}
                </span>
                {editingTransaction && (
                    <span className="text-xs font-mono bg-blue-900/50 text-blue-300 px-3 py-1 rounded-full border border-blue-500/30">MODO EDICIÓN</span>
                )}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* 1. Tipo y Monto */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    <div className="md:col-span-4 flex rounded-xl bg-black/40 p-1 border border-gray-700">
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, type: 'expense' })}
                            className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 rounded-lg transition-all duration-300 ${formData.type === 'expense'
                                ? 'bg-gradient-to-b from-gray-800 to-gray-900 text-red-400 shadow-inner border border-red-500/30'
                                : 'text-gray-500 hover:text-gray-300'
                                }`}
                        >
                            <ArrowDownCircle size={20} />
                            <span className="text-sm font-bold tracking-wide">EGRESO</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, type: 'income' })}
                            className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 rounded-lg transition-all duration-300 ${formData.type === 'income'
                                ? 'bg-gradient-to-b from-gray-800 to-gray-900 text-green-400 shadow-inner border border-green-500/30'
                                : 'text-gray-500 hover:text-gray-300'
                                }`}
                        >
                            <ArrowUpCircle size={20} />
                            <span className="text-sm font-bold tracking-wide">INGRESO</span>
                        </button>
                    </div>

                    <div className="md:col-span-8">
                        <div className="relative">
                            <label className="absolute -top-2.5 left-4 bg-gray-900 px-2 text-xs text-aurum-gold font-bold uppercase tracking-wider">Monto</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl text-gray-500 font-light">$</span>
                                <input
                                    type="number"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                    placeholder="0.00"
                                    className="w-full bg-black/20 border border-gray-700 rounded-xl py-4 pl-10 pr-4 text-3xl font-mono text-white placeholder-gray-700 focus:border-aurum-gold focus:ring-1 focus:ring-aurum-gold outline-none transition-all"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. Selector de Categoría (Visual) */}
                <div className="space-y-3">
                    <label className="text-sm text-gray-400 font-medium uppercase tracking-wider ml-1">Categoría</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                        {Object.keys(RUBROS).map(cat => {
                            const Icon = CATEGORY_ICONS[cat] || FileText;
                            const isSelected = formData.category === cat;
                            return (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => handleCategoryClick(cat)}
                                    className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all duration-300 group ${isSelected
                                        ? 'bg-aurum-gold/10 border-aurum-gold text-aurum-gold shadow-[0_0_15px_rgba(212,175,55,0.15)]'
                                        : 'bg-black/20 border-gray-800 text-gray-500 hover:border-gray-600 hover:bg-white/5'
                                        }`}
                                >
                                    <Icon size={20} className={`transition-transform duration-300 ${isSelected ? 'scale-110' : 'group-hover:scale-110'}`} />
                                    <span className="text-[10px] font-bold uppercase tracking-tight">{cat}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* 3. Rubro y Detalles (Condicional) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-900/30 p-6 rounded-xl border border-gray-800">
                    {/* Rubro */}
                    <div>
                        {formData.category && RUBROS[formData.category] ? (
                            <div className="animate-fade-in">
                                <SmartInput
                                    label={`Rubro de ${formData.category}`}
                                    type="select"
                                    value={formData.subCategory}
                                    onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                                    options={[
                                        { value: '', label: 'Seleccionar Especificación...' },
                                        ...RUBROS[formData.category]
                                    ]}
                                />
                            </div>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-600 text-sm italic border border-dashed border-gray-700 rounded-lg p-4">
                                {formData.category ? 'No hay rubros específicos para esta categoría' : 'Selecciona una categoría arriba para ver rubros'}
                            </div>
                        )}
                    </div>

                    {/* Descripción */}
                    <div className="space-y-4">
                        <SmartInput
                            label="Descripción / Concepto"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Ej. Pago factura #1234"
                        />

                        {/* Checkbox CAPEX */}
                        {formData.type === 'expense' && (
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${formData.isCapex ? 'bg-aurum-gold border-aurum-gold' : 'border-gray-600 bg-gray-800'}`}>
                                    {formData.isCapex && <CheckCircle2 size={14} className="text-black" />}
                                </div>
                                <input
                                    type="checkbox"
                                    checked={formData.isCapex}
                                    onChange={(e) => setFormData({ ...formData, isCapex: e.target.checked })}
                                    className="hidden"
                                />
                                <span className={`text-sm transition-colors ${formData.isCapex ? 'text-aurum-gold font-medium' : 'text-gray-400 group-hover:text-gray-300'}`}>Es Inversión (CAPEX)</span>
                            </label>
                        )}
                    </div>
                </div>

                {/* 4. Footer y Submit */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-800">
                    <label className="cursor-pointer flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm">
                        <Upload size={16} />
                        <span className="underline decoration-dotted">{formData.attachment ? `Archivo: ${formData.attachment}` : 'Adjuntar Comprobante'}</span>
                        <input
                            type="file"
                            className="hidden"
                            onChange={(e) => e.target.files[0] && setFormData({ ...formData, attachment: e.target.files[0].name })}
                        />
                    </label>

                    <div className="flex gap-4">
                        {editingTransaction && (
                            <button
                                type="button"
                                onClick={() => setEditingTransaction(null)}
                                className="px-6 py-2 text-gray-400 hover:text-white transition-colors"
                            >
                                Cancelar
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={!formData.amount || !formData.category}
                            className={`px-8 py-3 rounded-lg font-bold text-black transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${!formData.amount || !formData.category
                                ? 'bg-gray-600'
                                : formData.type === 'income' ? 'bg-green-500 hover:bg-green-400 shadow-[0_0_20px_rgba(34,197,94,0.3)]' : 'bg-aurum-gold hover:bg-yellow-400 shadow-[0_0_20px_rgba(212,175,55,0.3)]'
                                }`}
                        >
                            {editingTransaction ? 'GUARDAR CAMBIOS' : formData.type === 'income' ? 'REGISTRAR INGRESO' : 'REGISTRAR GASTO'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default TransactionForm;
