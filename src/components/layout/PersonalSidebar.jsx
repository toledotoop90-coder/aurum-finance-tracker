import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Wallet, TrendingUp, PieChart, Target, Eye, EyeOff, Sparkles, Building2, LogOut } from 'lucide-react';
import { useStore } from '../../lib/store';

const PersonalSidebar = () => {
    const { isPrivacyMode, togglePrivacy, isMobileOpen, setMobileOpen, toggleAppMode } = useStore();

    // Close mobile menu when items are clicked
    const handleItemClick = () => {
        setMobileOpen(false);
    };

    const personalItems = [
        { path: '/personal/dashboard', label: 'Overview', icon: LayoutDashboard },
        { path: '/personal/wealth', label: 'Wealth & Assets', icon: Sparkles },
        { path: '/personal/cashflow', label: 'Cash Flow', icon: Wallet },
        { path: '/personal/goals', label: 'Life Goals', icon: Target },
        { path: '/personal/oracle', label: 'The Oracle', icon: Eye },
    ];

    return (
        <aside className={`fixed left-0 top-0 h-screen w-64 bg-black border-r border-white/10 flex flex-col z-50 transition-transform duration-300 md:translate-x-0 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="p-8 border-b border-white/5">
                <h1 className="text-xl font-light text-white tracking-[0.2em] uppercase text-center">
                    Aurum <span className="font-bold text-aurum-gold">Private</span>
                </h1>
            </div>

            <nav className="flex-1 p-6 space-y-4">
                {personalItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={handleItemClick}
                            className={({ isActive }) => `w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 group ${isActive
                                ? 'bg-white/5 text-white shadow-lg shadow-white/5'
                                : 'text-gray-500 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <Icon size={18} className="transition-colors" />
                            <span className="font-medium text-sm tracking-wide">{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <div className="p-6 border-t border-white/5 space-y-4">
                <button
                    onClick={togglePrivacy}
                    className="w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 text-gray-500 hover:text-white hover:bg-white/5"
                >
                    {isPrivacyMode ? <EyeOff size={18} /> : <Eye size={18} />}
                    <span className="font-medium text-sm">Privacy Mode</span>
                </button>

                <button
                    onClick={() => {
                        toggleAppMode();
                        window.location.href = '/business/dashboard'; // Force redirect to business
                    }}
                    className="w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 text-aurum-gold hover:bg-aurum-gold/10 border border-aurum-gold/20"
                >
                    <Building2 size={18} />
                    <span className="font-medium text-sm">Switch to Business</span>
                </button>
            </div>
        </aside>
    );
};
export default PersonalSidebar;
