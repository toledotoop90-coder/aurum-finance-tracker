import React, { createContext, useContext, useState, useEffect } from 'react';
import { calculateTotals } from './calculations';

const FinanceContext = createContext();

export const useFinance = () => {
    const context = useContext(FinanceContext);
    if (!context) throw new Error('useFinance must be used within a FinanceProvider');
    return context;
};

const INITIAL_TRANSACTIONS = [
    // Seed data for demo (Dynamic Date)
    { id: '1', type: 'income', category: 'Inversión', amount: 500000, date: new Date().toISOString().split('T')[0], description: 'Capital Seed', isCapex: false },
    { id: '3', type: 'expense', category: 'Operativo', amount: 12000, date: new Date().toISOString().split('T')[0], description: 'Renta Mes 1', isCapex: false },
];

const INITIAL_SUBSCRIPTIONS = [
    { id: 1, name: 'Adobe Creative Cloud', amount: 1200, cycle: 'Mensual', nextDate: '2026-02-15', category: 'Software' },
    { id: 2, name: 'Google Workspace', amount: 450, cycle: 'Mensual', nextDate: '2026-02-01', category: 'Operativo' },
    { id: 3, name: 'Shopify Plus', amount: 2000, cycle: 'Mensual', nextDate: '2026-02-10', category: 'Ventas' },
    { id: 4, name: 'Zoom Pro', amount: 300, cycle: 'Mensual', nextDate: '2026-02-20', category: 'Software' },
];

const INITIAL_GOALS = [
    { id: 1, title: 'Oficina Nueva', target: 500000, saved: 150000, color: 'from-amber-400 to-orange-500', icon: '🏢' },
    { id: 2, title: 'Fondo de Emergencia', target: 100000, saved: 85000, color: 'from-blue-400 to-cyan-500', icon: '🛡️' },
    { id: 3, title: 'MacBook Pro M4', target: 60000, saved: 12000, color: 'from-purple-400 to-pink-500', icon: '💻' },
];

export const FinanceProvider = ({ children }) => {
    const [transactions, setTransactions] = useState(() => {
        const saved = localStorage.getItem('aurum_transactions');
        return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    });

    const [metrics, setMetrics] = useState({ income: 0, expenses: 0, capex: 0, opex: 0, balance: 0 });

    const [editingTransaction, setEditingTransaction] = useState(null);



    // Budgeting State
    const [budgets, setBudgets] = useState(() => {
        const saved = localStorage.getItem('aurum_budgets');
        return saved ? JSON.parse(saved) : {
            'Operativo': 5000,
            'Marketing': 3000,
            'Nómina': 20000,
            'Inventario': 10000,
            'Constitución': 15000,
            'Inversión': 0
        };
    });

    useEffect(() => {
        localStorage.setItem('aurum_transactions', JSON.stringify(transactions));
        setMetrics(calculateTotals(transactions));
    }, [transactions]);

    useEffect(() => {
        localStorage.setItem('aurum_budgets', JSON.stringify(budgets));
    }, [budgets]);

    const updateBudget = (category, limit) => {
        setBudgets(prev => ({ ...prev, [category]: limit }));
    };

    const addTransaction = (transaction) => {
        setTransactions(prev => [...prev, { ...transaction, id: crypto.randomUUID(), date: new Date().toISOString().split('T')[0] }]);
    };

    const updateTransaction = (updatedTransaction) => {
        setTransactions(prev => prev.map(t => t.id === updatedTransaction.id ? updatedTransaction : t));
        setEditingTransaction(null); // Exit edit mode
    };

    const removeTransaction = (id) => {
        setTransactions(prev => prev.filter(t => t.id !== id));
    };

    // Inventory State
    const [products, setProducts] = useState(() => {
        const saved = localStorage.getItem('aurum_products');
        return saved ? JSON.parse(saved) : [
            { id: 'p1', sku: 'MC-001', name: 'Magnesio Citrato (Polvo)', cost: 150, price: 450, stock: 120, minStock: 50 },
            { id: 'p2', sku: 'O3-001', name: 'Omega 3 Premium', cost: 200, price: 600, stock: 45, minStock: 30 }
        ];
    });

    useEffect(() => {
        localStorage.setItem('aurum_products', JSON.stringify(products));
    }, [products]);

    const addProduct = (product) => {
        setProducts(prev => [...prev, { ...product, id: crypto.randomUUID() }]);
    };

    const updateProduct = (updatedProduct) => {
        setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    };

    const deleteProduct = (id) => {
        setProducts(prev => prev.filter(p => p.id !== id));
    };

    // Subscriptions State (SaaS Killer)
    const [subscriptions, setSubscriptions] = useState(() => {
        const saved = localStorage.getItem('aurum_subscriptions');
        return saved ? JSON.parse(saved) : INITIAL_SUBSCRIPTIONS;
    });

    useEffect(() => {
        localStorage.setItem('aurum_subscriptions', JSON.stringify(subscriptions));
    }, [subscriptions]);

    const addSubscription = (sub) => {
        setSubscriptions(prev => [...prev, { ...sub, id: Date.now() }]);
    };

    const removeSubscription = (id) => {
        setSubscriptions(prev => prev.filter(s => s.id !== id));
    };

    // Goals State (Dream Boards)
    const [goals, setGoals] = useState(() => {
        const saved = localStorage.getItem('aurum_goals');
        return saved ? JSON.parse(saved) : INITIAL_GOALS;
    });

    useEffect(() => {
        localStorage.setItem('aurum_goals', JSON.stringify(goals));
    }, [goals]);

    const addGoal = (goal) => {
        setGoals(prev => [...prev, { ...goal, id: Date.now() }]);
    };

    const updateGoal = (id, updates) => {
        setGoals(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g));
    };

    const removeGoal = (id) => {
        setGoals(prev => prev.filter(g => g.id !== id));
    };

    return (
        <FinanceContext.Provider value={{
            transactions,
            metrics,
            addTransaction,
            removeTransaction,
            updateTransaction,
            editingTransaction,
            setEditingTransaction,

            budgets,
            updateBudget,
            products,
            addProduct,
            addProduct,
            updateProduct,
            deleteProduct,

            subscriptions,
            addSubscription,
            removeSubscription,

            goals,
            addGoal,
            updateGoal,
            removeGoal
        }}>
            {children}
        </FinanceContext.Provider>
    );
};
