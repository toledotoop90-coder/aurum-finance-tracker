import React, { useState } from 'react';
import { Flag, TrendingUp, Globe, Building2, Crown, ChevronRight, CheckCircle2, HelpCircle, AlertCircle } from 'lucide-react';
import RoadmapTracker from './RoadmapTracker';
import LaunchPad from './LaunchPad';

const PHASES = [
    {
        id: 1,
        title: "Fundación",
        subtitle: "Constitución y Legalidad",
        icon: Flag,
        status: "active", // active, completed, locked
        color: "text-aurum-gold",
        bg: "bg-aurum-gold/10",
        date: "Mes 1",
        description: "¿Qué es? Nacimiento legal. ¿Para qué? Existir ante la ley y proteger patrimonio."
    },
    {
        id: 2,
        title: "Lanzamiento",
        subtitle: "Go-to-Market & Hype",
        icon: TrendingUp,
        status: "active", // UNLOCKED
        color: "text-cyan-400",
        bg: "bg-cyan-500/10",
        date: "Mes 2-3",
        description: "¿Qué es? Validación de Mercado. ¿Para qué? Ventas reales y tracción inicial."
    },
    {
        id: 3,
        title: "Escalamiento",
        subtitle: "Expansión Regional",
        icon: Globe,
        status: "locked",
        color: "text-green-400",
        bg: "bg-green-500/10",
        date: "Año 1-2",
        description: "¿Qué es? Crecimiento masivo. ¿Para qué? Capturar mercado."
    },
    // ... (rest of phases unchanged)
];

const MasterTimeline = () => {
    const [selectedPhase, setSelectedPhase] = useState(2); // Default to latest active phase

    return (
        <div className="space-y-8 animate-fade-in">
            {/* ... (Header remains same) ... */}
            <div className="text-center mb-10 relative">
                <center>
                    <h2 className="text-4xl font-bold bg-gradient-to-r from-aurum-gold via-white to-aurum-gold bg-clip-text text-transparent mb-4 inline-flex items-center gap-3">
                        Estrategia Corporativa: Road to IPO
                        <div className="group relative inline-flex items-center cursor-help">
                            <HelpCircle size={24} className="text-gray-600 hover:text-aurum-gold transition-colors" />
                            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-80 bg-aurum-black border border-aurum-gold/30 p-4 rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-50 backdrop-blur-md text-left">
                                <h4 className="text-aurum-gold font-bold mb-1 text-base">Master Plan Estratégico</h4>
                                <p className="text-gray-300 text-xs leading-relaxed font-normal">
                                    Hoja de ruta a largo plazo. Define las <strong>5 Fases Críticas</strong> de madurez de la empresa, desde la constitución legal (hoy) hasta una eventual salida a bolsa (IPO).
                                    <br /><br />
                                    Sirve para no perder la visión macro mientras ejecutas el día a día.
                                </p>
                                <div className="absolute top-[-6px] left-1/2 -translate-x-1/2 w-3 h-3 bg-aurum-black border-l border-t border-aurum-gold/30 transform rotate-45"></div>
                            </div>
                        </div>
                    </h2>
                </center>
                <p className="text-gray-400 max-w-2xl mx-auto">
                    Visión estratégica de largo plazo para Aurum Nutrition, desde la constitución legal hasta la institucionalización y salida a bolsa.
                </p>
            </div>

            {/* Timeline Visual */}
            <div className="relative">
                {/* Connecting Line */}
                <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-800 -translate-y-1/2 z-0"></div>

                <div className="relative z-10 flex justify-between items-center px-4 overflow-x-auto pb-32 pt-4 scrollbar-hide">
                    {PHASES.map((phase) => {
                        const Icon = phase.icon;
                        const isSelected = selectedPhase === phase.id;
                        const isActive = phase.status === 'active';

                        return (
                            <button
                                key={phase.id}
                                onClick={() => isActive && setSelectedPhase(phase.id)}
                                disabled={!isActive}
                                className={`flex flex-col items-center gap-4 min-w-[150px] transition-all duration-300 group ${isSelected ? 'scale-110' : isActive ? 'opacity-70 hover:opacity-100' : 'opacity-40 grayscale cursor-not-allowed'
                                    }`}
                            >
                                <div className={`relative w-16 h-16 rounded-full flex items-center justify-center border-2 shadow-[0_0_20px_rgba(0,0,0,0.5)] transition-all ${isSelected
                                    ? `border-white ${phase.bg} shadow-[0_0_30px_rgba(255,255,255,0.2)]`
                                    : isActive
                                        ? `border-aurum-gold bg-black`
                                        : 'border-gray-800 bg-black'
                                    }`}>
                                    <Icon size={28} className={isSelected || isActive ? phase.color : 'text-gray-600'} />

                                    {isActive && !isSelected && (
                                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-black"></div>
                                    )}
                                </div>

                                <div className="text-center">
                                    <h3 className={`font-bold text-sm mb-1 ${isSelected ? 'text-white' : 'text-gray-500'} flex items-center gap-1 justify-center`}>
                                        {phase.title}
                                    </h3>
                                    <p className="text-[10px] text-gray-500 uppercase tracking-wider">{phase.date}</p>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Dynamic Content Area */}
            <div className="mt-8">
                {selectedPhase === 1 && <RoadmapTracker />}
                {selectedPhase === 2 && <LaunchPad />}

                {selectedPhase > 2 && (
                    <div className="glass-panel p-12 text-center border-dashed border-2 border-gray-700">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Crown size={40} className="text-gray-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-400 mb-2">Fase Futura: {PHASES.find(p => p.id === selectedPhase).title}</h3>
                        <p className="text-gray-500 max-w-lg mx-auto">
                            Esta etapa se desbloqueará conforme avances en la consolidación de Aurum Nutrition.
                            El enfoque actual debe mantenerse en la <span className="text-aurum-gold">Fase 1: Fundación</span>.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MasterTimeline;
