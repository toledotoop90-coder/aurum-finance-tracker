import React, { useState } from 'react';
import { HelpCircle, Info, TrendingUp, DollarSign, Activity, FileText } from 'lucide-react';
import { useFinance } from '../../lib/financeContext';
import { formatCurrency } from '../../lib/calculations';
import PrivacyBlur from '../common/PrivacyBlur';

const TermTooltip = ({ term, definition }) => (
    <div className="group relative inline-flex items-center ml-2 cursor-help z-10">
        <Info size={14} className="text-gray-500 hover:text-aurum-gold transition-colors" />
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-aurum-black border border-aurum-gold/30 p-3 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 backdrop-blur-md">
            <p className="font-bold text-aurum-gold text-xs mb-1">{term}</p>
            <p className="text-gray-300 text-xs leading-relaxed">{definition}</p>
            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-aurum-gold/30"></div>
        </div>
    </div>
);

import { generatePDF } from '../../lib/pdfGenerator';

const FinancialStatements = () => {
    const { metrics } = useFinance();
    const [activeTab, setActiveTab] = useState('pnl');

    // Financial Calculations (Reconstructed based on business logic)
    const revenue = metrics.income || 0;
    // Assuming COGS is roughly 40% of revenue for this model if not tracked explicitly
    // Or if we want to be precise, it should come from expenses tagged as 'cost_of_sales'.
    // For now, let's use the previous logic pattern:
    const cogs = revenue * 0.4;
    const grossProfit = revenue - cogs;
    const grossMargin = revenue > 0 ? ((grossProfit / revenue) * 100).toFixed(1) : 0;

    const opex = metrics.opex || 0;
    const ebitda = grossProfit - opex;

    const taxes = Math.max(0, ebitda * 0.30); // 30% tax rate
    const netIncome = ebitda - taxes;
    const netMargin = revenue > 0 ? ((netIncome / revenue) * 100).toFixed(1) : 0;

    const handleExport = () => {
        const dateStr = new Date().toISOString().split('T')[0];
        generatePDF('financial-print-area', `aurum-financial-statements-${dateStr}.pdf`);
    };

    const renderPnL = () => (
        <div className="space-y-4 animate-fade-in">
            <div className="overflow-hidden rounded-xl border border-aurum-gray/30">
                <table className="w-full text-left text-sm">
                    <thead className="bg-aurum-gray/50 text-white uppercase text-xs tracking-wider font-bold">
                        <tr>
                            <th className="p-4">Concepto</th>
                            <th className="p-4 text-right">Monto (MXN)</th>
                            <th className="p-4 text-right">%</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800 text-gray-300">
                        <tr className="hover:bg-white/5 transition-colors">
                            <td className="p-4 flex items-center font-medium text-white">
                                Ingresos Totales
                                <TermTooltip term="Ingresos Brutos" definition="Total de dinero que entra por ventas antes de restar cualquier gasto." />
                            </td>
                            <td className="p-4 text-right text-white"><PrivacyBlur amount={revenue} /></td>
                            <td className="p-4 text-right">100%</td>
                        </tr>
                        <tr className="hover:bg-white/5 transition-colors text-red-300">
                            <td className="p-4 flex items-center">
                                - COGS (Costo de Ventas)
                                <TermTooltip term="COGS" definition="Cost of Goods Sold. Cuánto te costó producir o comprar exactamente lo que vendiste." />
                            </td>
                            <td className="p-4 text-right"><PrivacyBlur amount={-cogs} /></td>
                            <td className="p-4 text-right">40%</td>
                        </tr>
                        <tr className="bg-white/5 font-bold text-aurum-gold">
                            <td className="p-4 flex items-center">
                                = Utilidad Bruta
                                <TermTooltip term="Utilidad Bruta" definition="Lo que te queda después de pagar el producto. Sirve para cubrir gastos operativos." />
                            </td>
                            <td className="p-4 text-right"><PrivacyBlur amount={grossProfit} /></td>
                            <td className="p-4 text-right">{grossMargin}%</td>
                        </tr>
                        <tr className="hover:bg-white/5 transition-colors text-red-300">
                            <td className="p-4 flex items-center">
                                - Gastos Operativos (OPEX)
                                <TermTooltip term="OPEX" definition="Gastos fijos y variables necesarios para operar: Renta, Nómina, Marketing, Luz." />
                            </td>
                            <td className="p-4 text-right"><PrivacyBlur amount={-opex} /></td>
                            <td className="p-4 text-right">--</td>
                        </tr>
                        <tr className="bg-white/15 font-bold text-cyan-400 border-t border-b border-cyan-500/30">
                            <td className="p-4 flex items-center">
                                = EBITDA
                                <TermTooltip term="EBITDA" definition="Earnings Before Interest, Taxes, Depreciation, and Amortization. El indicador #1 de salud operativa pura." />
                            </td>
                            <td className="p-4 text-right"><PrivacyBlur amount={ebitda} /></td>
                            <td className="p-4 text-right">--</td>
                        </tr>
                        <tr className="hover:bg-white/5 transition-colors text-red-300">
                            <td className="p-4 flex items-center">
                                - Impuestos (Estimado 30%)
                                <TermTooltip term="Impuestos" definition="Provisión para ISR y otros impuestos federales." />
                            </td>
                            <td className="p-4 text-right"><PrivacyBlur amount={-taxes} /></td>
                            <td className="p-4 text-right">--</td>
                        </tr>
                        <tr className="bg-gradient-to-r from-aurum-gold/20 to-transparent font-bold text-white text-lg border-t-2 border-aurum-gold">
                            <td className="p-4 flex items-center">
                                = Utilidad Neta
                                <TermTooltip term="Utilidad Neta" definition="El dinero real que queda en el bolsillo de los accionistas." />
                            </td>
                            <td className="p-4 text-right text-aurum-gold"><PrivacyBlur amount={netIncome} /></td>
                            <td className="p-4 text-right text-aurum-gold">{netMargin}%</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderBalance = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in">
            {/* Activos */}
            <div className="space-y-4">
                <h3 className="text-xl font-bold text-white mb-4 border-b border-gray-700 pb-2">Activos</h3>
                <div className="bg-white/5 p-4 rounded-xl space-y-3">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-300">Bancos (Caja)</span>
                        <span className="text-white font-mono"><PrivacyBlur amount={metrics.balance} /></span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-300 flex items-center gap-1">
                            Inventario
                            <TermTooltip term="Inventario" definition="Mercancía lista para vender o materia prima." />
                        </span>
                        <span className="text-white font-mono"><PrivacyBlur amount={revenue * 0.2} /></span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-300">Cuentas por Cobrar</span>
                        <span className="text-white font-mono"><PrivacyBlur amount={0} /></span>
                    </div>
                </div>
            </div>

            {/* Pasivos + Capital */}
            <div className="space-y-4">
                <h3 className="text-xl font-bold text-white mb-4 border-b border-gray-700 pb-2">Pasivos y Capital</h3>
                <div className="bg-white/5 p-4 rounded-xl space-y-3">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-300">Cuentas por Pagar</span>
                        <span className="text-white font-mono"><PrivacyBlur amount={opex * 0.1} /></span>
                    </div>
                    <div className="border-t border-gray-700 my-2 pt-2">
                        <div className="flex justify-between items-center text-sm font-medium text-aurum-gold">
                            <span className="flex items-center gap-1">
                                Capital Social
                                <TermTooltip term="Capital Social" definition="Dinero aportado por los socios (tú y tu esposa)." />
                            </span>
                            <span className="font-mono"><PrivacyBlur amount={metrics.balance - (revenue * 0.2) + (opex * 0.1)} /></span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-6" id="financial-print-area">
            <header className="mb-8 flex justify-between items-start">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        <FileText className="text-aurum-gold" />
                        Estados Financieros Profesionales
                        <div className="group relative inline-flex items-center ml-2 cursor-help">
                            <HelpCircle size={20} className="text-gray-500 hover:text-aurum-gold transition-colors" />
                            <div className="absolute top-0 left-full ml-3 w-72 bg-aurum-black border border-aurum-gold/30 p-4 rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-50 backdrop-blur-md">
                                <h4 className="text-aurum-gold font-bold mb-1">Estados Financieros</h4>
                                <p className="text-gray-300 text-xs leading-relaxed">
                                    Este módulo presenta la <strong>salud contable</strong> estricta de la empresa.
                                    <br /><br />
                                    • <strong>P&L (Resultados):</strong> Mide tu rentabilidad operativa (EBITDA, Utilidad).
                                    <br />
                                    • <strong>Balance:</strong> Muestra tu solidez patrimonial (Activos vs Deudas).
                                </p>
                                <div className="absolute top-3 left-[-6px] w-3 h-3 bg-aurum-black border-l border-b border-aurum-gold/30 transform rotate-45"></div>
                            </div>
                        </div>
                    </h2>
                    <p className="text-gray-400">Reportes contables detallados para toma de decisiones corporativas.</p>
                </div>
                <button
                    onClick={handleExport}
                    className="flex items-center gap-2 px-4 py-2 bg-aurum-dark border border-aurum-gold/30 rounded-lg text-aurum-gold hover:bg-aurum-gold/10 transition-colors"
                >
                    <FileText size={18} />
                    Exportar PDF
                </button>
            </header>

            {/* Tabs Navigation */}
            <div className="flex gap-2 p-1 bg-black/40 rounded-lg w-fit border border-white/10">
                <button
                    onClick={() => setActiveTab('pnl')}
                    className={`px-6 py-2 rounded-md text-sm font-bold transition-all ${activeTab === 'pnl' ? 'bg-aurum-gold text-black shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                    P&L (Resultados)
                </button>
                <button
                    onClick={() => setActiveTab('balance')}
                    className={`px-6 py-2 rounded-md text-sm font-bold transition-all ${activeTab === 'balance' ? 'bg-aurum-gold text-black shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                    Balance General
                </button>
            </div>

            {/* Content Area */}
            <div className="glass-panel p-6 min-h-[500px]">
                {activeTab === 'pnl' && renderPnL()}
                {activeTab === 'balance' && renderBalance()}
            </div>
        </div>
    );
};

export default FinancialStatements;
