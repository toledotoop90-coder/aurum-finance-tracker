import React from 'react';
import { useStore } from '../../lib/store';
import Sidebar from './Sidebar';
import { Menu, X } from 'lucide-react';
import AppShell from './AppShell';

const BusinessLayout = ({ children }) => {
    const { isMobileOpen, setMobileOpen } = useStore();

    return (
        <AppShell>
            {/* Mobile Menu Button */}
            <button
                onClick={() => setMobileOpen(!isMobileOpen)}
                className="fixed top-4 left-4 z-50 p-2 bg-aurum-dark border border-aurum-gold rounded-lg md:hidden text-aurum-gold hover:bg-aurum-gold/10 shadow-lg"
            >
                {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Backdrop for mobile */}
            {isMobileOpen && (
                <div
                    onClick={() => setMobileOpen(false)}
                    className="fixed inset-0 bg-black/80 z-40 md:hidden backdrop-blur-sm animate-fade-in"
                />
            )}

            <Sidebar mode="business" />

            <main className="flex-1 p-8 overflow-y-auto h-screen transition-all md:ml-64 pt-20 md:pt-8 bg-aurum-black/90 relative z-10 custom-scrollbar">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </AppShell>
    );
};

export default BusinessLayout;
