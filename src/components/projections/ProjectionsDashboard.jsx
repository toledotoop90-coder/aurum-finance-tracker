import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, HelpCircle, Activity, Target, Info } from 'lucide-react';
import { formatCurrency } from '../../lib/calculations';

const LabelWithHelp = ({ label, helpText }) => (
    <div className="flex items-center gap-2 mb-1">
        <label className="text-gray-400 text-sm block">{label}</label>
        <div className="group relative inline-flex items-center cursor-help">
            <HelpCircle size={14} className="text-gray-600 hover:text-aurum-gold transition-colors" />
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-aurum-black border border-aurum-gold/30 p-2 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-50 backdrop-blur-md">
                <p className="text-gray-300 text-[10px] leading-relaxed text-center">{helpText}</p>
                <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-2 h-2 bg-aurum-black border-r border-b border-aurum-gold/30 transform rotate-45"></div>
            </div>
        </div>
    </div>
);

const ProjectionsDashboard = () => {
    // State for assumptions
    const [assumptions, setAssumptions] = useState({
        startingRevenue: 50000,
        monthlyGrowth: 5, // %
        costInflation: 3, // % per year (converted to monthly internally)
        aggressiveGrowth: 10, // %
    });
    const [showGuide, setShowGuide] = useState(false);

    // ... (Forecast Calculation useMemo remains the same) ...
    const forecastData = useMemo(() => {
        const data = [];
        let currentRevenueConservative = assumptions.startingRevenue;
        let currentRevenueAggressive = assumptions.startingRevenue;

        // Base expenses (simulated as 40% of starting revenue)
        let currentExpenses = assumptions.startingRevenue * 0.4;

        for (let i = 1; i <= 12; i++) {
            // Apply Monthly Growth
            currentRevenueConservative *= (1 + assumptions.monthlyGrowth / 100);
            currentRevenueAggressive *= (1 + assumptions.aggressiveGrowth / 100);

            // Apply Inflation to Expenses (Annual rate distributed monthly)
            currentExpenses *= (1 + (assumptions.costInflation / 100 / 12));

            data.push({
                month: `Mes ${i}`,
                conservative: Math.round(currentRevenueConservative),
                aggressive: Math.round(currentRevenueAggressive),
                expenses: Math.round(currentExpenses),
                profitConservative: Math.round(currentRevenueConservative - currentExpenses),
                profitAggressive: Math.round(currentRevenueAggressive - currentExpenses),
            });
        }
        return data;
    }, [assumptions]);

    const totalProjectedProfit = forecastData.reduce((acc, curr) => acc + curr.profitConservative, 0);

    return (
        <div className="space-y-6 animate-fade-in">
            <header className="flex items-start justify-between">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        <TrendingUp className="text-aurum-gold" />
                        Proyecciones de Crecimiento
                        <button
                            onClick={() => setShowGuide(!showGuide)}
                            className="group relative inline-flex items-center ml-2 cursor-pointer"
                        >
                            <HelpCircle size={20} className="text-gray-500 hover:text-aurum-gold transition-colors" />
                            <span className="sr-only">Ayuda</span>
                        </button>
                    </h2>
                    <p className="text-gray-400">Forecast financiero a 12 meses basado en supuestos de mercado.</p>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setShowGuide(!showGuide)}
                        className={`text-sm px-4 py-2 rounded-lg border transition-all ${showGuide ? 'bg-aurum-gold text-black border-aurum-gold' : 'border-gray-600 text-gray-400 hover:text-white'}`}
                    >
                        {showGuide ? 'Ocultar Guía' : '¿Cómo usar esto?'}
                    </button>
                    <div className="bg-aurum-gold/10 px-6 py-3 rounded-xl border border-aurum-gold/30 text-right">
                        <p className="text-xs text-aurum-gold uppercase tracking-wider mb-1">Utilidad Anual Proyectada</p>
                        <p className="text-2xl font-bold text-white">{formatCurrency(totalProjectedProfit)}</p>
                        <p className="text-[10px] text-gray-500">(Escenario Conservador)</p>
                    </div>
                </div>
            </header>

            {showGuide && (
                <div className="bg-aurum-gray/20 border border-aurum-gold/20 p-6 rounded-xl animate-fade-in mb-6">
                    <h4 className="text-aurum-gold font-bold mb-2 flex items-center gap-2">
                        <Info size={18} /> Guía Rápida de Proyecciones
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-300">
                        <div>
                            <strong className="text-white block mb-1">1. Define tu Base</strong>
                            <p>El "Ingreso Base" es tu punto de partida. Si ya vendes, usa el promedio de los últimos 3 meses. Si eres nuevo, usa tu capital de trabajo disponible para inventario inicial.</p>
                        </div>
                        <div>
                            <strong className="text-white block mb-1">2. Ajusta Crecimiento</strong>
                            <p>Mueve los sliders. Un 5-10% mensual es saludable ("Startups"). Menos de 5% es crecimiento orgánico lento. Más de 15% requiere inversión fuerte en marketing ("Hypergrowth").</p>
                        </div>
                        <div>
                            <strong className="text-white block mb-1">3. Interpreta</strong>
                            <p>El gráfico muestra dos caminos. El área sombreada es tu "Zona de Probabilidad". Tu objetivo es mantenerte por encima de la línea roja (Gastos).</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Controls Section */}
                <div className="glass-panel p-6 space-y-6 lg:col-span-1 h-fit">
                    <h3 className="text-lg font-bold text-white border-b border-gray-700 pb-3 flex items-center gap-2">
                        <Activity className="text-blue-400" size={18} />
                        Supuestos Clave
                    </h3>

                    <div className="space-y-4">
                        <div>
                            <LabelWithHelp
                                label="Ingreso Base Mensual"
                                helpText="Tu venta actual real o tu meta para el Mes 1. Todo el modelo se multiplica a partir de este número."
                            />
                            <input
                                type="number"
                                value={assumptions.startingRevenue}
                                onChange={(e) => setAssumptions({ ...assumptions, startingRevenue: Number(e.target.value) })}
                                className="w-full bg-black/40 border border-gray-700 rounded-lg p-2 text-white focus:border-aurum-gold outline-none font-mono"
                            />
                        </div>

                        <div>
                            <div className="flex justify-between mb-1">
                                <LabelWithHelp
                                    label="Crecimiento (Conservador)"
                                    helpText="La meta mínima aceptable. Estándar industria: 3-5% mensual constante."
                                />
                                <span className="text-aurum-gold text-sm font-bold">{assumptions.monthlyGrowth}%</span>
                            </div>
                            <input
                                type="range"
                                min="0" max="20" step="0.5"
                                value={assumptions.monthlyGrowth}
                                onChange={(e) => setAssumptions({ ...assumptions, monthlyGrowth: Number(e.target.value) })}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-aurum-gold"
                            />
                        </div>

                        <div>
                            <div className="flex justify-between mb-1">
                                <LabelWithHelp
                                    label="Crecimiento Objetivo (Agresivo)"
                                    helpText="Meta ideal 'Shoot for the Moon'. Requiere reinversión de utilidades y campañas exitosas. Estándar: 10-20% mensual (Viral)."
                                />
                                <span className="text-green-400 text-sm font-bold">{assumptions.aggressiveGrowth}%</span>
                            </div>
                            <input
                                type="range"
                                min="0" max="50" step="0.5"
                                value={assumptions.aggressiveGrowth}
                                onChange={(e) => setAssumptions({ ...assumptions, aggressiveGrowth: Number(e.target.value) })}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                            />
                        </div>

                        <div>
                            <div className="flex justify-between mb-1">
                                <LabelWithHelp
                                    label="Inflación de Costos (Anual)"
                                    helpText="Qué tanto se encarecen tus insumos. México prom: 4-6%. Si tu proveedor sube precios en enero, ponlo aquí."
                                />
                                <span className="text-red-400 text-sm font-bold">{assumptions.costInflation}%</span>
                            </div>
                            <input
                                type="range"
                                min="0" max="20" step="0.5"
                                value={assumptions.costInflation}
                                onChange={(e) => setAssumptions({ ...assumptions, costInflation: Number(e.target.value) })}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-red-500"
                            />
                        </div>
                    </div>

                    <div className="bg-blue-500/5 p-4 rounded-lg border border-blue-500/20 mt-6">
                        <h4 className="text-blue-400 font-bold text-sm mb-2">Insight de IA</h4>
                        <p className="text-gray-400 text-xs leading-relaxed">
                            Con un crecimiento del <span className="text-white">{assumptions.monthlyGrowth}%</span> mensual, duplicarás tus ventas en aproximadamente {Math.round(72 / assumptions.monthlyGrowth)} meses (Regla del 72).
                        </p>
                    </div>
                </div>

                {/* Charts Section */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Revenue Forecast Chart */}
                    <div className="glass-panel p-6 h-[400px]">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center justify-between">
                            <span className="flex items-center gap-2"><Target className="text-green-400" size={18} /> Proyección de Ventas</span>
                            <span className="text-xs text-gray-500 font-normal">Comparativa Escenarios</span>
                        </h3>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={forecastData}>
                                <defs>
                                    <linearGradient id="colorCons" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorAggr" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                                <XAxis dataKey="month" stroke="#666" style={{ fontSize: '12px' }} />
                                <YAxis stroke="#666" tickFormatter={(val) => `$${val / 1000}k`} style={{ fontSize: '12px' }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1E1E1E', borderColor: '#333', color: '#fff' }}
                                    formatter={(value) => formatCurrency(value)}
                                />
                                <Legend />
                                <Area type="monotone" dataKey="conservative" stroke="#D4AF37" fillOpacity={1} fill="url(#colorCons)" name="Escenario Conservador" strokeWidth={2} />
                                <Area type="monotone" dataKey="aggressive" stroke="#10B981" fillOpacity={1} fill="url(#colorAggr)" name="Escenario Agresivo" strokeWidth={2} strokeDasharray="5 5" />
                                <Line type="monotone" dataKey="expenses" stroke="#EF4444" name="Proyección Gastos" strokeWidth={2} dot={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Quick Stats Table */}
                    <div className="glass-panel p-0 overflow-hidden">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-white/5 text-gray-400">
                                <tr>
                                    <th className="p-4 font-medium">Periodo</th>
                                    <th className="p-4 font-medium text-right text-aurum-gold">Ventas (Cons.)</th>
                                    <th className="p-4 font-medium text-right text-red-400">Gastos</th>
                                    <th className="p-4 font-medium text-right text-green-400">Utilidad Neta</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {[0, 5, 11].map(index => {
                                    const row = forecastData[index];
                                    if (!row) return null;
                                    return (
                                        <tr key={index} className="hover:bg-white/5 transition-colors">
                                            <td className="p-4 text-gray-300">{row.month}</td>
                                            <td className="p-4 text-right text-white font-mono">{formatCurrency(row.conservative)}</td>
                                            <td className="p-4 text-right text-gray-400 font-mono">{formatCurrency(row.expenses)}</td>
                                            <td className="p-4 text-right text-green-400 font-bold font-mono">{formatCurrency(row.profitConservative)}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectionsDashboard;
