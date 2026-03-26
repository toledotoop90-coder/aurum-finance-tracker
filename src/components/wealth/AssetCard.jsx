import React from 'react';
import { ArrowUpRight, ArrowDownRight, MoreHorizontal } from 'lucide-react';
import { useStore } from '../../lib/store';

const AssetCard = ({ title, value, change, changePercent, icon: Icon, color }) => {
    const { isPrivacyMode } = useStore();

    const formatCurrency = (val) => {
        if (isPrivacyMode) return '••••••';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0
        }).format(val);
    };

    const isPositive = change >= 0;

    return (
        <div className="h-full bg-aurum-black/40 border border-aurum-gray/30 rounded-2xl p-6 hover:border-aurum-gold/50 hover:bg-aurum-black/60 transition-all duration-300 group relative overflow-hidden backdrop-blur-sm shadow-lg hover:shadow-aurum-gold/10">
            <div className={`absolute top-0 right-0 w-32 h-32 bg-${color}-500/5 rounded-full blur-2xl -mr-10 -mt-10 transition-all duration-500 group-hover:bg-${color}-500/15 group-hover:scale-110`} />

            <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                    <div className={`p-3 rounded-xl bg-${color}-500/10 text-${color}-500 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-inner ring-1 ring-${color}-500/20`}>
                        <Icon size={24} />
                    </div>
                    {/* Optional Action Menu - Hidden for cleanliness unless needed */}
                    {/* <button className="text-gray-500 hover:text-white transition-colors opacity-0 group-hover:opacity-100">
                        <MoreHorizontal size={20} />
                    </button> */}
                </div>

                <h3 className="text-gray-400 font-medium text-xs uppercase tracking-wider mb-1">{title}</h3>
                <div className="text-2xl font-bold text-white mb-4 tracking-tight group-hover:text-aurum-gold transition-colors">
                    {formatCurrency(value)}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-aurum-gray/20">
                    <div className={`flex items-center text-sm font-bold ${isPositive ? 'text-emerald-500' : 'text-red-500'} bg-black/20 px-2 py-1 rounded-md`}>
                        {isPositive ? <ArrowUpRight size={14} className="mr-1" /> : <ArrowDownRight size={14} className="mr-1" />}
                        {Math.abs(changePercent)}%
                    </div>
                    <span className="text-[10px] text-gray-500 uppercase tracking-wide">30 días</span>
                </div>
            </div>
        </div>
    );
};

export default AssetCard;
