import React, { useMemo } from 'react';
import { useFinance } from '../../lib/financeContext';
import { ShieldCheck, AlertTriangle, FileCheck, Landmark } from 'lucide-react';
import SmartInput from '../inputs/SmartInput';

const TaxVault = () => {
    const { transactions, updateTransaction } = useFinance();

    // Default IVA calculation
    const IVA_RATE = 0.16;
    const ISR_RATE_ESTIMATE = 0.30; // 30% flat for estimation

    const taxData = useMemo(() => {
        let cobradoIVA = 0;
        let pagadoIVA = 0;
        let taxableIncome = 0;
        let deductibleExpenses = 0;

        transactions.forEach(t => {
            if (t.type === 'income') {
                // Assuming all income has IVA for simplicity, or 0 if not applicable
                const baseAmount = t.amount / (1 + IVA_RATE);
                cobradoIVA += t.amount - baseAmount;
                taxableIncome += baseAmount;
            } else if (t.type === 'expense') {
                // Check if manually tagged as non-deductible? Assuming all deductible by default unless flagged
                // Let's assume expenses are inclusive of IVA
                // We will add a toggle later, for now assume 100% deductible
                const isDeductible = t.isDeductible !== false; // Default true

                if (isDeductible) {
                    const baseAmount = t.amount / (1 + IVA_RATE);
                    pagadoIVA += t.amount - baseAmount;
                    deductibleExpenses += baseAmount;
                }
            }
        });

        const ivaPorPagar = Math.max(0, cobradoIVA - pagadoIVA);
        const ivaAFavor = Math.max(0, pagadoIVA - cobradoIVA);

        const utiliadFiscal = Math.max(0, taxableIncome - deductibleExpenses);
        const isrEstimado = utiliadFiscal * ISR_RATE_ESTIMATE;

        const totalImpuestos = ivaPorPagar + isrEstimado;

        return {
            cobradoIVA,
            pagadoIVA,
            ivaPorPagar,
            ivaAFavor,
            taxableIncome,
            deductibleExpenses,
            utiliadFiscal,
            isrEstimado,
            totalImpuestos
        };
    }, [transactions]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount);
    };

    return (
        <div className="space-y-8 animate-fade-in text-white">
            <div className="mb-8">
                <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
                    <span className="w-2 h-8 bg-gradient-to-b from-red-500 to-red-700 rounded-full"></span>
                    Bóveda Fiscal
                </h2>
                <p className="text-gray-400">Estimación de obligaciones fiscales (IVA + ISR) en tiempo real. Protege tu flujo de efectivo.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* 1. IMPUESTOS TOTALES (LO QUE NO ES TUYO) */}
                <div className="glass-panel p-6 bg-red-900/10 border-red-500/30 flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute -right-4 -top-4 opacity-10 text-red-500">
                        <Landmark size={150} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-red-500/20 rounded-lg text-red-500">
                                <AlertTriangle size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-200">Reserva SAT Sugerida</h3>
                        </div>
                        <p className="text-4xl font-bold font-mono text-white mb-1">{formatCurrency(taxData.totalImpuestos)}</p>
                        <p className="text-xs text-red-300">Debes tener este dinero separado.</p>
                    </div>
                </div>

                {/* 2. IVA STATUS */}
                <div className="glass-panel p-6">
                    <h3 className="text-lg font-bold text-gray-200 mb-6 flex items-center gap-2">
                        <FileCheck size={20} className="text-gray-400" /> Estatus de IVA
                    </h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-400">IVA Trasladado (Cobrado)</span>
                            <span className="text-red-400 font-mono">+ {formatCurrency(taxData.cobradoIVA)}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-400">IVA Acreditable (Pagado)</span>
                            <span className="text-green-400 font-mono">- {formatCurrency(taxData.pagadoIVA)}</span>
                        </div>
                        <div className="h-px bg-gray-700 my-2"></div>
                        <div className="flex justify-between items-center font-bold text-lg">
                            <span className={taxData.ivaPorPagar > 0 ? "text-red-400" : "text-green-400"}>
                                {taxData.ivaPorPagar > 0 ? "A PAGAR" : "A FAVOR"}
                            </span>
                            <span className={taxData.ivaPorPagar > 0 ? "text-red-400" : "text-green-400"}>
                                {formatCurrency(taxData.ivaPorPagar || taxData.ivaAFavor)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 3. ISR STATUS */}
                <div className="glass-panel p-6">
                    <h3 className="text-lg font-bold text-gray-200 mb-6 flex items-center gap-2">
                        <ShieldCheck size={20} className="text-gray-400" /> Estimación ISR
                    </h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-400">Utilidad Fiscal</span>
                            <span className="text-white font-mono">{formatCurrency(taxData.utiliadFiscal)}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-400">Tasa Estimada</span>
                            <span className="text-white font-mono">30%</span>
                        </div>
                        <div className="h-px bg-gray-700 my-2"></div>
                        <div className="flex justify-between items-center font-bold text-lg">
                            <span className="text-gray-200">ISR Estimado</span>
                            <span className="text-white">
                                {formatCurrency(taxData.isrEstimado)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* DEDUCTIBLE TOGGLE FOR RECENT EXPENSES */}
            <div className="glass-panel p-6 mt-8">
                <h3 className="text-xl font-bold text-white mb-4">Revisión de Deducibles</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="text-gray-400 border-b border-gray-700">
                                <th className="p-3">Fecha</th>
                                <th className="p-3">Concepto</th>
                                <th className="p-3">Monto</th>
                                <th className="p-3">Deducible?</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions
                                .filter(t => t.type === 'expense')
                                .slice(0, 10) // Show last 10
                                .map(t => (
                                    <tr key={t.id} className="border-b border-gray-800 hover:bg-white/5">
                                        <td className="p-3 text-gray-400">{t.date}</td>
                                        <td className="p-3 text-white">{t.description}</td>
                                        <td className="p-3 text-white font-mono">{formatCurrency(t.amount)}</td>
                                        <td className="p-3">
                                            <button
                                                onClick={() => updateTransaction({ ...t, isDeductible: !(t.isDeductible !== false) })}
                                                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${t.isDeductible !== false
                                                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                                        : 'bg-red-500/20 text-red-400 border border-red-500/30'
                                                    }`}
                                            >
                                                {t.isDeductible !== false ? 'SI DEDUCIBLE' : 'NO DEDUCIBLE'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TaxVault;
