import React, { useRef, useState, useEffect } from 'react';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import QRCode from "react-qr-code";
import { toast } from 'sonner';
import { Download, X, QrCode, Type, FileText, AlertTriangle, Scale, Plus, Trash2, Box, Settings, Globe, Printer, BoxSelect, View, Sparkles, Ruler, ZoomIn, ZoomOut, ShieldCheck, Leaf, Award, CheckCircle, Recycle, Weight } from 'lucide-react';

const LabelGenerator = ({ product, onClose }) => {
    const labelRef = useRef(null);
    const [activeTab, setActiveTab] = useState('design'); // 'design', 'content', 'nutrients'
    const [showGuides, setShowGuides] = useState(true);
    const [zoomLevel, setZoomLevel] = useState(1); // 1 = 100%
    const [isExporting, setIsExporting] = useState(false); // robust capture logic

    // Initial State - Configured to match the user's "AURUM SHILAJIT" reference
    const [config, setConfig] = useState({
        // Identity
        brandName: 'AURUM',
        brandNameSize: 80, // px
        productName: product.name || 'SHILAJIT',
        productNameSize: 30, // px
        subtitle: product.description || 'High-Performance Fulvic Complex',
        subtitleSize: 14, // px

        // Key Specs Row (The Gold Bar)
        featureRow: '67.3% Fulvic Acid  |  Triple Purified  |  Himalayan Source',
        featureRowSize: 9, // px

        // Bottom Details
        descriptionRow: 'Resina de Shilajit / Contenido neto: 15g',
        descriptionRowSize: 9, // px
        footerRow: `Made in ${product.origin || 'India'} | Lote: AS1001`,
        footerRowSize: 7, // px
        enableBadges: true, // Toggle for pro icons

        // Settings
        template: 'jar-standard',
        width: 100, // mm
        height: 50, // mm
        factsPanelWidth: 28, // % (Widened per request)
        infoPanelWidth: 22, // %

        // Compliance Content (Side Panels)
        ingredients: 'Resina de Shilajit Purificada (100%), Ácido Fúlvico (>60%), Minerales Traza.',
        usage: 'Disolver una pequeña porción (aprox. 300mg) en agua tibia o té. Consumir una vez al dia.',
        warnings: 'No exceder la dosis. Consulte a su médico.',
        website: 'https://aurumsupps.com',
        websiteDisplay: 'www.aurumsupps.com',
        // Compliance/Manufacturing
        manufacturer: 'Himalaya Organics, India',
        distributor: 'Aurum Nutrition S.A. de C.V.',
        rfc: 'AUS210123HF1',
        disclaimer: 'EL USO DE ESTE PRODUCTO ES RESPONSABILIDAD DE QUIEN LO RECOMIENDA Y DE QUIEN LO USA.',

        // Supplement Facts
        servingSize: '300mg',
        servings: '50',
        nutrients: [
            { name: 'Fulvic Acid', amount: '180mg', dv: '**' },
            { name: 'Humic Acid', amount: '15mg', dv: '**' },
            { name: 'Iron', amount: '2mg', dv: '11%' },
            { name: 'Selenium', amount: '5mcg', dv: '9%' }
        ],
        nutrientsFontSize: 5, // px
        // Print Settings
        printConfig: {
            paperSize: 'letter', // 'letter' | 'a4'
            layout: 'fill', // 'single' | 'fill'
            gap: 2 // mm
        }
    });

    const handleChange = (key, value) => {
        setConfig(prev => ({ ...prev, [key]: value }));
    };

    const handleNutrientChange = (index, field, value) => {
        const newNutrients = [...config.nutrients];
        newNutrients[index][field] = value;
        handleChange('nutrients', newNutrients);
    };

    const addNutrient = () => {
        handleChange('nutrients', [...config.nutrients, { name: 'New Nutrient', amount: '0mg', dv: '0%' }]);
    };

    const removeNutrient = (index) => {
        const newNutrients = config.nutrients.filter((_, i) => i !== index);
        handleChange('nutrients', newNutrients);
    };

    const handleTemplateChange = (template) => {
        let width = 100;
        let height = 50;

        if (template === 'bottle-tall') { width = 120; height = 80; }
        if (template === 'pouch') { width = 90; height = 130; }

        setConfig(prev => ({ ...prev, template, width, height }));
    };

    const handleDownloadPDF = async () => {
        if (!labelRef.current || isExporting) return;

        const toastId = toast.loading('Calculando vectores de impresión...');
        setIsExporting(true);

        try {
            // Wait for "Clean Mode"
            await new Promise(resolve => setTimeout(resolve, 500));

            const imgData = await toPng(labelRef.current, {
                pixelRatio: 4, // 300 DPI equivalent
                backgroundColor: '#000000',
                cacheBust: true,
            });

            const pdf = new jsPDF({
                orientation: config.printConfig.layout === 'single' ? 'landscape' : 'portrait',
                unit: 'mm',
                format: config.printConfig.paperSize
            });

            const labelWidth = parseFloat(config.width);
            const labelHeight = parseFloat(config.height);

            if (config.printConfig.layout === 'single') {
                // Classic Single Export
                pdf.addImage(imgData, 'PNG', 0, 0, labelWidth, labelHeight);
            } else {
                // Sheet Fill Mode
                const paperSpecs = {
                    letter: { w: 215.9, h: 279.4 },
                    a4: { w: 210, h: 297 }
                };
                const paper = paperSpecs[config.printConfig.paperSize];
                const gap = config.printConfig.gap;

                // Calculate Grid
                const cols = Math.floor((paper.w - 10) / (labelWidth + gap)); // 10mm safety margin total
                const rows = Math.floor((paper.h - 10) / (labelHeight + gap));

                const totalWidth = (cols * labelWidth) + ((cols - 1) * gap);
                const totalHeight = (rows * labelHeight) + ((rows - 1) * gap);

                const startX = (paper.w - totalWidth) / 2;
                const startY = (paper.h - totalHeight) / 2;

                for (let r = 0; r < rows; r++) {
                    for (let c = 0; c < cols; c++) {
                        const x = startX + c * (labelWidth + gap);
                        const y = startY + r * (labelHeight + gap);
                        pdf.addImage(imgData, 'PNG', x, y, labelWidth, labelHeight);
                    }
                }

                // Add Crop Marks Guide
                pdf.setDrawColor(200);
                pdf.setLineWidth(0.1);
                pdf.rect(startX - 2, startY - 2, totalWidth + 4, totalHeight + 4);

                toast(`Generated Sheet: ${cols}x${rows} (${cols * rows} labels)`);
            }

            pdf.save(`${config.brandName}_${config.printConfig.layout}_Print.pdf`);

            toast.success('Archivo de Impresión Generado', { id: toastId });
        } catch (error) {
            console.error("Export Failed:", error);
            toast.error('Error: ' + error.message, { id: toastId });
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
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-aurum-gold focus:outline-none placeholder:text-gray-700"
                placeholder={placeholder}
            />
        </div>
    );

    const renderTextarea = (label, key, placeholder, height = "h-20") => (
        <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">{label}</label>
            <textarea
                value={config[key]}
                onChange={(e) => handleChange(key, e.target.value)}
                className={`w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-aurum-gold focus:outline-none resize-none ${height} placeholder:text-gray-700`}
                placeholder={placeholder}
            />
        </div>
    );

    // Reusable Badge Component (SVG paths mimicking standard icons)
    const Badge = ({ icon: Icon, text }) => (
        <div className="flex flex-col items-center justify-center gap-0.5 opacity-80">
            <div className="p-0.5 border border-[#a27a29] rounded-full">
                <Icon size={10} className="text-[#ffdf80]" strokeWidth={2.5} />
            </div>
            <span className="text-[4px] uppercase tracking-wider text-[#cfc09f] font-bold scale-[0.8]">{text}</span>
        </div>
    );

    const isHidingControls = isExporting;
    const isCleanMode = isExporting;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/95 backdrop-blur-xl p-2 md:p-4 text-white/90 font-sans animate-fade-in">
            <div className={`bg-neutral-900 border border-aurum-gold/20 rounded-2xl w-full max-w-7xl overflow-hidden flex flex-col md:flex-row h-[90vh] md:h-[85vh] shadow-[0_0_100px_rgba(234,179,8,0.2)] z-[201] ${isCleanMode ? 'pointer-events-none opacity-50' : ''}`}>

                {/* LEFT PANEL: Live Preview */}
                <div className="flex-1 bg-neutral-800 relative flex flex-col overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-neutral-700 via-neutral-900 to-black opacity-50 pointer-events-none"></div>

                    {/* View Controls Overlay - HIDDEN DURING EXPORT */}
                    {!isHidingControls && (
                        <div className="absolute top-6 left-6 z-20 flex flex-col gap-2">
                            {/* Toggle Guides Button */}
                            <button
                                onClick={() => setShowGuides(!showGuides)}
                                className={`p-2 rounded-lg border flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-all ${showGuides ? 'bg-indigo-900/50 text-indigo-200 border-indigo-500/50' : 'bg-black/50 text-gray-400 border-white/10'}`}
                            >
                                <Ruler size={14} /> Guides
                            </button>

                            {/* Zoom Controls */}
                            <div className="flex gap-1">
                                <button onClick={() => setZoomLevel(prev => Math.max(0.5, prev - 0.1))} className="p-2 rounded-lg bg-black/50 border border-white/10 text-gray-400 hover:text-white"><ZoomOut size={14} /></button>
                                <button onClick={() => setZoomLevel(1)} className="p-2 rounded-lg bg-black/50 border border-white/10 text-gray-400 font-mono text-[10px] w-12">{Math.round(zoomLevel * 100)}%</button>
                                <button onClick={() => setZoomLevel(prev => Math.min(2, prev + 0.1))} className="p-2 rounded-lg bg-black/50 border border-white/10 text-gray-400 hover:text-white"><ZoomIn size={14} /></button>
                            </div>
                        </div>
                    )}

                    {/* MAIN CONTENT AREA */}
                    <div className="w-full h-full relative">
                        {/* 2D EDITOR LAYER */}
                        <div className="w-full h-full overflow-scroll custom-scrollbar bg-dot-white/[0.05] relative">
                            {/* Inner Wrapper: MEGA PADDING for 'Infinite Canvas' feel (50vw) */}
                            <div className="min-w-max min-h-max w-full h-full flex items-center justify-center py-20 px-[50vw]">

                                {/* The Label */}
                                <div
                                    className={`relative flex-shrink-0 origin-center
                                            ${!isCleanMode && 'transition-all duration-700 ease-out'}
                                        `}
                                >

                                    {/* RULERS & GUIDES */}
                                    {!isCleanMode && showGuides && (
                                        <>
                                            {/* Top Width Indicator */}
                                            <div className="absolute -top-12 left-0 w-full flex flex-col items-center">
                                                <span className="text-white bg-black px-2 py-0.5 rounded text-[10px] font-mono mb-1 border border-white/20">{config.width} mm</span>
                                                <div className="w-full h-px bg-white/40 flex justify-between relative">
                                                    <div className="h-2 w-px bg-white/40 absolute left-0 bottom-0"></div>
                                                    <div className="h-2 w-px bg-white/40 absolute right-0 bottom-0"></div>
                                                </div>
                                            </div>
                                            {/* Left Height Indicator */}
                                            <div className="absolute top-0 -left-12 h-full flex flex-row items-center">
                                                <div className="h-full w-px bg-white/40 flex flex-col justify-between relative mr-1">
                                                    <div className="w-2 h-px bg-white/40 absolute top-0 right-0"></div>
                                                    <div className="w-2 h-px bg-white/40 absolute bottom-0 right-0"></div>
                                                </div>
                                                <span className="text-white bg-black px-2 py-0.5 rounded text-[10px] font-mono -rotate-90 border border-white/20">{config.height} mm</span>
                                            </div>
                                        </>
                                    )}

                                    <div
                                        ref={labelRef}
                                        className={`relative flex shrink-0 border-y-[6px] border-black origin-center
                                                ${!isCleanMode ? 'shadow-2xl transition-all duration-700 box-shadow-[0_50px_100px_-20px_rgba(0,0,0,0.7)]' : ''}
                                            `}
                                        style={{
                                            width: `${config.width * 8}px`, // Display scale
                                            height: `${config.height * 8}px`,
                                            transform: isCleanMode ? 'scale(1)' : `scale(${zoomLevel})`,
                                            fontFamily: 'Times New Roman, serif',
                                            backgroundColor: '#111111',
                                            backgroundImage: `
                                                    repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(255,255,255,0.02) 2px, rgba(255,255,255,0.02) 4px),
                                                    url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.08'/%3E%3C/svg%3E")
                                                `,
                                        }}
                                    >

                                        {/* SAFE ZONE GUIDE */}
                                        {!isCleanMode && showGuides && (
                                            <div className="absolute inset-0 pointer-events-none z-[100] border border-cyan-500/30 border-dashed" style={{ margin: '24px' /* approx 3mm at scale 8 */ }}>
                                                <span className="absolute top-1 right-2 text-[8px] text-cyan-500/50 uppercase tracking-widest font-mono">Safe Zone (3mm)</span>
                                            </div>
                                        )}

                                        {/* Top/Bottom Trim */}
                                        <div className="absolute top-1 left-0 right-0 h-[2px]" style={{ background: 'linear-gradient(to right, #a16207, #fef08a, #a16207)', opacity: 0.6 }}></div>
                                        <div className="absolute bottom-1 left-0 right-0 h-[2px]" style={{ background: 'linear-gradient(to right, #a16207, #fef08a, #a16207)', opacity: 0.6 }}></div>

                                        {/* === LEFT: Facts === */}
                                        <div className="h-full py-4 px-2 border-r border-white/10 flex flex-col relative bg-black/40 font-sans" style={{ width: `${config.factsPanelWidth}%` }}>
                                            <div className="border border-white/20 p-1 bg-white text-black h-full flex flex-col overflow-hidden leading-tight rounded-[2px]" style={{ fontFamily: 'Arial, sans-serif' }}>
                                                <h4 className="font-black text-[6px] leading-none border-b-[2px] border-black pb-0.5 mb-0.5 tracking-tighter">Supplement Facts</h4>
                                                <div className="text-[5px] leading-none mb-0.5 border-b border-black pb-0.5">
                                                    <b>Serving Size:</b> {config.servingSize}<br />
                                                    <b>Servings:</b> {config.servings}
                                                </div>
                                                <div className="flex-1 overflow-hidden">
                                                    <div className="flex justify-between border-b-[1px] border-black text-[5px] font-bold py-0.5">
                                                        <span>Amount/Serving</span>
                                                        <span>%DV</span>
                                                    </div>
                                                    {config.nutrients.map((n, i) => (
                                                        <div key={i} className="flex justify-between border-b border-black/20 py-0.5 leading-none" style={{ fontSize: `${config.nutrientsFontSize}px` }}>
                                                            <span>{n.name} <span className="font-bold">{n.amount}</span></span>
                                                            <span className="font-bold">{n.dv}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="text-[4px] pt-1 text-gray-700 leading-none">
                                                    {config.ingredients.substring(0, 60)}...
                                                </div>
                                            </div>
                                        </div>


                                        {/* === CENTER: Branding === */}
                                        <div className="flex-1 h-full px-4 py-6 flex flex-col items-center justify-center text-center relative z-10">

                                            <h1 className="font-serif tracking-tight leading-none mb-1 "
                                                style={{
                                                    fontSize: `${config.brandNameSize}px`,
                                                    fontFamily: '"Cinzel", "Times New Roman", serif',
                                                    background: 'linear-gradient(to bottom, #cfc09f 0%, #ffecb3 20%, #cba556 40%, #a27a29 100%)',
                                                    WebkitBackgroundClip: 'text',
                                                    WebkitTextFillColor: 'transparent',
                                                    filter: 'drop-shadow(0px 2px 0px rgba(0,0,0,0.5))'
                                                }}>
                                                {config.brandName}
                                            </h1>

                                            <div className="w-full h-[1px] mb-1 opacity-80" style={{ background: 'linear-gradient(to right, transparent, #D4AF37, transparent)' }}></div>
                                            <div className="w-[80%] h-[1px] mb-3 opacity-40" style={{ background: 'linear-gradient(to right, transparent, #D4AF37, transparent)' }}></div>

                                            <h2 className="text-white font-serif tracking-[0.05em] uppercase mb-1 drop-shadow-md" style={{ fontSize: `${config.productNameSize}px` }}>{config.productName}</h2>
                                            <p className="text-gray-200 font-sans tracking-wide mb-4 opacity-90" style={{ fontSize: `${config.subtitleSize}px` }}>{config.subtitle}</p>

                                            <div className="w-full py-1.5 mb-4 relative overflow-hidden rounded-sm border-y border-yellow-600/50">
                                                <div className="absolute inset-0 opacity-50" style={{ background: 'linear-gradient(to right, rgba(113, 63, 18, 0.4), rgba(202, 138, 4, 0.2), rgba(113, 63, 18, 0.4))' }}></div>
                                                <p className="relative z-10 w-full text-center uppercase tracking-widest text-[#ffdf80] font-bold flex justify-center items-center gap-3 drop-shadow-sm font-sans" style={{ fontSize: `${config.featureRowSize}px` }}>{config.featureRow}</p>
                                            </div>

                                            <p className="text-white font-bold tracking-wide mb-1 font-sans" style={{ fontSize: `${config.descriptionRowSize}px` }}>{config.descriptionRow}</p>
                                            <p className="text-gray-400 font-mono tracking-wider uppercase mb-1" style={{ fontSize: `${config.footerRowSize}px` }}>{config.footerRow}</p>
                                            <p className="text-aurum-gold font-bold tracking-widest uppercase mb-2" style={{ fontSize: `${config.footerRowSize}px` }}>{config.websiteDisplay}</p>

                                            {/* PROFESSIONAL BADGES */}
                                            {config.enableBadges && (
                                                <div className="flex gap-4 items-center justify-center pt-2 border-t border-white/5 w-[80%] opacity-70 hover:opacity-100 transition-opacity">
                                                    <Badge icon={ShieldCheck} text="GMP Certified" />
                                                    <Badge icon={Leaf} text="100% Natural" />
                                                    <Badge icon={Award} text="Premium" />
                                                    {/* Recycle Icon & Net Wt */}
                                                    <div className="flex flex-col items-center gap-0.5">
                                                        <Recycle size={12} className="text-gray-400" />
                                                        <span className="text-[4px] text-gray-500">Recycle</span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>


                                        {/* === RIGHT: QR & Info === */}
                                        <div className="h-full py-5 px-4 border-l border-white/10 flex flex-col text-[8px] text-gray-300 leading-relaxed justify-between bg-black/40 font-sans" style={{ width: `${config.infoPanelWidth}%` }}>
                                            <div>
                                                <h5 className="text-[#cba556] font-bold uppercase mb-0.5 tracking-wider">Suggested Use</h5>
                                                <p className="mb-2 leading-tight text-justify opacity-80">{config.usage}</p>

                                                <h5 className="text-[#cba556] font-bold uppercase mb-0.5 tracking-wider">Warning</h5>
                                                <p className="leading-tight text-justify opacity-80 mb-4">{config.warnings}</p>

                                                {/* Manufacturing / Compliance Block */}
                                                <div className="space-y-0.5 mt-auto pt-2 border-t border-white/10 text-[6px] text-gray-400">
                                                    <p>Hecho por: <span className="text-gray-300">{config.manufacturer}</span></p>
                                                    <p>Distribuido por: <span className="text-gray-300">{config.distributor}</span></p>
                                                    <p>RFC: <span className="text-gray-300">{config.rfc}</span></p>
                                                    <p className="text-aurum-gold font-bold mt-1 tracking-wide">{config.websiteDisplay}</p>
                                                    <p className="mt-2 text-[5px] leading-tight uppercase opacity-60 tracking-tight">{config.disclaimer}</p>
                                                </div>
                                            </div>

                                            <div className="flex flex-col items-center mt-2">
                                                <div className="bg-white p-1 rounded-sm mb-1 shadow-lg">
                                                    {/* ENLARGED QR CONTAINER */}
                                                    <div style={{ height: "auto", margin: "0 auto", maxWidth: 80, width: "100%" }}>
                                                        <QRCode
                                                            size={256}
                                                            style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                                            value={config.website}
                                                            viewBox={`0 0 256 256`}
                                                        />
                                                    </div>
                                                </div>
                                                <p className="text-[6px] text-aurum-gold tracking-widest uppercase mt-1">Scan COA</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT PANEL: Controls (Editor) */}
                <div className="w-full md:w-[380px] bg-black/60 border-l border-white/5 flex flex-col shrink-0 backdrop-blur-md">
                    <div className="p-5 border-b border-white/5 flex justify-between items-center bg-black/40">
                        <h2 className="text-xl font-display text-white flex items-center gap-2">
                            <Sparkles className="text-aurum-gold" size={18} />
                            Label Architect
                        </h2>
                        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={20} /></button>
                    </div>

                    {/* Tabs */}
                    <div className="flex bg-black/40 border-b border-white/5 shrink-0">
                        {['design', 'content', 'nutrients'].map(tab => (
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
                            <div className="space-y-5 animate-fade-in">
                                <div className="space-y-4">
                                    <h3 className="text-aurum-gold text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2"><Type size={12} /> Typography & Brand</h3>
                                    {renderInput('Brand Name (Gold Logo)', 'brandName', 'AURUM', 'text', 'brandNameSize')}
                                    {renderInput('Product Name (White Serif)', 'productName', 'SHILAJIT', 'text', 'productNameSize')}
                                    {renderInput('Subtitle (Sans-Serif)', 'subtitle', 'High-Performance...', 'text', 'subtitleSize')}
                                </div>
                                <div className="space-y-4 pt-4 border-t border-white/10">
                                    <h3 className="text-aurum-gold text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2"><Box size={12} /> Gold Spec Bar</h3>
                                    {renderInput('Features Pipe Separated', 'featureRow', 'Feature 1 | Feature 2', 'text', 'featureRowSize')}
                                    <div className="flex items-center gap-2 mt-2">
                                        <input type="checkbox" checked={config.enableBadges} onChange={(e) => handleChange('enableBadges', e.target.checked)} className="rounded bg-white/10 border-white/20 text-aurum-gold" />
                                        <label className="text-xs text-gray-400">Show Professional Badges</label>
                                    </div>
                                </div>
                                <div className="space-y-4 pt-4 border-t border-white/10">
                                    <h3 className="text-aurum-gold text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2"><Settings size={12} /> Dimensions & Guides</h3>
                                    <div className="grid grid-cols-2 gap-2 mb-2">
                                        {renderInput('Width (mm)', 'width', '100', 'number')}
                                        {renderInput('Height (mm)', 'height', '50', 'number')}
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 mb-2">
                                        {renderInput('Facts Panel %', 'factsPanelWidth', '16', 'number')}
                                        {renderInput('Info Panel %', 'infoPanelWidth', '28', 'number')}
                                    </div>
                                    <p className="text-[8px] text-gray-500">
                                        * Guides shown are for visualization. Safe zone is 3mm from edge.
                                    </p>
                                </div>
                            </div>
                        )}

                        {activeTab === 'content' && (
                            <div className="space-y-5 animate-fade-in">
                                {renderInput('Description (Bottom)', 'descriptionRow', 'Resina...', 'text', 'descriptionRowSize')}
                                {renderInput('Footer (Origin | Lot | Exp)', 'footerRow', 'Made in...', 'text', 'footerRowSize')}
                                {renderInput('Website Text', 'websiteDisplay', 'WWW.EXAMPLE.COM', 'text')}
                                {renderInput('Website Link (QR)', 'website', 'https://...')}

                                <div className="pt-4 border-t border-white/10 space-y-4">
                                    <h3 className="text-aurum-gold text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2"><FileText size={12} /> Legal & Compliance</h3>
                                    {renderInput('Manufacturer', 'manufacturer', 'Himalaya Organics...')}
                                    {renderInput('Distributor', 'distributor', 'Aurum Nutrition...')}
                                    {renderInput('RFC', 'rfc', 'AUS...')}
                                    {renderTextarea('Legal Disclaimer', 'disclaimer', 'EL USO...', 'h-16')}
                                </div>

                                {renderTextarea('Ingredients', 'ingredients', 'List...', 'h-20')}
                                {renderTextarea('Usage', 'usage', 'Instructions...', 'h-20')}
                                {renderTextarea('Warnings', 'warnings', 'Cautions...', 'h-20')}
                            </div>
                        )}

                        {activeTab === 'nutrients' && (
                            <div className="space-y-4 animate-fade-in">
                                <div className="flex gap-4">
                                    {renderInput('Serving Size', 'servingSize', '300mg')}
                                    {renderInput('Servings', 'servings', '50')}
                                </div>
                                <div className="flex gap-4 items-end border-b border-white/10 pb-4">
                                    {renderInput('Global Text Size', 'dummy', 'N/A', 'text', 'nutrientsFontSize')}
                                    <div className="flex-1 pb-2">
                                        <p className="text-[10px] text-gray-500 italic">* Adjusts font size for the entire facts table</p>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center text-[10px] uppercase tracking-widest text-gray-500 px-2"><span>Proprietary Blend</span><span className="mr-8">Amnt/%DV</span></div>
                                    {config.nutrients.map((n, idx) => (
                                        <div key={idx} className="flex gap-2 items-center bg-white/5 p-2 rounded-lg border border-white/5 group">
                                            <input value={n.name} onChange={(e) => handleNutrientChange(idx, 'name', e.target.value)} className="flex-1 bg-transparent text-xs text-white focus:outline-none" />
                                            <input value={n.amount} onChange={(e) => handleNutrientChange(idx, 'amount', e.target.value)} className="w-12 bg-transparent text-xs text-right font-mono focus:outline-none" />
                                            <input value={n.dv} onChange={(e) => handleNutrientChange(idx, 'dv', e.target.value)} className="w-8 bg-transparent text-xs text-right font-mono text-gray-400 focus:outline-none" />
                                            <button onClick={() => removeNutrient(idx)} className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={12} /></button>
                                        </div>
                                    ))}
                                    <button onClick={addNutrient} className="w-full py-2 border border-dashed border-white/20 rounded-lg text-xs text-aurum-gold uppercase tracking-widest hover:bg-white/5 flex items-center justify-center gap-2"><Plus size={12} /> Add Row</button>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="p-6 border-t border-white/5 bg-black/40 shrink-0 space-y-4">
                        {/* Print Settings Grid */}
                        <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-white/5 border border-white/10">
                            <div>
                                <label className="text-[9px] uppercase tracking-widest text-gray-400 font-bold block mb-1">Paper Size</label>
                                <select
                                    className="w-full bg-black/50 border border-white/20 rounded text-xs text-white p-1"
                                    value={config.printConfig.paperSize}
                                    onChange={(e) => setConfig(prev => ({ ...prev, printConfig: { ...prev.printConfig, paperSize: e.target.value } }))}
                                >
                                    <option value="letter">Letter (Carta)</option>
                                    <option value="a4">A4 (Standard)</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-[9px] uppercase tracking-widest text-gray-400 font-bold block mb-1">Layout Mode</label>
                                <select
                                    className="w-full bg-black/50 border border-white/20 rounded text-xs text-white p-1"
                                    value={config.printConfig.layout}
                                    onChange={(e) => setConfig(prev => ({ ...prev, printConfig: { ...prev.printConfig, layout: e.target.value } }))}
                                >
                                    <option value="single">Single Label</option>
                                    <option value="fill">Fill Page (Tiling)</option>
                                </select>
                            </div>
                        </div>

                        <button onClick={handleDownloadPDF} className="w-full bg-aurum-gold hover:bg-yellow-500 text-black font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-xs">
                            <Printer size={16} /> Export Print Sheet
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LabelGenerator;
