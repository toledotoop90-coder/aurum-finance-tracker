import React from 'react';
import { useStore } from '../../lib/store';
import PersonalSidebar from './PersonalSidebar';
import { Menu, X } from 'lucide-react';
import AppShell from './AppShell';

const PersonalLayout = ({ children }) => {
    const { isMobileOpen, setMobileOpen } = useStore();

    return (
        <AppShell>
            {/* Mobile Menu Button - Personal Style */}
            <button
                onClick={() => setMobileOpen(!isMobileOpen)}
                className="fixed top-4 left-4 z-50 p-2 bg-aurum-black border border-white/20 rounded-lg md:hidden text-white hover:bg-white/10 shadow-lg"
            >
                {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Backdrop for mobile */}
            {isMobileOpen && (
                <div
                    onClick={() => setMobileOpen(false)}
                    className="fixed inset-0 bg-black/90 z-40 md:hidden backdrop-blur-md animate-fade-in"
                />
            )}

            <PersonalSidebar />

            <main className="flex-1 p-8 overflow-y-auto h-screen transition-all md:ml-64 pt-20 md:pt-8 bg-[#0a0a0a] relative z-10 custom-scrollbar">
                <div className="max-w-6xl mx-auto">
                    {children}
                </div>
            </main>
        </AppShell>
    );
};

export default PersonalLayout;
