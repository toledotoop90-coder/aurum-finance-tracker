import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useFinance } from '../../lib/financeContext';

const OutcomeVisualizer = ({ params }) => {
    const { metrics, transactions } = useFinance();

    // Simple simulation logic
    const months = 12;
    const data = [];

    let currentBalance = metrics.balance + params.investment;

    // Calculate average monthly income/expense base
    const avgIncome = metrics.income / (transactions.length > 0 ? 1 : 1); // Simplification, would need date range
    const avgExpense = metrics.opex / (transactions.length > 0 ? 1 : 1);

    for (let i = 1; i <= months; i++) {
        // Growth is compounded monthly
        const growthFactor = Math.pow(1 + (params.salesGrowth / 100 / 12), i);

        // Fixed costs (OpEx) might reduce through efficiency
        const fixedCostFactor = 1 - (params.costReduction / 100);

        const simulatedRevenue = avgIncome * growthFactor;

        // Expense = Fixed OpEx (reduced) + Variable Costs (scaled with Revenue)
        const variableCostRatio = (params.variableCost || 0) / 100;
        const variableExpenses = simulatedRevenue * variableCostRatio;
        const fixedExpenses = avgExpense * fixedCostFactor;

        const totalSimulatedExpense = fixedExpenses + variableExpenses;
        const netProfit = simulatedRevenue - totalSimulatedExpense;

        currentBalance = currentBalance + netProfit;

        data.push({
            month: `Mes ${i}`,
            balance: currentBalance,
            ingresos: simulatedRevenue,
            gastos: totalSimulatedExpense,
            utilidad: netProfit
        });
    }

    return (
        <div className="glass-panel p-6 h-96">
            <h3 className="text-xl font-bold text-white mb-4">Proyección a 12 Meses</h3>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                    <XAxis dataKey="month" stroke="#666" />
                    <YAxis stroke="#666" tickFormatter={(val) => `$${val / 1000}k`} />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#1E1E1E', borderColor: '#333', color: '#fff' }}
                        cursor={{ fill: 'rgba(212,175,55,0.1)' }}
                    />
                    <Legend />
                    <Bar dataKey="balance" fill="#D4AF37" name="Balance Acumulado" />
                    <Bar dataKey="ingresos" fill="#10B981" name="Ingresos Proy." />
                    <Bar dataKey="gastos" fill="#EF4444" name="Gastos Proy." />
                    <Bar dataKey="utilidad" fill="#3B82F6" name="Utilidad Neta" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default OutcomeVisualizer;
