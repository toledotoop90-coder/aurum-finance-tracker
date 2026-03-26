import React, { useState } from 'react';
import { Search, Filter, Plus, ArrowUpRight, ArrowDownRight, Edit2 } from 'lucide-react';
import { useStore } from '../../lib/store';
import EditAssetDialog from './EditAssetDialog';

const InvestmentPortfolio = ({ privacy }) => {
    const { personalAssets, addPersonalAsset, updatePersonalAsset, removePersonalAsset } = useStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState(null);

    // Filter assets based on search
    const filteredAssets = personalAssets.filter(asset =>
        asset.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.type.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleAddAsset = () => {
        setSelectedAsset(null);
        setIsDialogOpen(true);
    };

    const handleEditAsset = (asset) => {
        setSelectedAsset(asset);
        setIsDialogOpen(true);
    };

    const handleSaveAsset = (assetData) => {
        if (selectedAsset) {
            updatePersonalAsset(assetData);
        } else {
            addPersonalAsset({ ...assetData, id: Date.now() });
        }
    };

    const handleDeleteAsset = (id) => {
        removePersonalAsset(id);
        setIsDialogOpen(false);
    };

    const formatCurrency = (val) => {
        if (privacy) return '••••••';
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
    };

    const getInitials = (name) => {
        return name ? name.substring(0, 2).toUpperCase() : 'AS';
    };

    return (
        <div className="bg-aurum-black/50 p-6 rounded-2xl border border-aurum-gray/50">
            {/* Toolbar */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={18} />
                    <input
                        type="text"
                        placeholder="Buscar activos..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-aurum-dark border border-aurum-gray rounded-xl py-2 pl-10 pr-4 text-white focus:outline-none focus:border-aurum-gold/50 transition-all font-sans"
                    />
                </div>

                <div className="flex gap-2 w-full md:w-auto">
                    <button className="flex items-center gap-2 px-4 py-2 bg-aurum-dark border border-aurum-gray rounded-xl text-gray-300 hover:text-white hover:border-aurum-gold/30 transition-all text-sm">
                        <Filter size={16} />
                        Filtrar
                    </button>
                    <button
                        onClick={handleAddAsset}
                        className="flex items-center gap-2 px-4 py-2 bg-aurum-gold text-black rounded-xl font-bold hover:bg-yellow-400 transition-colors text-sm shadow-[0_0_15px_rgba(212,175,55,0.2)]"
                    >
                        <Plus size={16} />
                        Nuevo Activo
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="text-left border-b border-aurum-gray/50">
                            <th className="pb-4 text-xs font-semibold text-gray-500 uppercase tracking-wider pl-4">Activo</th>
                            <th className="pb-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Categoría</th>
                            <th className="pb-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Valor Total</th>
                            <th className="pb-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Ganancia ($)</th>
                            <th className="pb-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Cambio (%)</th>
                            <th className="pb-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right pr-4">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-aurum-gray/30">
                        {filteredAssets.length > 0 ? filteredAssets.map((asset) => (
                            <tr key={asset.id} className="group hover:bg-white/5 transition-colors cursor-pointer" onClick={() => handleEditAsset(asset)}>
                                <td className="py-4 pl-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-aurum-gray flex items-center justify-center text-white font-bold text-xs border border-white/10 group-hover:border-aurum-gold/50">
                                            {getInitials(asset.title)}
                                        </div>
                                        <div>
                                            <div className="font-semibold text-white group-hover:text-aurum-gold transition-colors">{asset.title}</div>
                                            <div className="text-xs text-gray-500">{asset.details || 'Sin detalles'}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-4">
                                    <span className={`px-3 py-1 rounded-full text-xs border ${asset.type === 'liability'
                                        ? 'bg-red-500/10 text-red-500 border-red-500/20'
                                        : 'bg-green-500/10 text-green-500 border-green-500/20'
                                        }`}>
                                        {asset.type === 'liability' ? 'Pasivo' : 'Activo'}
                                    </span>
                                </td>
                                <td className="py-4 text-right font-mono font-bold text-white">
                                    {formatCurrency(asset.value)}
                                </td>
                                <td className={`py-4 text-right font-mono font-medium ${asset.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                    {asset.change > 0 ? '+' : ''}{formatCurrency(asset.change)}
                                </td>
                                <td className="py-4 text-right">
                                    <div className={`flex items-center justify-end gap-1 ${asset.changePercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                        <span className="font-bold text-sm">
                                            {asset.changePercent > 0 ? '+' : ''}{asset.changePercent}%
                                        </span>
                                        {asset.changePercent >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                                    </div>
                                </td>
                                <td className="py-4 text-right pr-4">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleEditAsset(asset); }}
                                        className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colspan="5" className="py-8 text-center text-gray-500">
                                    No se encontraron activos. Añade uno nuevo.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <EditAssetDialog
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                asset={selectedAsset}
                onSave={handleSaveAsset}
                onDelete={handleDeleteAsset}
            />
        </div>
    );
};

export default InvestmentPortfolio;
