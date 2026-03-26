import React, { useRef, useState, useEffect } from 'react';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import { toast } from 'sonner';
import { Download, X, Box, Settings, Type, FileText, Printer, Ruler } from 'lucide-react';

const BoxGenerator = ({ product, onClose }) => {
    const boxRef = useRef(null);
    const [activeTab, setActiveTab] = useState('design'); // 'design', 'content', 'print'
    const [isExporting, setIsExporting] = useState(false);

    // Initial State for Standard Carton Box (Tuck End)
    // Default: 100ml Bottle Box (approx 50x50x120mm)
    const [config, setConfig] = useState({
        // Dimensions (mm)
        width: 50,  // Front Width
        depth: 50,  // Side Width
        height: 120, // Vertical Height

        // Identity
        brandName: 'AURUM',
        brandNameSize: 40,
        productName: product.name || 'SHILAJIT',
        productNameSize: 24,
        subtitle: 'High-Performance Complex',

        // Colors
        baseColor: '#111111',

        // Content
        ingredients: 'Resina de Shilajit Purificada (100%), Ácido Fúlvico (>60%).',
        usage: '1 porción diaria.',

        // Compliance
        manufacturer: 'Himalaya Organics',
        distributor: 'Aurum Nutrition S.A. de C.V.',
        rfc: 'AUS210123HF1',
        disclaimer: 'EL USO DE ESTE PRODUCTO ES RESPONSABILIDAD DE QUIEN LO USA.',

        // Print Settings
        printConfig: {
            paperSize: 'a3', // Need larger paper for boxes usually
            layout: 'single'
        }
    });

    const handleChange = (key, value) => {
        setConfig(prev => ({ ...prev, [key]: value }));
    };

    const handleDownloadPDF = async () => {
        if (!boxRef.current || isExporting) return;
        const toastId = toast.loading('Generando suaje de caja...');
        setIsExporting(true);

        try {
            await new Promise(resolve => setTimeout(resolve, 500)); // Wait for render

            const imgData = await toPng(boxRef.current, {
                pixelRatio: 3, // High Res
                backgroundColor: 'transparent', // Ensure die cut transparency if needed
            });

            // Calculate total flat dimensions based on panels + flaps
            // Simple Tuck Box Approx Logic: 
            // Total W = Side + Front + Side + Back + Glue Flap (~15mm)
            // Total H = Top Flap + Height + Bottom Flap

            const totalFlatWidth = (config.width * 2) + (config.depth * 2) + 15;
            const totalFlatHeight = config.height + (config.depth * 1.5); // Approx flaps

            const pdf = new jsPDF({
                orientation: totalFlatWidth > totalFlatHeight ? 'landscape' : 'portrait',
                unit: 'mm',
                format: [totalFlatWidth + 50, totalFlatHeight + 50] // Margin
            });

            pdf.addImage(imgData, 'PNG', 25, 25, totalFlatWidth, totalFlatHeight);
            pdf.save(`${config.brandName}_Box_Dieline.pdf`);

            toast.success('Suaje Generado Exitosamente', { id: toastId });
        } catch (error) {
            console.error(error);
            toast.error('Error al exportar', { id: toastId });
        } finally {
            setIsExporting(false);
        }
    };

    const renderInput = (label, key, placeholder, type = 'text', sizeKey = null) => (
        <div className="space-y-1">
            <div className="flex justify-between">
                <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">{label}</label>
                {sizeKey && (
                    <div className="flex items-center gap-1">
                        <span className="text-[8px] text-gray-600">SIZE</span>
                        <input
                            type="number"
                            value={config[sizeKey]}
                            onChange={(e) => handleChange(sizeKey, parseInt(e.target.value) || 0)}
                            className="w-8 bg-transparent text-[10px] text-aurum-gold text-right border-b border-white/10 focus:outline-none"
                        />
                    </div>
                )}
            </div>
            <input
                type={type}
                value={config[key]}
                onChange={(e) => handleChange(key, e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-aurum-gold focus:outline-none"
                placeholder={placeholder}
            />
        </div>
    );

    // Scale Logic for Display (fit in view)
    const displayScale = 2.5;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/95 backdrop-blur-xl p-2 md:p-4 text-white/90 font-sans animate-fade-in">
            <div className="bg-neutral-900 border border-aurum-gold/20 rounded-2xl w-full max-w-7xl overflow-hidden flex flex-col md:flex-row h-[90vh] md:h-[85vh] shadow-2xl">

                {/* LEFT: WORKSPACE */}
                <div className="flex-1 bg-neutral-800 relative flex items-center justify-center overflow-auto custom-scrollbar p-20">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-neutral-700 via-neutral-900 to-black opacity-50 pointer-events-none"></div>

                    {/* DIELINE RENDERER */}
                    <div
                        ref={boxRef}
                        className="relative flex items-center justify-center"
                        style={{
                            // Layout: Left Side | Front | Right Side | Back
                            gap: '1px' // Represent crease lines
                        }}
                    >
                        {/* STYLE INJECTOR */}
                        <style>{`
                            .panel { background: ${config.baseColor}; border: 1px dashed rgba(255,255,255,0.2); position: relative; overflow: hidden; }
                            .crease { position: absolute; background: rgba(0,255,0,0.3); } 
                        `}</style>

                        {/* 1. LEFT PANEL */}
                        <div className="panel flex flex-col items-center justify-center p-2 text-center"
                            style={{ width: `${config.depth * displayScale}px`, height: `${config.height * displayScale}px` }}>
                            <h4 className="text-[6px] uppercase tracking-widest text-gray-400 -rotate-90">Left Side</h4>
                            <p className="text-[4px] text-gray-300 mt-2">{config.ingredients}</p>
                        </div>

                        {/* 2. FRONT PANEL (Main) */}
                        <div className="panel flex flex-col items-center justify-center p-4 relative"
                            style={{ width: `${config.width * displayScale}px`, height: `${config.height * displayScale}px` }}>

                            {/* TOP FLAP ATTAXCHED TO FRONT (Standard Tuck) */}
                            <div className="panel absolute -top-[50px] left-0 w-full flex items-center justify-center"
                                style={{ height: `${config.depth * displayScale}px`, top: `-${config.depth * displayScale}px` }}>
                                <span className="text-[6px] text-gray-500">TOP FLAP</span>
                            </div>

                            {/* BOTTOM FLAP */}
                            <div className="panel absolute -bottom-[50px] left-0 w-full flex items-center justify-center"
                                style={{ height: `${config.depth * displayScale}px`, bottom: `-${config.depth * displayScale}px` }}>
                                <span className="text-[6px] text-gray-500">BOTTOM</span>
                            </div>

                            <h1 className="font-serif text-aurum-gold mb-1" style={{ fontSize: `${config.brandNameSize / 2}px` }}>{config.brandName}</h1>
                            <h2 className="font-bold text-white uppercase tracking-wider" style={{ fontSize: `${config.productNameSize / 2}px` }}>{config.productName}</h2>
                            <p className="text-[6px] text-gray-400 mt-1">{config.subtitle}</p>
                            <div className="mt-auto mb-2 text-[5px] text-aurum-gold border border-aurum-gold px-1 rounded">NET WT 15g</div>
                        </div>

                        {/* 3. RIGHT PANEL */}
                        <div className="panel flex flex-col items-center justify-center p-2 text-center"
                            style={{ width: `${config.depth * displayScale}px`, height: `${config.height * displayScale}px` }}>
                            <h4 className="text-[6px] uppercase tracking-widest text-gray-400 rotate-90">Right Side</h4>
                            <div className="text-[4px] text-gray-400 mt-2 text-left w-full space-y-1">
                                <p>{config.manufacturer}</p>
                                <p>{config.distributor}</p>
                                <p>{config.rfc}</p>
                            </div>
                        </div>

                        {/* 4. BACK PANEL */}
                        <div className="panel flex flex-col items-center justify-center p-4"
                            style={{ width: `${config.width * displayScale}px`, height: `${config.height * displayScale}px` }}>
                            <h4 className="text-[6px] uppercase tracking-widest text-gray-500 mb-2">Supplement Facts</h4>
                            <div className="w-full h-1/2 border border-white/10 rounded"></div>
                        </div>

                        {/* 5. GLUE FLAP */}
                        <div className="panel" style={{ width: `${15 * displayScale}px`, height: `${config.height * displayScale}px`, background: '#222' }}>
                            <span className="block -rotate-90 text-[4px] text-gray-600 mt-10">GLUE AREA</span>
                        </div>

                    </div>
                </div>

                {/* RIGHT: CONTROLS */}
                <div className="w-full md:w-[350px] bg-black/60 border-l border-white/5 flex flex-col shrink-0 backdrop-blur-md">
                    <div className="p-5 border-b border-white/5 flex justify-between items-center bg-black/40">
                        <h2 className="text-xl font-display text-white flex items-center gap-2">
                            <Box className="text-aurum-gold" size={18} />
                            Box Architect
                        </h2>
                        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={20} /></button>
                    </div>

                    {/* Tabs */}
                    <div className="flex bg-black/40 border-b border-white/5 shrink-0">
                        {['design', 'content', 'print'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`flex-1 py-3 text-[10px] uppercase tracking-widest font-bold transition-colors ${activeTab === tab ? 'text-aurum-gold border-b-2 border-aurum-gold bg-white/5' : 'text-gray-500 hover:text-white'}`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
                        {activeTab === 'design' && (
                            <div className="space-y-4 animate-fade-in">
                                <h3 className="text-aurum-gold text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2"><Ruler size={12} /> Dimensions (mm)</h3>
                                <div className="grid grid-cols-3 gap-2">
                                    {renderInput('Width', 'width', '50', 'number')}
                                    {renderInput('Height', 'height', '120', 'number')}
                                    {renderInput('Depth', 'depth', '50', 'number')}
                                </div>

                                <div className="pt-4 border-t border-white/10 space-y-4">
                                    <h3 className="text-aurum-gold text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2"><Type size={12} /> Branding</h3>
                                    {renderInput('Brand Name', 'brandName', 'AURUM', 'text', 'brandNameSize')}
                                    {renderInput('Product Name', 'productName', 'SHILAJIT', 'text', 'productNameSize')}
                                </div>
                            </div>
                        )}

                        {activeTab === 'content' && (
                            <div className="space-y-4 animate-fade-in">
                                {renderInput('Manufacturer', 'manufacturer', '...')}
                                {renderInput('Distributor', 'distributor', '...')}
                                {renderInput('RFC', 'rfc', '...')}
                            </div>
                        )}
                        {activeTab === 'print' && (
                            <div className="space-y-4 animate-fade-in text-center text-gray-400 text-xs">
                                <Printer size={32} className="mx-auto mb-2 opacity-50" />
                                <p>Ready to export standard tuck-box dieline.</p>
                                <p>Check dimensions before cutting.</p>
                            </div>
                        )}
                    </div>

                    <div className="p-6 border-t border-white/5 bg-black/40 shrink-0">
                        <button onClick={handleDownloadPDF} className="w-full bg-aurum-gold hover:bg-yellow-500 text-black font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-xs">
                            <Download size={16} /> Export Dieline PDF
                        </button>
                    </div>

                </div>

            </div>
        </div>
    );
};

export default BoxGenerator;
