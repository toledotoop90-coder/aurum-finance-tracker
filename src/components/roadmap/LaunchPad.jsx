import React, { useState } from 'react';
import { CheckCircle2, Circle, Clock, Rocket, AlertTriangle } from 'lucide-react';
import { LAUNCH_PHASES } from './launchData';
import { toast } from 'sonner';

const LaunchPad = () => {
    // Local state for persistence for now (would move to context later if needed globally)
    const [progress, setProgress] = useState(() => {
        const saved = localStorage.getItem('aurum_launch_progress');
        return saved ? JSON.parse(saved) : {};
    });

    const toggleTask = (taskId) => {
        const newProgress = { ...progress, [taskId]: !progress[taskId] };
        setProgress(newProgress);
        localStorage.setItem('aurum_launch_progress', JSON.stringify(newProgress));

        if (newProgress[taskId]) {
            toast.success('¡Tarea completada!');
        }
    };

    // Calculate days to hypothetical launch (e.g., 30 days from now)
    const launchDate = new Date();
    launchDate.setDate(launchDate.getDate() + 30);
    const daysLeft = 30; // Static for demo

    return (
        <div className="space-y-8 animate-fade-in">
            {/* HERRO BANNER */}
            <div className="glass-panel p-8 relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-6 border-aurum-gold/30">
                <div className="absolute inset-0 bg-gradient-to-r from-aurum-gold/10 to-purple-900/40 z-0"></div>

                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-widest animate-pulse">Live Ops</span>
                        <h2 className="text-3xl font-bold text-white flex items-center gap-2">
                            <Rocket className="text-aurum-gold" /> Misión: Go-to-Market
                        </h2>
                    </div>
                    <p className="text-gray-300 max-w-xl">
                        Protocolo de lanzamiento activado. Ejecuta estas 3 fases en paralelo para asegurar un impacto máximo en el día 1.
                    </p>
                </div>

                <div className="relative z-10 flex flex-col items-center bg-black/40 p-4 rounded-xl border border-white/10 backdrop-blur-md">
                    <span className="text-gray-400 text-xs uppercase tracking-widest mb-1">T-Minus Launch</span>
                    <div className="text-4xl font-mono font-bold text-white flex items-baseline gap-1">
                        {daysLeft} <span className="text-base text-gray-500 font-sans">Días</span>
                    </div>
                </div>
            </div>

            {/* PHASES GRID */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {LAUNCH_PHASES.map((phase) => (
                    <div key={phase.id} className={`glass-panel p-0 overflow-hidden flex flex-col h-full border-t-4 ${phase.color.replace('text-', 'border-')}`}>
                        {/* Header */}
                        <div className={`p-6 ${phase.bg} border-b border-white/5`}>
                            <div className="flex justify-between items-start mb-2">
                                <div className={`p-3 bg-black/30 rounded-lg ${phase.color}`}>
                                    <phase.icon size={24} />
                                </div>
                                <div className="text-right">
                                    <span className="text-2xl font-bold text-white font-mono">
                                        {phase.tasks.filter(t => progress[t.id]).length}/{phase.tasks.length}
                                    </span>
                                </div>
                            </div>
                            <h3 className="text-xl font-bold text-white">{phase.title}</h3>
                            <p className={`text-sm ${phase.color} opacity-80 uppercase tracking-wider font-bold`}>{phase.subtitle}</p>
                        </div>

                        {/* Tasks */}
                        <div className="p-4 space-y-3 flex-1 bg-black/20">
                            {phase.tasks.map((task) => {
                                const isDone = progress[task.id];
                                return (
                                    <button
                                        key={task.id}
                                        onClick={() => toggleTask(task.id)}
                                        className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 group ${isDone
                                                ? 'bg-green-500/10 border-green-500/30'
                                                : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20'
                                            }`}
                                    >
                                        <div className={`mt-0.5 shrink-0 transition-colors ${isDone ? 'text-green-400' : 'text-gray-600 group-hover:text-gray-400'}`}>
                                            {isDone ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                                        </div>
                                        <div>
                                            <h4 className={`text-sm font-bold mb-0.5 transition-colors ${isDone ? 'text-green-100 line-through opacity-50' : 'text-gray-200'}`}>
                                                {task.title}
                                            </h4>
                                            <p className={`text-xs ${isDone ? 'text-green-200/50' : 'text-gray-500'}`}>
                                                {task.desc}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex items-start gap-3 p-4 bg-yellow-900/20 border border-yellow-700/30 rounded-xl">
                <AlertTriangle className="text-yellow-500 shrink-0" size={20} />
                <p className="text-sm text-yellow-200/80">
                    <strong>Nota Estratégica:</strong> No inicies anuncios pagados (Ads) hasta tener al menos 9 posts orgánicos de alta calidad en Instagram y el video de "Unboxing" anclado en TikTok.
                </p>
            </div>
        </div>
    );
};

export default LaunchPad;
