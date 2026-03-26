import { formatCurrency } from './calculations';

export const generateInsights = (metrics, budgets, transactions, products) => {
    const insights = [];

    // 1. Burn Rate Alert
    if (metrics.balance < metrics.opex * 2) {
        insights.push({
            id: 'burn-critical',
            type: 'critical',
            title: 'Pista de Aterrizaje Corta',
            message: `Tu efectivo (${formatCurrency(metrics.balance)}) cubre menos de 2 meses de operación. Prioriza ventas o reduce gastos.`,
            action: 'Ver Runway'
        });
    }

    // 2. Budget Overflow
    Object.entries(budgets).forEach(([category, limit]) => {
        // Calculate spend for this category (simplified for demo, ideally filter by month)
        const spent = transactions
            .filter(t => t.type === 'expense' && t.category === category)
            .reduce((acc, t) => acc + t.amount, 0);

        if (spent > limit) {
            insights.push({
                id: `budget-${category}`,
                type: 'warning',
                title: `Presupuesto Excedido: ${category}`,
                message: `Has gastado ${formatCurrency(spent)} de tu límite de ${formatCurrency(limit)}.`,
                action: 'Ver Presupuestos'
            });
        }
    });

    // 3. Inventory Stockouts
    const lowStockItems = products.filter(p => p.stock <= p.minStock);
    if (lowStockItems.length > 0) {
        insights.push({
            id: 'stock-low',
            type: 'warning',
            title: 'Inventario Crítico',
            message: `${lowStockItems.length} productos están por debajo del nivel mínimo. Reordena pronto.`,
            action: 'Ver Inventario'
        });
    }

    // 4. Positive Cashflow (Kudos)
    if (metrics.income > metrics.expenses && metrics.income > 0) {
        insights.push({
            id: 'profit-good',
            type: 'success',
            title: 'Flujo de Caja Positivo',
            message: `¡Bien hecho! Estás generando ${formatCurrency(metrics.income - metrics.expenses)} de utilidad neta este periodo.`,
            action: 'Ver P&L'
        });
    }

    // 5. High Marketing Spend (ROI Check)
    const marketingSpend = transactions
        .filter(t => t.category === 'Marketing' || t.category === 'Publicidad')
        .reduce((acc, t) => acc + t.amount, 0);

    if (marketingSpend > metrics.income * 0.3 && metrics.income > 0) {
        insights.push({
            id: 'marketing-high',
            type: 'info',
            title: 'Gasto Alto en Marketing',
            message: `Estás invirtiendo el 30%+ de tus ingresos en publicidad. Asegúrate de que tu ROAS sea mayor a 3x.`,
            action: 'Ver Unit Economics'
        });
    }

    return insights;
};
