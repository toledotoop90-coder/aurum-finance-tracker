import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';

const ProductCard = ({ product }) => {
    const cardRef = useRef(null);
    // State for cycling views: 0=front, 1=side, 2=back
    const [viewIndex, setViewIndex] = useState(0);
    const views = ['front', 'side', 'back'];

    // Resolve current image based on viewIndex
    // Priority: product.images[view] -> product.image -> fallback
    const getCurrentImage = () => {
        const currentViewName = views[viewIndex];
        if (product.images && product.images[currentViewName]) {
            return product.images[currentViewName];
        }
        // Fallback to main image only for front view, or if it's the only one available
        if (viewIndex === 0) return product.image;
        if (product.images && product.images.front) return product.images.front;
        return product.image;
    };

    const currentImage = getCurrentImage();

    return (
        <motion.div
            ref={cardRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className={`
                group relative w-full aspect-[4/5] bg-aurum-black rounded-xl overflow-hidden
                border border-white/5 shadow-2xl hover:border-aurum-gold/30 transition-colors
            `}
            onMouseLeave={() => setViewIndex(0)} // Reset to front on leave
        >
            {/* Image Layer */}
            <div className="absolute inset-0 z-0">
                {currentImage ? (
                    <motion.img
                        key={currentImage} // Trigger animation on change
                        initial={{ opacity: 0.8 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        src={currentImage}
                        alt={product.name}
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-zinc-900 text-gray-700">
                        <span className="text-xs uppercase tracking-widest">No Image</span>
                    </div>
                )}
                {/* Gradient Overlay for Text Readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-90" />
            </div>

            {/* View Indicators (only if multiple images exist) */}
            {product.images && (
                <div className="absolute top-4 right-4 z-20 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {views.map((v, i) => (
                        <div
                            key={v}
                            onMouseEnter={() => setViewIndex(i)}
                            className={`w-1.5 h-1.5 rounded-full cursor-pointer transition-colors ${i === viewIndex ? 'bg-aurum-gold' : 'bg-white/20 hover:bg-white/50'}`}
                        />
                    ))}
                </div>
            )}

            {/* Content Layer */}
            <div className="absolute inset-0 z-10 flex flex-col justify-end p-6 pointer-events-none">
                <div className="mb-4 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                    <h5 className="text-aurum-gold text-xs font-bold tracking-[0.2em] mb-2 uppercase">
                        {product.brandName || "AURUM"}
                    </h5>
                    <h3 className="text-white text-2xl font-serif tracking-wide mb-1 leading-tight">
                        {product.name || "Nuevo Producto"}
                    </h3>
                    <p className="text-gray-400 text-xs font-light tracking-wider uppercase">
                        {product.benefit || "High Performance Complex"}
                    </p>
                </div>

                {/* Price Tag (Discreet) */}
                <div className="flex justify-between items-center border-t border-white/10 pt-4">
                    <span className="text-white font-medium">
                        ${product.price?.toLocaleString()} <span className="text-[10px] text-gray-500">MXN</span>
                    </span>
                    <span className="text-[10px] text-aurum-gold border border-aurum-gold/30 px-2 py-1 rounded">
                        {product.stock} UNITS
                    </span>
                </div>
            </div>

            {/* Shine Effect on Hover */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-10 pointer-events-none bg-gradient-to-tr from-transparent via-white to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
        </motion.div>
    );
};

export default ProductCard;
