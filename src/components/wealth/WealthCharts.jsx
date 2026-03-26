import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { useStore } from '../../lib/store';

const CustomTooltip = ({ active, payload, label }) => {
    // Note: We are not using isPrivacyMode here directly to avoid hook rule issues or prop drilling complexity for now 
    // if we put it outside. To fix properly, we'd pass isPrivacyMode as a prop to CustomTooltip wrapper or similar.
    // For now, let's just make it simple.

    // We can assume privacy mode is handled by formatting in payload if we want, OR we pass it.
    // But wait, the previous implementation used `isPrivacyMode` from store inside the component.
    // To move it out, we need to pass `isPrivacyMode` or useStore inside it if it's a component.
    // Since Recharts renders it, using a hook inside it IS allowed if it's a valid component.
    // The lint error "created during render" means we defined it INSIDE WealthCharts render function.
    // If we move it OUTSIDE, it is fine.

    // We will use the hook inside CustomTooltip, which is valid for a component.
    const { isPrivacyMode } = useStore();

    if (active && payload && payload.length) {
        return (
            <div className="bg-aurum-black border border-aurum-gold/30 p-3 rounded-lg shadow-xl">
                <p className="text-white font-medium text-sm">{label || payload[0].name}</p>
                <p className="text-aurum-gold font-bold">
                    {isPrivacyMode ? '••••••' : payload[0].value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                </p>
                <p className="text-xs text-gray-500 mt-1 italic">Click para editar</p>
            </div>
        );
    }
    return null;
};

const WealthCharts = ({ assets, onEdit }) => {
    const { isPrivacyMode } = useStore();

    // Prepare Data for Donut Chart
    const pieData = assets.map(asset => ({
        name: asset.title,
        value: asset.value,
        originalAsset: asset, // Store ref to full asset for editing
        color: asset.color === 'blue' ? '#3B82F6' :
            asset.color === 'green' ? '#10B981' :
                asset.color === 'orange' ? '#F59E0B' :
                    asset.color === 'emerald' ? '#34D399' :
                        asset.color === 'purple' ? '#8B5CF6' :
                            asset.color === 'red' ? '#EF4444' : '#D4AF37'
    })).filter(item => item.value > 0);

    // Mock Data for History (Area Chart)
    const historyData = [
        { month: 'Ene', value: 4200000 },
        { month: 'Feb', value: 4350000 },
        { month: 'Mar', value: 4100000 },
        { month: 'Abr', value: 4450000 },
        { month: 'May', value: 4600000 },
        { month: 'Jun', value: 4800000 },
    ];


    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Asset Allocation Donut */}
            <div className="h-full bg-aurum-black/40 border border-aurum-gray/30 rounded-2xl p-6 hover:border-aurum-gold/30 transition-all duration-500 backdrop-blur-sm shadow-xl hover:shadow-aurum-gold/5 group">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                    <span className="w-1.5 h-5 bg-aurum-gold rounded-full"></span>
                    Composición de Riqueza
                </h3>
                <div className="h-[300px] w-full transform transition-transform duration-500 group-hover:scale-[1.01]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                                stroke="none"
                                onClick={(data) => onEdit && onEdit(data.originalAsset)}
                                className="cursor-pointer focus:outline-none"
                            >
                                {pieData.map((entry, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={entry.color}
                                        className="hover:opacity-80 transition-opacity cursor-pointer stroke-aurum-black stroke-2"
                                    />
                                ))}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} cursor={{ cursor: 'pointer' }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-4 mt-4">
                    {pieData.map((entry, index) => (
                        <div
                            key={index}
                            className="flex items-center gap-2 cursor-pointer hover:bg-white/5 px-2 py-1 rounded-lg transition-colors border border-transparent hover:border-white/10"
                            onClick={() => onEdit && onEdit(entry.originalAsset)}
                        >
                            <div className="w-3 h-3 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.5)]" style={{ backgroundColor: entry.color }}></div>
                            <span className="text-xs text-gray-400">{entry.name}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Net Worth History Area */}
            <div className="h-full bg-aurum-black/40 border border-aurum-gray/30 rounded-2xl p-6 hover:border-aurum-gold/30 transition-all duration-500 backdrop-blur-sm shadow-xl hover:shadow-aurum-gold/5 group">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                    <span className="w-1.5 h-5 bg-aurum-gold rounded-full"></span>
                    Crecimiento de Patrimonio
                </h3>
                <div className="h-[300px] w-full transform transition-transform duration-500 group-hover:scale-[1.01]">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={historyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} opacity={0.3} />
                            <XAxis
                                dataKey="month"
                                stroke="#666"
                                tick={{ fill: '#666', fontSize: 12 }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                stroke="#666"
                                tick={{ fill: '#666', fontSize: 12 }}
                                tickFormatter={(value) => isPrivacyMode ? '•' : `$${value / 1000}k`}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Area
                                type="monotone"
                                dataKey="value"
                                stroke="#D4AF37"
                                strokeWidth={3}
                                fillOpacity={1}
                                fill="url(#colorValue)"
                                activeDot={{ r: 6, strokeWidth: 0, fill: '#fff' }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default WealthCharts;
