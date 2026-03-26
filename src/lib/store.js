import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useStore = create(
    persist(
        (set) => ({
            // UI State
            isPrivacyMode: false,
            togglePrivacy: () => set((state) => ({ isPrivacyMode: !state.isPrivacyMode })),

            isMobileOpen: false,
            setMobileOpen: (isOpen) => set({ isMobileOpen: isOpen }),
            toggleMobileMenu: () => set((state) => ({ isMobileOpen: !state.isMobileOpen })),

            // App Mode (Business vs Personal)
            appMode: 'business', // 'business' | 'personal'
            toggleAppMode: () => set((state) => ({ appMode: state.appMode === 'business' ? 'personal' : 'business' })),

            // Simulation State (Moved from App.jsx)
            simParams: {
                salesGrowth: 10,
                costReduction: 5,
                variableCost: 20,
                investment: 0
            },
            setSimParams: (params) => set({ simParams: params }),
            updateSimParam: (key, value) => set((state) => ({
                simParams: { ...state.simParams, [key]: value }
            })),

            // Personal Finance State
            personalAssets: [
                { id: 1, title: 'PPR', value: 450000, change: 12000, changePercent: 2.5, type: 'asset', details: 'Plan Personal de Retiro - Allianz', expectedReturn: 8 },
                { id: 2, title: 'Inversiones', value: 1250000, change: 45000, changePercent: 3.8, type: 'asset', details: 'GBM+ Portafolio', expectedReturn: 12 },
                { id: 3, title: 'Criptomonedas', value: 320000, change: -15000, changePercent: -4.5, type: 'asset', details: 'Bitso & Binance', expectedReturn: 15 },
                { id: 4, title: 'Efectivo', value: 150000, change: 5000, changePercent: 1.2, type: 'asset', details: 'Santander & HeyBanco', expectedReturn: 4 },
                { id: 5, title: 'Bienes Raíces', value: 4500000, change: 0, changePercent: 0.0, type: 'asset', details: 'Departamento CDMX', expectedReturn: 6 },
                { id: 6, title: 'Empresas', value: 2000000, change: 100000, changePercent: 5.2, type: 'asset', details: 'Valuación Aurum Nutrition', expectedReturn: 10 },
                { id: 7, title: 'Deudas', value: -250000, change: 10000, changePercent: -3.5, type: 'liability', details: 'Hipoteca Restante', expectedReturn: 0 }
            ],
            addPersonalAsset: (asset) => set((state) => ({ personalAssets: [...state.personalAssets, asset] })),
            updatePersonalAsset: (updatedAsset) => set((state) => ({
                personalAssets: state.personalAssets.map((asset) => asset.id === updatedAsset.id ? updatedAsset : asset)
            })),
            removePersonalAsset: (id) => set((state) => ({
                personalAssets: state.personalAssets.filter((asset) => asset.id !== id)
            })),

            // Personal Budget State
            personalBudget: [
                { id: 1, category: 'Vivienda', budget: 25000, actual: 24500, color: '#10b981', icon: 'Home' },
                { id: 2, category: 'Alimentos', budget: 8000, actual: 9200, color: '#f59e0b', icon: 'ShoppingBag' },
                { id: 3, category: 'Transporte', budget: 5000, actual: 3800, color: '#3b82f6', icon: 'Car' },
                { id: 4, category: 'Ocio', budget: 6000, actual: 7500, color: '#ec4899', icon: 'PartyPopper' },
                { id: 5, category: 'Salud', budget: 3000, actual: 1200, color: '#ef4444', icon: 'HeartPulse' },
                { id: 6, category: 'Inversión', budget: 15000, actual: 15000, color: '#D4AF37', icon: 'TrendingUp' },
            ],
            updatePersonalBudget: (updatedItem) => set((state) => ({
                personalBudget: state.personalBudget.map((item) => item.id === updatedItem.id ? updatedItem : item)
            })),
            addPersonalBudgetItem: (item) => set((state) => ({
                personalBudget: [...state.personalBudget, { ...item, id: Date.now() }]
            })),
            removePersonalBudgetItem: (id) => set((state) => ({
                personalBudget: state.personalBudget.filter((item) => item.id !== id)
            })),

            // Subscriptions (SaaS Killer)
            subscriptions: [
                { id: 1, name: 'Netflix', cost: 299, cycle: 'monthly', renewalDate: '2024-04-15', category: 'Entertainment', icon: 'Tv' },
                { id: 2, name: 'Spotify', cost: 129, cycle: 'monthly', renewalDate: '2024-04-20', category: 'Music', icon: 'Music' },
                { id: 3, name: 'Adobe Creative Cloud', cost: 1200, cycle: 'monthly', renewalDate: '2024-04-01', category: 'Software', icon: 'Laptop' },
                { id: 4, name: 'Amazon Prime', cost: 899, cycle: 'yearly', renewalDate: '2025-01-15', category: 'Shopping', icon: 'ShoppingCart' }
            ],
            addSubscription: (sub) => set((state) => ({ subscriptions: [...state.subscriptions, { ...sub, id: Date.now() }] })),
            removeSubscription: (id) => set((state) => ({ subscriptions: state.subscriptions.filter((sub) => sub.id !== id) })),

            // Personal Transactions (Cash Flow)
            personalTransactions: [
                { id: 1, date: '2024-03-20', description: 'Salario Aurum', amount: 45000, type: 'income', category: 'Salary' },
                { id: 2, date: '2024-03-21', description: 'Supermercado', amount: 3500, type: 'expense', category: 'Food' },
                { id: 3, date: '2024-03-22', description: 'Gasolina', amount: 1200, type: 'expense', category: 'Transport' },
                { id: 4, date: '2024-03-25', description: 'Restaurante', amount: 2500, type: 'expense', category: 'Entertainment' }
            ],
            addPersonalTransaction: (tx) => set((state) => ({ personalTransactions: [...state.personalTransactions, { ...tx, id: Date.now() }] })),
            updatePersonalTransaction: (updatedTx) => set((state) => ({
                personalTransactions: state.personalTransactions.map((tx) => tx.id === updatedTx.id ? updatedTx : tx)
            })),
            removePersonalTransaction: (id) => set((state) => ({
                personalTransactions: state.personalTransactions.filter((tx) => tx.id !== id)
            })),

            // Life Goals
            lifeGoals: [
                { id: 1, title: 'Casa en la Playa', targetAmount: 5000000, currentAmount: 1200000, deadline: '2030-01-01', icon: 'Home' },
                { id: 2, title: 'Viaje a Japón', targetAmount: 200000, currentAmount: 50000, deadline: '2025-06-01', icon: 'Plane' },
                { id: 3, title: 'Fondo de Emergencia', targetAmount: 300000, currentAmount: 150000, deadline: '2024-12-31', icon: 'Shield' }
            ],
            addLifeGoal: (goal) => set((state) => ({ lifeGoals: [...state.lifeGoals, { ...goal, id: Date.now() }] })),
            updateLifeGoal: (updatedGoal) => set((state) => ({
                lifeGoals: state.lifeGoals.map((goal) => goal.id === updatedGoal.id ? updatedGoal : goal)
            })),
            removeLifeGoal: (id) => set((state) => ({
                lifeGoals: state.lifeGoals.filter((goal) => goal.id !== id)
            })),

            // The Oracle Params
            oracleParams: {
                retirementAge: 60,
                lifeExpectancy: 90,
                inflationRate: 4.5,
                investmentReturn: 10,
                currentAge: 32,
                monthlyContribution: 15000,
                desiredMonthlyIncome: 80000
            },
            updateOracleParams: (params) => set((state) => ({ oracleParams: { ...state.oracleParams, ...params } }))
        }),
        {
            name: 'aurum-finance-storage', // unique name
        }
    ));
