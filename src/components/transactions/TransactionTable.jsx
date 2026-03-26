import React, { useState, useMemo } from 'react';
import { Download, Search, Paperclip, ArrowUpDown, Pencil, Trash2, Eye } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useFinance } from '../../lib/financeContext';

const TransactionTable = () => {
    const { transactions, removeTransaction, setEditingTransaction, updateTransaction } = useFinance();
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });

    // Filter and Sort
    const filteredData = useMemo(() => {
        let data = [...transactions];

        if (searchTerm) {
            data = data.filter(t =>
                t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (t.subCategory && t.subCategory.toLowerCase().includes(searchTerm.toLowerCase()))
            );
        }

        if (sortConfig.key) {
            data.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'asc' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'asc' ? 1 : -1;
                }
                return 0;
            });
        }

        return data;
    }, [transactions, searchTerm, sortConfig]);

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(filteredData.map(t => ({
            Fecha: t.date,
            Tipo: t.type === 'income' ? 'Ingreso' : 'Gasto',
            Categoria: t.category,
            Rubro: t.subCategory || '-',
            Descripcion: t.description,
            Monto: t.amount,
            Es_Capex: t.isCapex ? 'Si' : 'No',
            Adjunto: t.attachment ? 'Si' : 'No'
        })));

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Movimientos");

        // Auto-width columns
        const max_width = filteredData.reduce((w, r) => Math.max(w, r.description.length), 10);
        worksheet["!cols"] = [{ wch: 12 }, { wch: 10 }, { wch: 15 }, { wch: 15 }, { wch: max_width }, { wch: 12 }, { wch: 8 }, { wch: 8 }];

        XLSX.writeFile(workbook, "Aurum_Finance_Report.xlsx");
    };

    return (
        <div className="glass-panel p-6">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <span className="w-2 h-6 bg-aurum-gold rounded-full"></span>
                    Historial de Movimientos
                </h3>
                <div className="flex gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Buscar..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-aurum-black border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:border-aurum-gold outline-none"
                        />
                    </div>
                    <button
                        onClick={exportToExcel}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                        <Download size={18} />
                        Exportar Excel
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="text-gray-400 border-b border-gray-700">
                            <th className="p-3 cursor-pointer hover:text-white" onClick={() => handleSort('date')}>
                                <div className="flex items-center gap-1">Fecha <ArrowUpDown size={14} /></div>
                            </th>
                            <th className="p-3 cursor-pointer hover:text-white" onClick={() => handleSort('category')}>
                                <div className="flex items-center gap-1">Categoría <ArrowUpDown size={14} /></div>
                            </th>
                            <th className="p-3 cursor-pointer hover:text-white" onClick={() => handleSort('subCategory')}>
                                <div className="flex items-center gap-1">Rubro <ArrowUpDown size={14} /></div>
                            </th>
                            <th className="p-3">Descripción</th>
                            <th className="p-3 text-right cursor-pointer hover:text-white" onClick={() => handleSort('amount')}>
                                <div className="flex items-center justify-end gap-1">Monto <ArrowUpDown size={14} /></div>
                            </th>
                            <th className="p-3 text-center">Adjunto</th>
                            <th className="p-3 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm">
                        {filteredData.map((t) => (
                            <tr key={t.id} className="border-b border-gray-800 hover:bg-white/5 transition-colors group">
                                <td className="p-3 text-gray-300 font-mono">
                                    <input
                                        type="date"
                                        value={t.date}
                                        onChange={(e) => updateTransaction({ ...t, date: e.target.value })}
                                        className="bg-transparent border border-transparent hover:border-gray-600 focus:border-aurum-gold rounded px-1 -ml-1 outline-none transition-colors w-32 text-gray-300"
                                    />
                                </td>
                                <td className="p-3 text-white">
                                    <span className={`px-2 py-1 rounded-full text-xs ${t.type === 'income' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                        {t.category}
                                    </span>
                                </td>
                                <td className="p-3 text-gray-400">
                                    {t.subCategory || '-'}
                                </td>
                                <td className="p-3 text-gray-400 max-w-xs truncate">{t.description}</td>
                                <td className={`p-3 text-right font-bold ${t.type === 'income' ? 'text-green-500' : 'text-gray-200'}`}>
                                    {t.type === 'expense' ? '-' : '+'}
                                    {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(t.amount)}
                                </td>
                                <td className="p-3 text-center">
                                    {t.attachment ? (
                                        <button
                                            onClick={() => alert(`Previsualizando evidencia: ${t.attachment}\nUbicación Local: C:\\Users\\pedro\\AurumEvidence\\${t.category}\\${t.attachment}`)}
                                            className="text-aurum-gold hover:text-white transition-colors p-1 rounded hover:bg-white/10"
                                            title={`Ver Evidencia: ${t.attachment}`}
                                        >
                                            <Eye size={18} />
                                        </button>
                                    ) : (
                                        <span className="text-gray-700">-</span>
                                    )}
                                </td>
                                <td className="p-3 text-right">
                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => {
                                                setEditingTransaction(t);
                                                window.scrollTo({ top: 0, behavior: 'smooth' });
                                            }}
                                            className="p-1 text-blue-400 hover:text-blue-300 hover:bg-blue-900/30 rounded transition-colors"
                                            title="Editar"
                                        >
                                            <Pencil size={16} />
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (window.confirm('¿Estás seguro de eliminar este registro?')) {
                                                    removeTransaction(t.id);
                                                }
                                            }}
                                            className="p-1 text-red-400 hover:text-red-300 hover:bg-red-900/30 rounded transition-colors"
                                            title="Eliminar"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredData.length === 0 && (
                            <tr>
                                <td colSpan="7" className="p-8 text-center text-gray-500">
                                    No se encontraron movimientos.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TransactionTable;
