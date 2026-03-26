import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Wallet, TrendingUp, PieChart, Info, Milestone, Map, FileText, Eye, EyeOff, Calculator, Package, Hexagon, Activity, Landmark, CreditCard, Target, Sparkles } from 'lucide-react';
import { useStore } from '../../lib/store';

const Sidebar = () => {
    const { isPrivacyMode, togglePrivacy, isMobileOpen, setMobileOpen, appMode, toggleAppMode } = useStore();

    // Close mobile menu when items are clicked
    const handleItemClick = () => {
        setMobileOpen(false);
    };

    const businessItems = [
        { path: '/business/dashboard', label: 'Panorama General', icon: LayoutDashboard },
        { path: '/business/transactions', label: 'Movimientos', icon: Wallet },
        { path: '/business/flow', label: 'Financial Flow', icon: Activity },
        { path: '/business/budget', label: 'Control Presupuestal', icon: PieChart },
        { path: '/business/tax', label: 'Tax Vault', icon: Landmark },
        { path: '/business/financial', label: 'Estados Financieros', icon: FileText },
        { path: '/business/subscriptions', label: 'SaaS Killer', icon: CreditCard },
        { path: '/business/goals', label: 'Dream Boards', icon: Target },
        { path: '/business/inventory', label: 'Inventario', icon: Package },
        { path: '/business/tools', label: 'Herramientas', icon: Calculator },
        { path: '/business/products', label: 'Product Lab', icon: Package },
        { path: '/business/roadmap', label: 'Estrategia Corporativa', icon: Map },
        { path: '/business/projections', label: 'Proyecciones', icon: TrendingUp },
        { path: '/business/simulation', label: 'Simulador de Éxito', icon: Milestone },
        { path: '/business/oracle', label: 'THE ORACLE', icon: Sparkles },
    ];

    const personalItems = [
        { path: '/personal/dashboard', label: 'Personal Dashboard', icon: LayoutDashboard },
        { path: '/personal/wealth', label: 'Fortuna & Activos', icon: Sparkles },
        { path: '/personal/budget', label: 'Presupuesto Personal', icon: PieChart },
        { path: '/personal/goals', label: 'Metas de Vida', icon: Target },
        { path: '/personal/oracle', label: 'Personal Oracle', icon: Eye },
    ];

    const menuItems = appMode === 'business' ? businessItems : personalItems;

    return (
        <aside className={`fixed left-0 top-0 h-screen w-64 bg-aurum-dark border-r border-aurum-gray flex flex-col z-50 transition-transform duration-300 md:translate-x-0 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="p-6 border-b border-aurum-gray">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-aurum-gold to-white bg-clip-text text-transparent tracking-wider">
                    AURUM
                </h1>
                <p className="text-xs text-aurum-gold-dark mt-1 tracking-widest uppercase">Finance Tracker</p>

                {/* Mode Switcher */}
                <div className="mt-4 flex bg-aurum-black rounded-lg p-1 border border-aurum-gray/50">
                    <button
                        onClick={appMode === 'personal' ? toggleAppMode : undefined}
                        className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium transition-all ${appMode === 'business'
                            ? 'bg-aurum-gold text-black shadow-sm'
                            : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Negocio
                    </button>
                    <button
                        onClick={appMode === 'business' ? toggleAppMode : undefined}
                        className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium transition-all ${appMode === 'personal'
                            ? 'bg-aurum-gold text-black shadow-sm'
                            : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Personal
                    </button>
                </div>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={handleItemClick}
                            className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group ${isActive
                                ? 'bg-aurum-gold/10 text-aurum-gold border border-aurum-gold/20 shadow-[0_0_15px_rgba(212,175,55,0.1)]'
                                : 'text-gray-400 hover:bg-aurum-gray hover:text-white'
                                }`}
                        >
                            <Icon size={20} className="transition-colors group-hover:text-white" />
                            <span className="font-medium">{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-aurum-gray">
                <div className="bg-aurum-black/50 p-3 rounded-lg border border-aurum-gray/50">
                    <p className="text-xs text-gray-500 mb-1">Estado del Sistema</p>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <span className="text-xs text-green-500">Operativo</span>
                    </div>
                </div>
            </div>
            <div className="p-4 border-t border-gray-800">
                <button
                    onClick={togglePrivacy}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 border ${isPrivacyMode
                        ? 'bg-aurum-gold/10 border-aurum-gold text-aurum-gold'
                        : 'bg-gray-800/50 border-transparent text-gray-400 hover:text-white hover:bg-gray-800'
                        }`}
                >
                    {isPrivacyMode ? <EyeOff size={20} /> : <Eye size={20} />}
                    <span className="font-medium text-sm">
                        {isPrivacyMode ? 'Modo Privado ON' : 'Modo Privado OFF'}
                    </span>
                </button>
            </div>
        </aside>
    );
};
export default Sidebar;
