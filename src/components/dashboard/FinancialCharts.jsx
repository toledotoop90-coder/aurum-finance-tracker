import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { useFinance } from '../../lib/financeContext';

const FinancialCharts = () => {
    const { transactions } = useFinance();

    // Prepare data for Area Chart (Income vs Expense over time)
    // Group by date (simplified for now)
    const dataByDate = transactions.reduce((acc, curr) => {
        const date = curr.date;
        if (!acc[date]) acc[date] = { date, income: 0, expense: 0 };
        if (curr.type === 'income') acc[date].income += Number(curr.amount);
        if (curr.type === 'expense') acc[date].expense += Number(curr.amount);
        return acc;
    }, {});

    const areaData = Object.values(dataByDate).sort((a, b) => new Date(a.date) - new Date(b.date));

    // Prepare data for Pie Chart (Expense by Category)
    const expensesByCategory = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, curr) => {
            if (!acc[curr.category]) acc[curr.category] = 0;
            acc[curr.category] += Number(curr.amount);
            return acc;
        }, {});

    const pieData = Object.entries(expensesByCategory).map(([name, value]) => ({ name, value }));
    const COLORS = ['#D4AF37', '#AA8C2C', '#F4CF57', '#665C3B', '#332E1E'];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel p-6">
                <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                    <span className="w-1 h-6 bg-aurum-gold rounded-full"></span>
                    Flujo de Caja
                </h3>
                <div className="h-64 w-full min-h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={areaData}>
                            <defs>
                                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                            <XAxis dataKey="date" stroke="#666" tick={{ fill: '#666' }} />
                            <YAxis stroke="#666" tick={{ fill: '#666' }} tickFormatter={(value) => `$${value / 1000}k`} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1E1E1E', borderColor: '#333', color: '#fff' }}
                                itemStyle={{ color: '#fff' }}
                            />
                            <Area type="monotone" dataKey="income" stroke="#D4AF37" fillOpacity={1} fill="url(#colorIncome)" name="Ingresos" />
                            <Area type="monotone" dataKey="expense" stroke="#EF4444" fillOpacity={1} fill="url(#colorExpense)" name="Gastos" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="glass-panel p-6">
                <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                    <span className="w-1 h-6 bg-aurum-gold rounded-full"></span>
                    Desglose de Gastos
                </h3>
                <div className="h-64 w-full min-h-[300px]">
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
                            >
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(0,0,0,0)" />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1E1E1E', borderColor: '#333', color: '#fff' }}
                                itemStyle={{ color: '#fff' }}
                            />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default FinancialCharts;
