import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { FinanceProvider } from '../../lib/financeContext';

const AppShell = ({ children }) => {
    // In a real app we might use a router, but for this single-page app we'll manage state here or in App
    // But AppShell usually wraps content. 
    // Wait, I need to pass the active tab state down or hoist it.
    // Ideally AppShell just provides the chrome.

    return (
        <div className="min-h-screen bg-aurum-black text-white font-sans selection:bg-aurum-gold selection:text-black">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-aurum-gray via-aurum-black to-aurum-black opacity-40 z-0 pointer-events-none"></div>

            {/* Texture overlay for premium feel */}
            <div className="absolute inset-0 opacity-[0.03] z-0 pointer-events-none" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}></div>

            <div className="relative z-10 flex">
                {/* Sidebar is rendered by App main component or here if we lift state. For now, let's assume App handles the layout composition to keep Shell flexible if we change routing. 
            Actually, let's make AppShell handle the layout structure only.
        */}
                {children}
            </div>
        </div>
    );
};

export default AppShell;
