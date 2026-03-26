import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Plus, Search, Tag, Box, ArrowRight, CheckCircle, AlertCircle, ScanBarcode, Printer, Settings, PenTool } from 'lucide-react';
import { useFinance } from '../../lib/financeContext';
import LabelGenerator from './LabelGenerator';
import BoxGenerator from './BoxGenerator';
import LogoDesigner from './LogoDesigner';

export default function ProductLab() {
    const { addProduct, updateProduct, products } = useFinance();

    // "Product" here really means "Label Project" in this new context
    const [editingId, setEditingId] = useState(null);
    const [showLabelGenerator, setShowLabelGenerator] = useState(false);
    const [showBoxGenerator, setShowBoxGenerator] = useState(false);
    const [showLogoDesigner, setShowLogoDesigner] = useState(false);

    // Quick New Project Form
    const [newProjectName, setNewProjectName] = useState('');
    const [newProjectLot, setNewProjectLot] = useState('');
    const [newProjectStandard, setNewProjectStandard] = useState('NOM-051 (Mexico)'); // Default standard

    const [activeView, setActiveView] = useState('gallery'); // 'gallery' | 'create'

    // Filter projects that are actually labels (we can use a type flag or just assume all in this view)
    // For now we treat all "products" as potential label projects for simplicity, 
    // or filter by a specific tag if we added one.
    const labelProjects = products;

    const handleCreateProject = () => {
        if (!newProjectName) return;

        const newLabelProject = {
            name: newProjectName,
            description: `Label Project for ${newProjectStandard}`, // repurposed description
            price: 0, // Not used
            cost: 0, // Not used
            type: 'label_project',
            lot: newProjectLot || new Date().toISOString().slice(0, 10).replace(/-/g, ''),
            standard: newProjectStandard,
            launchDate: new Date().toISOString()
        };

        const newId = addProduct(newLabelProject); // Assuming addProduct returns ID, or we just rely on effect
        // NOTE: In a real app we'd get the ID back. 
        // For this mock, we'll reset and show the generator for the "current" conceptual project
        // or just add it to the list.

        setNewProjectName('');
        setNewProjectLot('');
        setActiveView('gallery');
    };

    const openLabelEditor = (project) => {
        setEditingId(project.id);
        // We set the form state just to pass it to the Generator if needed, 
        // but really we passed the 'product' object prop.
        setShowLabelGenerator(true);
    };

    const currentProject = editingId ? products.find(p => p.id === editingId) : {
        name: newProjectName || 'Untitled Project',
        description: `Standard: ${newProjectStandard}`,
        lot: newProjectLot
    };

    return (
        <div className="min-h-screen bg-neutral-950 text-white p-6 md:p-12 font-sans selection:bg-aurum-gold selection:text-black">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-end mb-16 border-b border-white/5 pb-8">
                <div>
                    <h1 className="text-4xl md:text-6xl font-bold font-display tracking-tight text-white mb-4">
                        Packaging <span className="text-aurum-gold italic">Lab</span>
                    </h1>
                    <p className="text-gray-400 max-w-xl font-light text-sm tracking-widest uppercase flex items-center gap-2">
                        <Box size={14} className="text-aurum-gold" />
                        Supply Chain & Label Engineering
                    </p>
                </div>

                <div className="flex gap-4 mt-6 md:mt-0">
                    <button
                        onClick={() => setShowLogoDesigner(true)}
                        className={`px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all border bg-transparent text-gray-400 border-white/10 hover:border-white/30 hover:text-white`}
                    >
                        <span className="flex items-center gap-2">
                            <PenTool size={14} /> Identity Lab
                        </span>
                    </button>

                    <button
                        onClick={() => setShowBoxGenerator(true)}
                        className={`px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all border bg-transparent text-gray-400 border-white/10 hover:border-white/30 hover:text-white`}
                    >
                        <span className="flex items-center gap-2">
                            <Box size={14} /> Box Architect
                        </span>
                    </button>


                    <button
                        onClick={() => setActiveView('create')}
                        className={`px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all border ${activeView === 'create' ? 'bg-aurum-gold text-black border-aurum-gold shadow-[0_0_20px_rgba(234,179,8,0.3)]' : 'bg-transparent text-gray-400 border-white/10 hover:border-white/30'}`}
                    >
                        <span className="flex items-center gap-2">
                            <Plus size={14} /> New Project
                        </span>
                    </button>
                    <button
                        onClick={() => setActiveView('gallery')}
                        className={`px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all border ${activeView === 'gallery' ? 'bg-white/10 text-white border-white/20' : 'bg-transparent text-gray-400 border-white/10 hover:border-white/30'}`}
                    >
                        <span className="flex items-center gap-2">
                            <Box size={14} /> My Labels
                        </span>
                    </button>
                </div>
            </div>

            {/* LOGO DESIGNER MODAL */}
            {showLogoDesigner && (
                <LogoDesigner onClose={() => setShowLogoDesigner(false)} />
            )}

            {/* LABEL GENERATOR MODAL */}
            {showLabelGenerator && (
                <LabelGenerator
                    product={currentProject}
                    onClose={() => setShowLabelGenerator(false)}
                />
            )}

            {showBoxGenerator && (
                <BoxGenerator
                    product={currentProject}
                    onClose={() => setShowBoxGenerator(false)}
                />
            )}

            <AnimatePresence mode="wait">
                {activeView === 'create' ? (
                    <motion.div
                        key="create"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="max-w-2xl mx-auto"
                    >
                        <div className="bg-neutral-900 border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                                <ScanBarcode size={120} />
                            </div>

                            <h2 className="text-2xl font-display text-white mb-8 flex items-center gap-3">
                                Initialize Packaging Asset
                            </h2>

                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-widest text-aurum-gold font-bold">Product / Asset Name</label>
                                    <input
                                        value={newProjectName}
                                        onChange={(e) => setNewProjectName(e.target.value)}
                                        className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-4 text-white placeholder:text-gray-700 focus:border-aurum-gold focus:outline-none transition-colors"
                                        placeholder="e.g. Shilajit Resin 15g"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Batch / Lot Code</label>
                                        <input
                                            value={newProjectLot}
                                            onChange={(e) => setNewProjectLot(e.target.value)}
                                            className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white font-mono text-sm placeholder:text-gray-700 focus:border-aurum-gold focus:outline-none transition-colors"
                                            placeholder="AUTO-GEN"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Regulatory Standard</label>
                                        <select
                                            value={newProjectStandard}
                                            onChange={(e) => setNewProjectStandard(e.target.value)}
                                            className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-aurum-gold focus:outline-none transition-colors"
                                        >
                                            <option>NOM-051 (Mexico)</option>
                                            <option>FDA 21 CFR (USA)</option>
                                            <option>EU 1169/2011 (Europe)</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="pt-6">
                                    <button
                                        onClick={handleCreateProject}
                                        disabled={!newProjectName}
                                        className="w-full bg-aurum-gold text-black font-bold py-4 rounded-xl uppercase tracking-widest hover:bg-yellow-500 transition-all shadow-[0_0_20px_rgba(234,179,8,0.2)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        Create Asset & Open Studio <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="gallery"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                    >
                        {labelProjects.length === 0 ? (
                            <div className="col-span-full flex flex-col items-center justify-center py-32 border border-dashed border-white/10 rounded-3xl bg-neutral-900/30">
                                <Package size={48} className="text-gray-700 mb-4" />
                                <h3 className="text-gray-400 font-medium mb-2">No active packaging projects</h3>
                                <button onClick={() => setActiveView('create')} className="text-aurum-gold text-xs uppercase tracking-widest hover:underline">Start New Project</button>
                            </div>
                        ) : (
                            labelProjects.map((project, idx) => (
                                <motion.div
                                    key={project.id || idx}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    onClick={() => openLabelEditor(project)}
                                    className="group bg-neutral-900 border border-white/5 rounded-2xl p-6 cursor-pointer hover:border-aurum-gold/50 transition-all duration-300 relative overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <div className="bg-aurum-gold text-black p-2 rounded-lg shadow-lg">
                                            <Settings size={16} />
                                        </div>
                                    </div>

                                    <div className="mb-6 flex justify-center py-4 relative">
                                        {/* Abstract representation of a label/package */}
                                        <div className="w-24 h-32 bg-black border border-white/10 rounded-lg shadow-2xl transform group-hover:scale-105 transition-transform duration-500 flex flex-col items-center justify-center relative overflow-hidden">
                                            <div className="absolute inset-x-0 top-3 bottom-3 bg-neutral-800/50 border-y border-white/5"></div>
                                            <ScanBarcode className="text-white/20 relative z-10" size={32} />
                                        </div>
                                    </div>

                                    <h3 className="text-white font-display font-medium text-lg mb-1 truncate">{project.name}</h3>
                                    <p className="text-gray-500 text-xs font-mono mb-4">{project.lot || 'NO-LOT'}</p>

                                    <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-gray-400">
                                        <Tag size={10} className="text-aurum-gold" />
                                        {project.standard || 'NOM-051'}
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
