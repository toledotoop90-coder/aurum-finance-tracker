import React, { useState } from 'react';
import { HelpCircle, X, LayoutDashboard, TrendingDown, PieChart } from 'lucide-react';

const DashboardHelp = () => {
    const [isOpen, setIsOpen] = useState(false);

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-8 right-8 bg-aurum-gold hover:bg-yellow-400 text-black p-3 rounded-full shadow-[0_0_20px_rgba(212,175,55,0.3)] transition-all z-50 group"
                title="Ayuda del Panel"
            >
                <HelpCircle size={24} />
                <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-black/80 px-3 py-1 rounded text-white text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    ¿Qué es esto?
                </span>
            </button>
        );
    }

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-aurum-dark border border-aurum-gray max-w-2xl w-full rounded-2xl shadow-2xl p-8 relative">
                <button
                    onClick={() => setIsOpen(false)}
                    className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
                >
                    <X size={24} />
                </button>

                <div className="mb-6">
                    <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        <LayoutDashboard className="text-aurum-gold" />
                        Panorama Financiero
                    </h2>
                    <p className="text-xl text-gray-400 font-light">
                        El centro de comando de <span className="text-aurum-gold font-medium">Aurum Nutrition</span>.
                    </p>
                </div>

                <div className="space-y-6">
                    <div className="p-4 bg-white/5 rounded-xl border-l-4 border-aurum-gold">
                        <h3 className="text-white font-bold mb-2">¿Qué es este módulo?</h3>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            Es tu hoja de ruta en tiempo real. Aquí visualizas la salud financiera inmediata de la empresa.
                            No es para registrar datos (eso es en Movimientos), sino para <strong>tomar decisiones y visualizar la estrategia</strong>.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl border border-aurum-gray/30 hover:bg-white/5 transition-colors">
                            <h4 className="flex items-center gap-2 text-white font-bold mb-3">
                                <TrendingDown className="text-blue-400" size={18} />
                                Red de KPIs (Key Metrics)
                            </h4>
                            <ul className="text-sm text-gray-500 space-y-2">
                                <li>• <strong>Balance Actual:</strong> Liquidez disponible hoy.</li>
                                <li>• <strong>Burn Rate:</strong> Cuánto dinero "quemamos" al mes.</li>
                                <li>• <strong>Runway:</strong> Meses de vida antes de quedar en cero.</li>
                                <li>• <strong>CAPEX:</strong> Dinero invertido en activos.</li>
                            </ul>
                        </div>

                        <div className="p-4 rounded-xl border border-aurum-gray/30 hover:bg-white/5 transition-colors">
                            <h4 className="flex items-center gap-2 text-white font-bold mb-3">
                                <PieChart className="text-purple-400" size={18} />
                                Gráficos Visuales
                            </h4>
                            <ul className="text-sm text-gray-500 space-y-2">
                                <li>• <strong>Flujo de Caja:</strong> Tendencia visual de Ingresos vs. Gastos en el tiempo.</li>
                                <li>• <strong>Desglose de Gastos:</strong> Gráfico de pastel para identificar dónde se va el dinero (Marketing, Inventario, etc.).</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="mt-8 text-center pt-6 border-t border-aurum-gray/30">
                    <button
                        onClick={() => setIsOpen(false)}
                        className="px-8 py-2 bg-aurum-gold hover:bg-yellow-400 text-black font-bold rounded-lg transition-colors"
                    >
                        ¡Entendido!
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DashboardHelp;
