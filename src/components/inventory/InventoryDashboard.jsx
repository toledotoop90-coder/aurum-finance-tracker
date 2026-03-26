import React, { useState } from 'react';
import { useFinance } from '../../lib/financeContext';
import { formatCurrency } from '../../lib/calculations';
import { Package, AlertCircle, Plus, Search, Edit2, Trash2 } from 'lucide-react';
import ProductForm from './ProductForm';

const InventoryDashboard = () => {
    const { products, deleteProduct } = useFinance();
    const [searchTerm, setSearchTerm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    const handleEdit = (product) => {
        setEditingProduct(product);
        setShowForm(true);
    };

    const handleClose = () => {
        setShowForm(false);
        setEditingProduct(null);
    };

    // KPIs
    const totalStockValue = products.reduce((acc, p) => acc + (p.cost * p.stock), 0);
    const lowStockCount = products.filter(p => p.stock <= p.minStock).length;
    const totalPotentialRevenue = products.reduce((acc, p) => acc + (p.price * p.stock), 0);

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                        <Package className="text-aurum-gold" />
                        Gestión de Inventario
                    </h2>
                    <p className="text-gray-400">Control de stock y valoración de mercancía.</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 bg-aurum-gold text-black px-4 py-2 rounded-lg font-bold hover:bg-yellow-500 transition-colors shadow-lg shadow-aurum-gold/20"
                >
                    <Plus size={18} /> Nuevo Producto
                </button>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-panel p-6 border-l-4 border-l-blue-500">
                    <p className="text-gray-400 text-sm">Valor en Costo (Inversión)</p>
                    <p className="text-2xl font-bold text-white mt-1">{formatCurrency(totalStockValue)}</p>
                </div>
                <div className="glass-panel p-6 border-l-4 border-l-green-500">
                    <p className="text-gray-400 text-sm">Potencial de Venta (Revenue)</p>
                    <p className="text-2xl font-bold text-white mt-1">{formatCurrency(totalPotentialRevenue)}</p>
                </div>
                <div className="glass-panel p-6 border-l-4 border-l-red-500 flex justify-between items-center">
                    <div>
                        <p className="text-gray-400 text-sm">Alertas de Stock</p>
                        <p className="text-2xl font-bold text-white mt-1">{lowStockCount} Productos</p>
                    </div>
                    {lowStockCount > 0 && <AlertCircle className="text-red-500 animate-pulse" size={32} />}
                </div>
            </div>

            {/* Product List */}
            <div className="glass-panel p-6">
                <div className="flex items-center gap-4 mb-6 bg-black/30 p-2 rounded-lg border border-gray-700 w-full md:w-1/2">
                    <Search className="text-gray-500" size={20} />
                    <input
                        type="text"
                        placeholder="Buscar por SKU o Nombre..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-transparent text-white outline-none w-full placeholder-gray-600"
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-gray-400 text-sm border-b border-gray-700">
                                <th className="py-3 px-4">SKU</th>
                                <th className="py-3 px-4">Producto</th>
                                <th className="py-3 px-4 text-right">Costo</th>
                                <th className="py-3 px-4 text-right">Precio</th>
                                <th className="py-3 px-4 text-center">Stock</th>
                                <th className="py-3 px-4 text-center">Estado</th>
                                <th className="py-3 px-4 text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.map((product) => {
                                const isLowStock = product.stock <= product.minStock;
                                return (
                                    <tr key={product.id} className="border-b border-gray-800 hover:bg-white/5 transition-colors">
                                        <td className="py-3 px-4 font-mono text-gray-400 text-xs">{product.sku}</td>
                                        <td className="py-3 px-4 font-bold text-white">{product.name}</td>
                                        <td className="py-3 px-4 text-right text-gray-300">{formatCurrency(product.cost)}</td>
                                        <td className="py-3 px-4 text-right text-aurum-gold">{formatCurrency(product.price)}</td>
                                        <td className="py-3 px-4 text-center text-white font-mono">{product.stock}</td>
                                        <td className="py-3 px-4 text-center">
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${isLowStock ? 'bg-red-500/20 text-red-500' : 'bg-green-500/20 text-green-500'}`}>
                                                {isLowStock ? 'REORDER' : 'OK'}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 flex justify-center gap-2">
                                            <button
                                                onClick={() => handleEdit(product)}
                                                className="p-1 hover:bg-blue-500/20 rounded text-blue-400 transition-colors"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => deleteProduct(product.id)}
                                                className="p-1 hover:bg-red-500/20 rounded text-red-400 transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {filteredProducts.length === 0 && (
                        <div className="text-center py-12 text-gray-500">
                            No se encontraron productos en el inventario.
                        </div>
                    )}
                </div>
            </div>

            {showForm && (
                <ProductForm onClose={handleClose} initialData={editingProduct} />
            )}
        </div>
    );
};

export default InventoryDashboard;
