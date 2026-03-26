import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useStore } from '../../lib/store';

const CustomTooltip = ({ active, payload, isPrivacyMode }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-aurum-black border border-aurum-gold/30 p-3 rounded-lg shadow-xl backdrop-blur-md">
                <p className="text-white font-medium mb-1">{payload[0].name}</p>
                <p className="text-aurum-gold font-mono font-bold">
                    {isPrivacyMode ? '••••••' : `$${payload[0].value.toLocaleString()}`}
                </p>
            </div>
        );
    }
    return null;
};

const renderLegend = (props) => {
    const { payload } = props;
    return (
        <ul className="grid grid-cols-2 gap-2 mt-4">
            {payload.map((entry, index) => (
                <li key={`item-${index}`} className="flex items-center gap-2 text-xs text-gray-400">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                    <span>{entry.value}</span>
                </li>
            ))}
        </ul>
    );
};

const AssetAllocation = () => {
    const { isPrivacyMode, personalAssets } = useStore();

    // Group assets by title or type for the chart
    const data = personalAssets
        .filter(item => item.type === 'asset')
        .map((asset, index) => ({
            name: asset.title,
            value: asset.value,
            color: ['#D4AF37', '#ffffff', '#3b82f6', '#10b981', '#6b7280', '#8b5cf6', '#ec4899'][index % 7]
        }));

    return (
        <div className="bg-aurum-black/50 p-6 rounded-2xl border border-aurum-gray/50 hover:border-aurum-gold/30 transition-all flex flex-col">
            <h3 className="text-xl font-bold text-white mb-2">Diversificación de Activos</h3>
            <p className="text-gray-400 text-sm mb-6">Distribución estratégica del patrimonio.</p>

            <div className="flex-1 min-h-[300px] w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            innerRadius={80}
                            outerRadius={120}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip isPrivacyMode={isPrivacyMode} />} />
                        <Legend content={renderLegend} verticalAlign="bottom" height={36} />
                    </PieChart>
                </ResponsiveContainer>

                {/* Center Text */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 -mt-6 text-center pointer-events-none">
                    <span className="text-gray-500 text-xs uppercase tracking-widest">TOTAL</span>
                    <div className="text-2xl font-bold text-white mt-1">
                        {isPrivacyMode ? '••••' : `$${(data.reduce((acc, curr) => acc + curr.value, 0) / 1000000).toFixed(1)}M`}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AssetAllocation;
