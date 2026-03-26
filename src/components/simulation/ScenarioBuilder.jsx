import React from 'react';

const ScenarioBuilder = ({ params, setParams }) => {
    return (
        <div className="glass-panel p-6 mb-6">
            <h3 className="text-xl font-bold text-white mb-4">Configurar Escenario</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Crecimiento Mensual de Ventas (%)</label>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={params.salesGrowth}
                        onChange={(e) => setParams({ ...params, salesGrowth: Number(e.target.value) })}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-aurum-gold"
                    />
                    <div className="text-right text-aurum-gold font-bold mt-1">{params.salesGrowth}%</div>
                </div>

                <div>
                    <label className="block text-sm text-gray-400 mb-2">Reducción de Costos (%)</label>
                    <input
                        type="range"
                        min="0"
                        max="50"
                        value={params.costReduction}
                        onChange={(e) => setParams({ ...params, costReduction: Number(e.target.value) })}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                    />
                    <div className="text-right text-green-500 font-bold mt-1">{params.costReduction}%</div>
                </div>

                <div>
                    <label className="block text-sm text-gray-400 mb-2">Inversión Adicional (MXN)</label>
                    <input
                        type="number"
                        value={params.investment}
                        onChange={(e) => setParams({ ...params, investment: Number(e.target.value) })}
                        className="w-full input-field bg-aurum-dark border border-gray-700 rounded p-2 text-white"
                    />
                </div>

                <div>
                    <label className="block text-sm text-gray-400 mb-2">Costo Variable / Ventas (%)</label>
                    <input
                        type="range"
                        min="0"
                        max="90"
                        value={params.variableCost || 0}
                        onChange={(e) => setParams({ ...params, variableCost: Number(e.target.value) })}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-red-500"
                    />
                    <div className="text-right text-red-400 font-bold mt-1">{params.variableCost}%</div>
                    <p className="text-xs text-gray-500 mt-1">Costo directo por cada venta nueva.</p>
                </div>
            </div>
        </div>
    );
};

export default ScenarioBuilder;
