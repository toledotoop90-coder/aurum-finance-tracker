import React, { useState, useEffect } from 'react';
import { ROADMAP_DATA, GENERAL_TIPS, ALERTS } from './roadmapData';
import { CheckCircle, Circle, AlertTriangle, Info, ChevronDown, ChevronRight, ExternalLink, Calendar, Paperclip, FileText } from 'lucide-react';

const RoadmapTracker = () => {
    // State now stores objects: { completed: boolean, date: string, evidence: string }
    const [taskState, setTaskState] = useState(() => {
        const saved = localStorage.getItem('aurum_roadmap_progress');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                // Migration check: if values are just booleans, convert them
                if (Object.values(parsed).some(val => typeof val === 'boolean')) {
                    const migrated = {};
                    Object.keys(parsed).forEach(key => {
                        migrated[key] = {
                            completed: parsed[key],
                            date: new Date().toISOString().split('T')[0],
                            evidence: null
                        };
                    });
                    return migrated;
                }
                return parsed;
            } catch (e) {
                return {};
            }
        }
        return {};
    });

    const [expandedWeeks, setExpandedWeeks] = useState({ 1: true });

    // Save to localStorage whenever taskState changes
    useEffect(() => {
        localStorage.setItem('aurum_roadmap_progress', JSON.stringify(taskState));
    }, [taskState]);

    // Calculate progress
    const totalTasks = ROADMAP_DATA.reduce((acc, week) =>
        acc + week.days.reduce((dAcc, day) => dAcc + day.tasks.length, 0), 0);

    // Count completed tasks based on the new object structure
    const completedCount = Object.values(taskState).filter(t => t?.completed).length;
    const progressPercentage = Math.round((completedCount / totalTasks) * 100);

    const toggleTask = (taskId) => {
        setTaskState(prev => {
            const current = prev[taskId] || { completed: false, date: '', evidence: null };
            return {
                ...prev,
                [taskId]: {
                    ...current,
                    completed: !current.completed,
                    date: !current.completed ? new Date().toISOString().split('T')[0] : current.date // Set date mainly on completion
                }
            };
        });
    };

    const updateDate = (taskId, newDate) => {
        setTaskState(prev => ({
            ...prev,
            [taskId]: {
                ...(prev[taskId] || { completed: false, evidence: null }),
                date: newDate
            }
        }));
    };

    const handleFileUpload = (taskId) => {
        // Simulation of file upload
        const fileName = window.prompt("Nombre del archivo de evidencia (simulación):", "acta_constitutiva.pdf");
        if (fileName) {
            setTaskState(prev => ({
                ...prev,
                [taskId]: {
                    ...(prev[taskId] || { completed: false, date: '' }),
                    evidence: fileName
                }
            }));
        }
    };

    const toggleWeek = (weekId) => {
        setExpandedWeeks(prev => ({
            ...prev,
            [weekId]: !prev[weekId]
        }));
    };

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header Section */}
            <div className="bg-aurum-black/40 p-6 rounded-2xl border border-aurum-gray/30 backdrop-blur-sm">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div>
                        <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                            <Calendar className="text-aurum-gold" />
                            Roadmap: Setup & Launch
                        </h2>
                        <p className="text-gray-400">Guía paso a paso para la formalización de Aurum Nutrition.</p>
                    </div>
                    <div className="flex flex-col items-end min-w-[200px]">
                        <span className="text-4xl font-bold text-aurum-gold">{progressPercentage}%</span>
                        <span className="text-sm text-gray-500 uppercase tracking-wider">Completado</span>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-aurum-gold to-yellow-300 transition-all duration-1000 ease-out"
                        style={{ width: `${progressPercentage}%` }}
                    ></div>
                </div>
            </div>

            {/* Alerts Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {ALERTS.map((alert, idx) => (
                    <div key={idx} className={`p-4 rounded-xl border ${alert.type === 'critical'
                        ? 'bg-red-500/10 border-red-500/30 text-red-200'
                        : alert.type === 'warning'
                            ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-200'
                            : 'bg-blue-500/10 border-blue-500/30 text-blue-200'
                        }`}>
                        <div className="flex items-start gap-3">
                            <AlertTriangle size={20} className="shrink-0 mt-1" />
                            <p className="text-sm">{alert.text}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Weeks Accordion */}
            <div className="space-y-4">
                {ROADMAP_DATA.map((week) => {
                    const isExpanded = expandedWeeks[week.weekId];
                    // Calculate week progress
                    const weekTotalTasks = week.days.reduce((acc, day) => acc + day.tasks.length, 0);
                    const weekCompletedTasks = week.days.reduce((acc, day) =>
                        acc + day.tasks.filter(t => taskState[t.id]?.completed).length, 0);
                    const weekProgress = Math.round((weekCompletedTasks / weekTotalTasks) * 100);

                    return (
                        <div key={week.weekId} className="border border-aurum-gray/30 rounded-xl overflow-hidden bg-aurum-black/20">
                            <button
                                onClick={() => toggleWeek(week.weekId)}
                                className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
                            >
                                <div className="flex items-center gap-4">
                                    {isExpanded ? <ChevronDown className="text-aurum-gold" /> : <ChevronRight className="text-gray-500" />}
                                    <div className="text-left">
                                        <h3 className={`font-bold text-lg ${isExpanded ? 'text-white' : 'text-gray-400'}`}>
                                            {week.title}
                                        </h3>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className={`text-sm font-medium ${weekProgress === 100 ? 'text-green-500' : 'text-gray-500'}`}>
                                        {weekProgress}%
                                    </span>
                                    <div className="w-24 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full transition-all duration-500 ${weekProgress === 100 ? 'bg-green-500' : 'bg-aurum-gold'}`}
                                            style={{ width: `${weekProgress}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </button>

                            {isExpanded && (
                                <div className="p-4 pt-0 border-t border-aurum-gray/10">
                                    <div className="grid grid-cols-1 gap-6 mt-4">
                                        {week.days.map((day, dayIdx) => (
                                            <div key={dayIdx} className="bg-black/20 rounded-lg p-4">
                                                <h4 className="text-aurum-gold font-medium mb-3 uppercase text-sm tracking-wider">
                                                    {day.day}
                                                </h4>
                                                <div className="space-y-3">
                                                    {day.tasks.map((task) => {
                                                        const tState = taskState[task.id] || {};
                                                        return (
                                                            <div
                                                                key={task.id}
                                                                className={`group flex flex-col md:flex-row md:items-start gap-3 p-3 rounded-lg transition-all border ${tState.completed
                                                                    ? 'bg-green-500/10 border-green-500/20'
                                                                    : 'bg-white/5 border-transparent hover:bg-white/10'
                                                                    }`}
                                                            >
                                                                {/* Checkbox Section */}
                                                                <button
                                                                    onClick={() => toggleTask(task.id)}
                                                                    className={`mt-1 transition-colors hover:scale-110 ${tState.completed ? 'text-green-500' : 'text-gray-600 group-hover:text-aurum-gold'}`}
                                                                >
                                                                    {tState.completed ? <CheckCircle size={24} /> : <Circle size={24} />}
                                                                </button>

                                                                {/* Content Section */}
                                                                <div className="flex-1">
                                                                    <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                                                                        <div>
                                                                            <p className={`font-medium transition-all ${tState.completed ? 'text-gray-400 line-through' : 'text-gray-200'}`}>
                                                                                {task.text}
                                                                            </p>
                                                                            {task.details && (
                                                                                <p className="text-sm text-gray-500 mt-1">
                                                                                    {task.details}
                                                                                </p>
                                                                            )}
                                                                            {task.link && (
                                                                                <a
                                                                                    href={task.link}
                                                                                    target="_blank"
                                                                                    rel="noopener noreferrer"
                                                                                    className="inline-flex items-center gap-1 text-xs text-aurum-gold mt-2 hover:underline"
                                                                                >
                                                                                    Abrir enlace <ExternalLink size={10} />
                                                                                </a>
                                                                            )}
                                                                        </div>

                                                                        {/* Action Row: Date & Evidence */}
                                                                        <div className="flex items-center gap-2 mt-2 md:mt-0">
                                                                            <input
                                                                                type="date"
                                                                                value={tState.date || ''}
                                                                                onChange={(e) => updateDate(task.id, e.target.value)}
                                                                                className="bg-black/40 border border-gray-700 rounded px-2 py-1 text-xs text-gray-300 focus:border-aurum-gold outline-none"
                                                                            />

                                                                            <button
                                                                                onClick={() => handleFileUpload(task.id)}
                                                                                className={`p-1.5 rounded-md border transition-colors ${tState.evidence
                                                                                    ? 'bg-aurum-gold/20 border-aurum-gold text-aurum-gold'
                                                                                    : 'border-gray-700 text-gray-500 hover:text-white hover:border-gray-500'
                                                                                    }`}
                                                                                title={tState.evidence ? `Evidencia: ${tState.evidence}` : "Adjuntar evidencia"}
                                                                            >
                                                                                <Paperclip size={16} />
                                                                            </button>
                                                                        </div>
                                                                    </div>

                                                                    {/* Evidence Tag */}
                                                                    {tState.evidence && (
                                                                        <div className="mt-2 flex items-center gap-2 text-xs text-aurum-gold bg-aurum-gold/5 w-fit px-2 py-1 rounded">
                                                                            <FileText size={12} />
                                                                            <span className="truncate max-w-[150px]">{tState.evidence}</span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Tips Section */}
            <div className="bg-blue-500/5 p-6 rounded-2xl border border-blue-500/10">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <Info className="text-blue-400" />
                    Consejos Generales
                </h3>
                <ul className="space-y-2">
                    {GENERAL_TIPS.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-gray-400 text-sm">
                            <span className="text-blue-400 mt-1.5">•</span>
                            {tip}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default RoadmapTracker;
