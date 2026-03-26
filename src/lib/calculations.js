export const calculateTotals = (transactions) => {
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((acc, curr) => acc + Number(curr.amount), 0);

    const expenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, curr) => acc + Number(curr.amount), 0);

    const capex = transactions
        .filter(t => t.type === 'expense' && t.isCapex)
        .reduce((acc, curr) => acc + Number(curr.amount), 0);

    const opex = transactions
        .filter(t => t.type === 'expense' && !t.isCapex)
        .reduce((acc, curr) => acc + Number(curr.amount), 0);

    return { income, expenses, capex, opex, balance: income - expenses };
};

export const calculateDateRange = (transactions) => {
    if (!transactions.length) return 1;
    const dates = transactions.map(t => new Date(t.date).getTime());
    const min = Math.min(...dates);
    const max = Math.max(...dates);
    // Approximate months difference (30 days)
    const diffTime = Math.abs(max - min);
    const diffMonths = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 30));
    return diffMonths || 1;
};

export const calculateBurnRate = (transactions) => {
    const months = calculateDateRange(transactions);
    const opex = transactions
        .filter(t => t.type === 'expense' && !t.isCapex)
        .reduce((acc, curr) => acc + Number(curr.amount), 0);

    return opex / months;
};

export const calculateRunway = (balance, burnRate) => {
    if (burnRate <= 0) return Infinity;
    return balance / burnRate;
};

export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
        minimumFractionDigits: 2
    }).format(amount);
};
