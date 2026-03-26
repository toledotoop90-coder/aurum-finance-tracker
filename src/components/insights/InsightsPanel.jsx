import React, { useMemo } from 'react';
import { useFinance } from '../../lib/financeContext';
import { generateInsights } from '../../lib/insightsLib';
import { Lightbulb, AlertTriangle, CheckCircle, Info, ArrowRight } from 'lucide-react';

const InsightsPanel = ({ setActiveTab }) => { // Accept navigation prop
    const { metrics, budgets, transactions, products } = useFinance();

    const insights = useMemo(() =>
        generateInsights(metrics, budgets, transactions, products || []),
        [metrics, budgets, transactions, products]);

    const handleAction = (action) => {
        if (!action) return;
        if (action.includes('P&L') || action.includes('Runway')) setActiveTab('financial');
        if (action.includes('Presupuestos')) setActiveTab('budget');
        if (action.includes('Inventario')) setActiveTab('inventory');
        if (action.includes('Unit Economics')) setActiveTab('projections');
    };

    if (insights.length === 0) return null;

    return (
        <div className="mb-8">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Lightbulb className="text-aurum-gold" size={24} />
                Insights de Inteligencia Artificial
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {insights.map(insight => {
                    let Icon = Info;
                    let colorClass = 'border-l-blue-500 bg-blue-500/5';
                    let textClass = 'text-blue-400';

                    if (insight.type === 'critical') {
                        Icon = AlertTriangle;
                        colorClass = 'border-l-red-500 bg-red-500/10';
                        textClass = 'text-red-400';
                    } else if (insight.type === 'warning') {
                        Icon = AlertTriangle;
                        colorClass = 'border-l-yellow-500 bg-yellow-500/10';
                        textClass = 'text-yellow-400';
                    } else if (insight.type === 'success') {
                        Icon = CheckCircle;
                        colorClass = 'border-l-green-500 bg-green-500/10';
                        textClass = 'text-green-400';
                    }

                    return (
                        <div key={insight.id} className={`glass-panel p-4 border-l-4 ${colorClass} flex flex-col justify-between animate-fade-in`}>
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <Icon size={18} className={textClass} />
                                    <h4 className={`font-bold ${textClass}`}>{insight.title}</h4>
                                </div>
                                <p className="text-sm text-gray-300 mb-3 leading-relaxed">
                                    {insight.message}
                                </p>
                            </div>
                            {insight.action && (
                                <button
                                    onClick={() => handleAction(insight.action)}
                                    className="text-xs text-gray-400 hover:text-white flex items-center gap-1 self-end transition-colors uppercase font-bold tracking-wider"
                                >
                                    {insight.action} <ArrowRight size={12} />
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default InsightsPanel;
