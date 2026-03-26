import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { useStore } from '../../lib/store';
import { Plus } from 'lucide-react';
import EditBudgetDialog from './EditBudgetDialog';

const CustomTooltip = ({ active, payload, label }) => {
    // We can't use hook here easily if outside, but we can pass props or just assume non-privacy for tooltip for now or re-architect. 
    // Actually, let's keep it simple and just not use the hook inside tooltip if possible, OR pass privacy as prop.
    // The lint error was "created during render".
    // We can define it outside and pass isPrivacyMode
    if (active && payload && payload.length) {
        // payload[0].payload is the data object
        return (
            <div className="bg-aurum-black border border-aurum-gold/30 p-3 rounded-lg shadow-xl">
                <p className="text-white font-bold mb-1">{label}</p>
                <p className="text-gray-400 text-xs">
                    {/* We will handle privacy in the parent render prop */}
                    Presupuesto: <span className="text-white">{payload[0].payload._formattedBudget}</span>
                </p>
                <p className="text-aurum-gold text-sm font-bold">
                    Real: {payload[0].payload._formattedActual}
                </p>
                <p className="text-xs text-gray-500 mt-1 italic">Click para editar</p>
            </div>
        );
    }
    return null;
};

const PersonalBudget = () => {
    const { isPrivacyMode, personalBudget, updatePersonalBudget, addPersonalBudgetItem, removePersonalBudgetItem } = useStore();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    const handleEditClick = (item) => {
        setEditingItem(item);
        setIsDialogOpen(true);
    };

    const handleAddClick = () => {
        setEditingItem(null);
        setIsDialogOpen(true);
    };

    const handleSave = (itemData) => {
        if (editingItem) {
            updatePersonalBudget(itemData);
        } else {
            addPersonalBudgetItem(itemData);
        }
    };

    const handleDelete = (id) => {
        if (window.confirm('¿Estás seguro de eliminar este rubro?')) {
            removePersonalBudgetItem(id);
            setIsDialogOpen(false);
        }
    };

    // Render helpers that call hooks or use state should be careful, but pure render components should be outside
    return (
        <div className="bg-aurum-black/50 p-6 rounded-2xl border border-aurum-gray/50 hover:border-aurum-gold/20 transition-all mb-8">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold text-white">Control Presupuestal Mensual</h3>
                    <span className="text-xs text-gray-500 bg-aurum-dark px-3 py-1 rounded-full border border-aurum-gray">Enero 2026</span>
                </div>
                <button
                    onClick={handleAddClick}
                    className="p-1.5 rounded-lg bg-aurum-gold/10 text-aurum-gold hover:bg-aurum-gold hover:text-black transition-all"
                    title="Añadir Rubro"
                >
                    <Plus size={16} />
                </button>
            </div>

            <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={personalBudget} barGap={0} barSize={20}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                        <XAxis
                            dataKey="category"
                            stroke="#666"
                            tick={{ fill: '#888', fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <YAxis
                            hide={true}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(212,175,55,0.1)', cursor: 'pointer' }} />

                        <Bar
                            dataKey="actual"
                            radius={[4, 4, 0, 0]}
                            onClick={(data) => handleEditClick(data)}
                            cursor="pointer"
                        >
                            {personalBudget.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={entry.actual > entry.budget ? '#EF4444' : '#10B981'}
                                    fillOpacity={0.8}
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="flex gap-4 justify-center mt-2 text-xs text-gray-400">
                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500"></div> Dentro de Presupuesto</div>
                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500"></div> Excedido</div>
            </div>

            <EditBudgetDialog
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                budgetItem={editingItem}
                onSave={handleSave}
                onDelete={handleDelete}
            />
        </div>
    );
};

export default PersonalBudget;
