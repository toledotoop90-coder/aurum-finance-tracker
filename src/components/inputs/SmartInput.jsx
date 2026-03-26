import React, { useState } from 'react';
import { Info } from 'lucide-react';

const SmartInput = ({ label, type = "text", value, onChange, placeholder, helpText, options }) => {
    const [showHelp, setShowHelp] = useState(false);

    return (
        <div className="mb-4 relative">
            <div className="flex items-center gap-2 mb-2">
                <label className="text-gray-400 text-sm font-medium">{label}</label>
                {helpText && (
                    <div
                        className="relative"
                        onMouseEnter={() => setShowHelp(true)}
                        onMouseLeave={() => setShowHelp(false)}
                    >
                        <Info size={14} className="text-aurum-gold cursor-help" />

                        {showHelp && (
                            <div className="absolute left-6 top-1/2 -translate-y-1/2 w-64 p-3 bg-aurum-gray border border-aurum-gold/20 rounded-lg shadow-xl z-50 text-xs text-gray-300">
                                <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-aurum-gray border-l border-b border-aurum-gold/20 transform rotate-45"></div>
                                {helpText}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {type === 'select' ? (
                <select
                    value={value}
                    onChange={onChange}
                    className="w-full input-field bg-aurum-dark text-white appearance-none cursor-pointer"
                >
                    {options.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
            ) : (
                <input
                    type={type}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    className="w-full input-field bg-aurum-dark text-white placeholder-gray-600"
                />
            )}
        </div>
    );
};

export default SmartInput;
