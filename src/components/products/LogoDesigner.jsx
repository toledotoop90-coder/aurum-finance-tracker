import { createPortal } from 'react-dom';
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Type, Image as ImageIcon, CheckCircle, AlertTriangle, ShieldCheck, Palette, Grid, Move, Maximize2, RotateCw } from 'lucide-react';
import html2canvas from 'html2canvas';
import { toast } from 'sonner';

export default function LogoDesigner({ onClose }) {
    const canvasRef = useRef(null);

    // State for Logo Elements
    const [elements, setElements] = useState([
        { id: 1, type: 'text', content: 'AURUM', x: 50, y: 40, size: 60, font: 'Cinzel', color: '#FFFFFF', weight: 'bold', rotation: 0 },
        { id: 2, type: 'text', content: 'NUTRITION', x: 50, y: 60, size: 20, font: 'Montserrat', color: '#D4AF37', weight: 'normal', rotation: 0 }
    ]);

    const [selectedId, setSelectedId] = useState(1);
    const [isDragging, setIsDragging] = useState(false);

    // IMPI Configuration
    const [impiMode, setImpiMode] = useState('mixed'); // 'mixed' (Mixta - Color) | 'bw' (Innominada/Mixta - B&W)
    const [showSafeZone, setShowSafeZone] = useState(true);
    const [showGrid, setShowGrid] = useState(true);

    const selectedElement = elements.find(el => el.id === selectedId);

    // Canvas Dimensions (Square for Trademark)
    const CANVAS_SIZE = 500;

    const fonts = [
        { name: 'Cinzel', family: '"Cinzel", serif' },
        { name: 'Montserrat', family: '"Montserrat", sans-serif' },
        { name: 'Playfair', family: '"Playfair Display", serif' },
        { name: 'Roboto', family: '"Roboto", sans-serif' },
        { name: 'Inter', family: '"Inter", sans-serif' },
        { name: 'Great Vibes', family: '"Great Vibes", cursive' },
    ];

    const addText = () => {
        const newId = Date.now();
        setElements([...elements, {
            id: newId,
            type: 'text',
            content: 'NEW TEXT',
            x: 50,
            y: 50,
            size: 24,
            font: 'Inter',
            color: impiMode === 'bw' ? '#000000' : '#FFFFFF',
            weight: 'bold',
            rotation: 0
        }]);
        setSelectedId(newId);
    };

    const removeBlackBackground = (imageSrc) => {
        return new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = "Anonymous";
            img.src = imageSrc;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);

                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imageData.data;

                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];
                    // If pixel is close to black, make it transparent
                    if (r < 50 && g < 50 && b < 50) {
                        data[i + 3] = 0;
                    }
                }

                ctx.putImageData(imageData, 0, 0);
                resolve(canvas.toDataURL());
            };
        });
    };

    const addImage = async () => {
        const newId = Date.now();
        const processedSrc = await removeBlackBackground('/assets/golden-divider.png');

        setElements([...elements, {
            id: newId,
            type: 'image',
            src: processedSrc, // Use processed image
            originalSrc: '/assets/golden-divider.png',
            x: 50,
            y: 50,
            width: 200,
            rotation: 0,
            blendMode: 'normal'
        }]);
        setSelectedId(newId);
    };

    const updateElement = (id, key, value) => {
        setElements(prev => prev.map(el => el.id === id ? { ...el, [key]: value } : el));
    };

    const removeElement = (id) => {
        setElements(prev => prev.filter(el => el.id !== id));
        setSelectedId(null);
    };

    // Convert Color for IMPI Modes
    const getRenderColor = (color) => {
        if (impiMode === 'bw') return '#000000';
        return color;
    };

    // Rasterize Text for Export (Fixes HTML2Canvas Gradient Issue)
    const textToImage = (text, font, size, weight) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Lookup full font family
        const fontObj = fonts.find(f => f.name === font) || { family: font };
        const fontFamily = fontObj.family;

        ctx.font = `${weight} ${size}px ${fontFamily}`;
        const metrics = ctx.measureText(text);

        // Add padding
        canvas.width = metrics.width + 40;
        canvas.height = size * 2; // Adequate vertical space

        // Reset font after resize
        ctx.font = `${weight} ${size}px ${fontFamily}`;

        // Create Gold Gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, '#BF953F');
        gradient.addColorStop(0.25, '#FCF6BA');
        gradient.addColorStop(0.5, '#B38728');
        gradient.addColorStop(0.75, '#FBF5B7');
        gradient.addColorStop(1, '#AA771C');

        ctx.fillStyle = gradient;
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 20, canvas.height / 2);

        return {
            src: canvas.toDataURL(),
            width: canvas.width
        };
    };

    const handleExport = async () => {
        if (!canvasRef.current) return;

        // 1. Temporarily hide helpers
        const wasGrid = showGrid;
        const wasSafe = showSafeZone;
        setShowGrid(false);
        setShowSafeZone(false);
        setSelectedId(null);

        // 2. Clone and Prepare Elements (Rasterize Gradients)
        const originalElements = JSON.parse(JSON.stringify(elements)); // Deep clone
        const processedElements = await Promise.all(elements.map(async (el) => {
            if (el.type === 'text' && el.color === 'gold-gradient' && impiMode !== 'bw') {
                const { src, width } = textToImage(el.content, el.font, el.size, el.weight);
                return {
                    ...el,
                    type: 'image', // Swap to image
                    src: src,
                    width: width, // Use calculated width
                    rotation: el.rotation,
                    isTemp: true,
                    blendMode: 'normal'
                };
            }
            return el;
        }));

        setElements(processedElements);

        // 3. Wait for Render (Critical)
        await new Promise(resolve => setTimeout(resolve, 500));

        try {
            const canvas = await html2canvas(canvasRef.current, {
                scale: 4, // High Res for IMPI
                backgroundColor: impiMode === 'bw' ? '#FFFFFF' : null, // Transparent for Color
                useCORS: true,
                allowTaint: true
            });

            const link = document.createElement('a');
            link.download = `IMPI_Logo_${impiMode === 'bw' ? 'BW' : 'Color'}_${Date.now()}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();

            toast.success('Logo exportado correctamente');
        } catch (err) {
            console.error(err);
            toast.error('Error al exportar');
        } finally {
            // Restore Original State
            setElements(originalElements);
            setShowGrid(wasGrid);
            setShowSafeZone(wasSafe);
        }
    };

    // Generate Technical Description
    const generateDescription = () => {
        const textEls = elements.filter(e => e.type === 'text').map(e => e.content).join(' y ');
        const colors = impiMode === 'bw' ? 'sin reivindicación de colores' : 'en colores dorado, blanco y negro';
        return `Diseño compuesto por la denominación ${textEls || '...'}, tipografía estilizada, ${colors}.`;
    };

    return createPortal(
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/95 backdrop-blur-xl p-4 text-white font-sans animate-fade-in overflow-auto">
            {/* Scrollable Container Wrapper */}
            <div className="relative w-full max-w-6xl min-w-[1024px] bg-neutral-900 border border-white/10 rounded-2xl h-[90vh] flex shadow-2xl overflow-hidden">

                {/* LEFT TOOLBAR */}
                <div className="w-80 bg-neutral-800 border-r border-white/5 flex flex-col shrink-0">
                    <div className="p-4 border-b border-white/5">
                        <h2 className="text-lg font-display text-aurum-gold flex items-center gap-2">
                            <ShieldCheck size={20} /> Identity Lab
                        </h2>
                        <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">IMPI Compliance Ready</p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-6">

                        {/* COMPLIANCE MODES */}
                        <div className="space-y-3">
                            <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Registration Mode</label>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    onClick={() => setImpiMode('mixed')}
                                    className={`p-3 rounded-xl border flex flex-col items-center gap-2 text-xs transition-all ${impiMode === 'mixed' ? 'bg-aurum-gold/10 border-aurum-gold text-aurum-gold' : 'bg-black/20 border-white/5 text-gray-500 hover:bg-white/5'}`}
                                >
                                    <Palette size={16} />
                                    <span>Mixta (Color)</span>
                                </button>
                                <button
                                    onClick={() => setImpiMode('bw')}
                                    className={`p-3 rounded-xl border flex flex-col items-center gap-2 text-xs transition-all ${impiMode === 'bw' ? 'bg-white text-black border-white' : 'bg-black/20 border-white/5 text-gray-500 hover:bg-white/5'}`}
                                >
                                    <CheckCircle size={16} />
                                    <span>Innominada</span>
                                </button>
                            </div>
                            {impiMode === 'bw' && (
                                <p className="text-[9px] text-gray-400 bg-white/5 p-2 rounded border border-white/5">
                                    <AlertTriangle size={10} className="inline mr-1 text-yellow-500" />
                                    Exports BW/Grayscale. Ensures protection of the shape regardless of color usage.
                                </p>
                            )}
                        </div>

                        {/* ELEMENTS */}
                        <div className="space-y-3 pt-4 border-t border-white/5">
                            <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Elements</label>
                            <div className="grid grid-cols-2 gap-2">
                                <button onClick={addText} className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl flex items-center justify-center gap-2 text-xs text-gray-300 transition-colors">
                                    <Type size={14} /> Add Text
                                </button>
                                <button
                                    onClick={addImage}
                                    className="relative h-12 bg-black/40 border border-aurum-gold/20 hover:border-aurum-gold/50 rounded-xl overflow-hidden transition-all group"
                                    title="Add Golden Divider"
                                >
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <img
                                            src="/assets/golden-divider.png"
                                            alt="Divider"
                                            className="w-full h-full object-contain mix-blend-screen opacity-80 group-hover:opacity-100 transition-opacity p-2"
                                        />
                                    </div>
                                    <div className="absolute inset-0 bg-aurum-gold/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </button>
                            </div>
                        </div>

                        {/* SELECTED ELEMENT EDITOR */}
                        {selectedElement && (
                            <div className="space-y-4 pt-4 border-t border-white/5 animate-fade-in">
                                <div className="flex justify-between items-center">
                                    <label className="text-[10px] uppercase tracking-widest text-aurum-gold font-bold">Edit Selection</label>
                                    <button onClick={() => removeElement(selectedElement.id)} className="text-red-400 hover:text-red-300"><X size={14} /></button>
                                </div>

                                {selectedElement.type === 'text' && (
                                    <>
                                        <input
                                            value={selectedElement.content}
                                            onChange={(e) => updateElement(selectedElement.id, 'content', e.target.value)}
                                            className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-sm text-white focus:border-aurum-gold focus:outline-none"
                                        />

                                        <div className="space-y-1">
                                            <span className="text-[10px] text-gray-500">Font Family</span>
                                            <select
                                                value={selectedElement.font}
                                                onChange={(e) => updateElement(selectedElement.id, 'font', e.target.value)}
                                                className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-white focus:border-aurum-gold focus:outline-none"
                                            >
                                                {fonts.map(f => <option key={f.name} value={f.name}>{f.name}</option>)}
                                            </select>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="space-y-1">
                                                <span className="text-[10px] text-gray-500">Size (px)</span>
                                                <input
                                                    type="number"
                                                    value={selectedElement.size}
                                                    onChange={(e) => updateElement(selectedElement.id, 'size', Number(e.target.value))}
                                                    className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-white font-mono"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <span className="text-[10px] text-gray-500">Tracking</span>
                                                <input
                                                    type="text" // Letter Spacing
                                                    placeholder="0"
                                                    className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-white font-mono"
                                                    disabled
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-1">
                                            <span className="text-[10px] text-gray-500">Rotation (deg)</span>
                                            <input
                                                type="range" min="0" max="360"
                                                value={selectedElement.rotation}
                                                onChange={(e) => updateElement(selectedElement.id, 'rotation', Number(e.target.value))}
                                            />
                                        </div>

                                        <div className="space-y-1 pt-4 border-t border-white/5">
                                            <span className="text-[10px] text-gray-500">Color Palette</span>
                                            <div className="flex gap-2 flex-wrap">
                                                {/* Standard */}
                                                {['#FFFFFF', '#000000'].map(color => (
                                                    <button
                                                        key={color}
                                                        onClick={() => updateElement(selectedElement.id, 'color', color)}
                                                        className={`w-6 h-6 rounded-full border border-white/20 transition-transform hover:scale-110 ${selectedElement.color === color ? 'ring-2 ring-white' : ''}`}
                                                        style={{ backgroundColor: color }}
                                                    />
                                                ))}

                                                {/* Premium Golds from Reference */}
                                                {['#BF953F', '#FCF6BA', '#B38728', '#AA771C'].map(color => (
                                                    <button
                                                        key={color}
                                                        onClick={() => updateElement(selectedElement.id, 'color', color)}
                                                        className={`w-6 h-6 rounded-full border border-white/20 transition-transform hover:scale-110 ${selectedElement.color === color ? 'ring-2 ring-white' : ''}`}
                                                        style={{ backgroundColor: color }}
                                                        title="Premium Gold"
                                                    />
                                                ))}

                                                {/* Gradient Effect */}
                                                <button
                                                    onClick={() => updateElement(selectedElement.id, 'color', 'gold-gradient')}
                                                    className={`w-6 h-6 rounded-full border border-white/20 transition-transform hover:scale-110 ${selectedElement.color === 'gold-gradient' ? 'ring-2 ring-white' : ''}`}
                                                    style={{ background: 'linear-gradient(135deg, #BF953F, #FCF6BA, #AA771C)' }}
                                                    title="Metallic Gradient"
                                                />

                                                <div className="relative w-6 h-6 rounded-full overflow-hidden border border-white/20">
                                                    <input
                                                        type="color"
                                                        value={selectedElement.color === 'gold-gradient' ? '#D4AF37' : selectedElement.color}
                                                        onChange={(e) => updateElement(selectedElement.id, 'color', e.target.value)}
                                                        className="absolute -top-2 -left-2 w-10 h-10 cursor-pointer"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {selectedElement.type === 'image' && (
                                    <>
                                        <div className="space-y-1">
                                            <span className="text-[10px] text-gray-500">Width (px)</span>
                                            <input
                                                type="number"
                                                value={selectedElement.width}
                                                onChange={(e) => updateElement(selectedElement.id, 'width', Number(e.target.value))}
                                                className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-white font-mono"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <span className="text-[10px] text-gray-500">Rotation (deg)</span>
                                            <input
                                                type="range" min="0" max="360"
                                                value={selectedElement.rotation}
                                                onChange={(e) => updateElement(selectedElement.id, 'rotation', Number(e.target.value))}
                                                className="w-full accent-aurum-gold"
                                            />
                                        </div>
                                        <div className="flex items-center gap-2 pt-2">
                                            <input
                                                type="checkbox"
                                                checked={selectedElement.blendMode === 'screen'}
                                                onChange={(e) => updateElement(selectedElement.id, 'blendMode', e.target.checked ? 'screen' : 'normal')}
                                                className="rounded bg-white/10 border-white/20 text-aurum-gold"
                                            />
                                            <label className="text-[10px] text-gray-400">Remove Black Bg (Blend)</label>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* CENTER CANVAS */}
                <div className="flex-1 bg-neutral-950 relative flex flex-col">
                    {/* Canvas Toolbar */}
                    <div className="h-12 border-b border-white/5 flex items-center justify-between px-4 bg-black/20">
                        <div className="flex gap-2">
                            <button
                                onClick={() => setShowGrid(!showGrid)}
                                className={`p-1.5 rounded ${showGrid ? 'bg-indigo-500/20 text-indigo-300' : 'text-gray-600 hover:text-gray-400'}`}
                                title="Toggle Grid"
                            >
                                <Grid size={16} />
                            </button>
                            <button
                                onClick={() => setShowSafeZone(!showSafeZone)}
                                className={`p-1.5 rounded ${showSafeZone ? 'bg-red-500/20 text-red-300' : 'text-gray-600 hover:text-gray-400'}`}
                                title="Toggle Safe Zone"
                            >
                                <Maximize2 size={16} />
                            </button>
                        </div>
                        <div className="text-[10px] text-gray-600 font-mono">
                            {CANVAS_SIZE}x{CANVAS_SIZE}px • 300PPI
                        </div>
                    </div>

                    {/* CANVAS AREA */}
                    <div className="flex-1 flex items-center justify-center p-8 bg-[radial-gradient(circle_at_center,_#333_1px,_transparent_1px)] bg-[length:20px_20px]">
                        <div
                            ref={canvasRef}
                            className={`relative bg-black transition-colors duration-500 shadow-2xl overflow-hidden
                 ${impiMode === 'bw' ? 'grayscale brightness-150 contrast-125' : ''}
              `}
                            style={{
                                width: CANVAS_SIZE,
                                height: CANVAS_SIZE,
                                backgroundColor: impiMode === 'bw' ? '#FFFFFF' : '#000000',
                            }}
                            onClick={() => setSelectedId(null)}
                        >
                            {showGrid && (
                                <div className="absolute inset-0 pointer-events-none opacity-20"
                                    style={{ backgroundImage: `linear-gradient(${impiMode === 'bw' ? '#000' : '#fff'} 1px, transparent 1px), linear-gradient(90deg, ${impiMode === 'bw' ? '#000' : '#fff'} 1px, transparent 1px)`, backgroundSize: '50px 50px' }}>
                                </div>
                            )}

                            {showSafeZone && (
                                <div className="absolute inset-8 border border-red-500/30 border-dashed pointer-events-none z-50">
                                    <span className="absolute top-1 right-2 text-[8px] text-red-500/50 uppercase">Safety Margin</span>
                                </div>
                            )}

                            {/* RENDER ELEMENTS */}
                            {elements.map(el => (
                                <motion.div
                                    key={el.id}
                                    drag
                                    dragMomentum={false}
                                    onDragStart={() => { setIsDragging(true); setSelectedId(el.id); }}
                                    onDragEnd={() => setIsDragging(false)}
                                    onClick={(e) => { e.stopPropagation(); setSelectedId(el.id); }}
                                    style={{
                                        position: 'absolute',
                                        left: `${el.x}%`,
                                        top: `${el.y}%`,
                                        x: '-50%', // Center anchor
                                        y: '-50%',
                                        cursor: isDragging ? 'grabbing' : 'grab',
                                        zIndex: selectedId === el.id ? 100 : 1,
                                        mixBlendMode: el.type === 'image' && el.blendMode ? el.blendMode : 'normal'
                                    }}
                                >
                                    {el.type === 'text' && (
                                        <div
                                            className={`relative whitespace-nowrap leading-none select-none group
                        ${selectedId === el.id ? 'outline outline-1 outline-aurum-gold' : ''}
                      `}
                                            style={{
                                                fontFamily: el.font,
                                                fontSize: `${el.size}px`,
                                                fontWeight: el.weight,
                                                transform: `rotate(${el.rotation}deg)`,
                                                ...(el.color === 'gold-gradient' && impiMode !== 'bw' ? {
                                                    backgroundImage: 'linear-gradient(to bottom, #BF953F, #FCF6BA, #B38728, #FBF5B7, #AA771C)',
                                                    WebkitBackgroundClip: 'text',
                                                    WebkitTextFillColor: 'transparent',
                                                    color: 'transparent'
                                                } : {
                                                    color: getRenderColor(el.color)
                                                })
                                            }}
                                        >
                                            {el.content}
                                            {/* Bounding Box for selection visualization */}
                                            {selectedId === el.id && (
                                                <div className="absolute -inset-2 border border-aurum-gold/50 rounded pointer-events-none">
                                                    <div className="absolute -top-1 -left-1 w-2 h-2 bg-aurum-gold rounded-full"></div>
                                                    <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-aurum-gold rounded-full"></div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {el.type === 'image' && (
                                        <div
                                            className={`relative select-none group ${selectedId === el.id ? 'outline outline-1 outline-aurum-gold' : ''}`}
                                            style={{
                                                width: `${el.width}px`,
                                                transform: `rotate(${el.rotation}deg)`
                                            }}
                                        >
                                            <img
                                                src={el.src}
                                                alt="asset"
                                                className={`w-full h-auto pointer-events-none ${impiMode === 'bw' ? 'brightness-200 grayscale contrast-200' : ''}`}
                                                draggable={false}
                                            />
                                            {selectedId === el.id && (
                                                <div className="absolute -inset-2 border border-aurum-gold/50 rounded pointer-events-none">
                                                    <div className="absolute -top-1 -left-1 w-2 h-2 bg-aurum-gold rounded-full"></div>
                                                    <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-aurum-gold rounded-full"></div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </motion.div>
                            ))}

                        </div>
                    </div>
                </div>

                {/* RIGHT PANEL: EXPORT & DESCRIPTION */}
                <div className="w-80 bg-neutral-900 border-l border-white/5 flex flex-col p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-white font-bold text-sm">IMPI Asset</h3>
                        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full"><X size={18} /></button>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-black/40 rounded-xl p-4 border border-white/5">
                            <h4 className="text-[10px] text-aurum-gold uppercase tracking-widest font-bold mb-2">Class Suggestion</h4>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-xs text-gray-300">
                                    <span className="bg-white/10 text-white px-1.5 py-0.5 rounded font-mono">05</span>
                                    Pharmaceuticals/Supplements
                                </div>
                                <div className="flex items-center gap-2 text-xs text-gray-300">
                                    <span className="bg-white/10 text-white px-1.5 py-0.5 rounded font-mono">35</span>
                                    Advertising/Retail
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <h4 className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Generated Description</h4>
                            <textarea
                                className="w-full h-32 bg-black/20 border border-white/10 rounded-lg p-3 text-xs text-gray-300 resize-none focus:outline-none focus:border-aurum-gold/50 leading-relaxed scrollbar-thin"
                                value={generateDescription()}
                                readOnly
                            />
                            <p className="text-[9px] text-gray-500 italic">* Copy this text for your IMPI application form.</p>
                        </div>

                        <div className="mt-auto pt-6">
                            <button
                                onClick={handleExport}
                                className="w-full bg-aurum-gold hover:bg-yellow-500 text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 uppercase tracking-widest text-xs transition-colors shadow-lg shadow-yellow-900/20"
                            >
                                <Download size={16} /> Export High-Res
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div >,
        document.body
    );
}
