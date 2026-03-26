import React from 'react';
import { motion } from 'framer-motion';
import { useFinance } from '../../lib/financeContext';
import { calculateBurnRate, calculateRunway } from '../../lib/calculations';
import { Wallet, TrendingDown, Clock, Activity } from 'lucide-react';
import PrivacyBlur from '../common/PrivacyBlur';

const MetricCard = ({ title, value, subtext, icon: Icon, trend, index }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        className="glass-panel p-6 relative overflow-hidden group hover:bg-aurum-gray/60 transition-all duration-300 border border-white/5 hover:border-aurum-gold/20"
    >
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110 duration-500">
            <Icon size={64} />
        </div>

        <div className="flex items-center gap-3 mb-2 relative z-10">
            <div className="p-2 bg-aurum-gold/10 rounded-lg text-aurum-gold group-hover:text-white group-hover:bg-aurum-gold transition-colors duration-300">
                <Icon size={20} />
            </div>
            <h3 className="text-gray-400 font-medium text-sm group-hover:text-gray-300 transition-colors">{title}</h3>
        </div>

        <div className="relative z-10">
            <p className="text-2xl font-bold text-white mb-1 tracking-tight">{value}</p>
            {subtext && <p className="text-xs text-gray-500 group-hover:text-aurum-gold/80 transition-colors">{subtext}</p>}
        </div>

        {trend && (
            <div className={`text-xs mt-2 relative z-10 font-medium ${trend > 0 ? 'text-green-500' : 'text-red-500'}`}>
                {trend > 0 ? '+' : ''}{trend}% vs mes anterior
            </div>
        )}
    </motion.div>
);

const KPIGrid = () => {
    const { metrics, transactions } = useFinance();
    const burnRate = calculateBurnRate(transactions);
    const runway = calculateRunway(metrics.balance, burnRate);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <MetricCard
                index={0}
                title="Balance Actual"
                value={<PrivacyBlur amount={metrics.balance} />}
                subtext="Liquidez disponible"
                icon={Wallet}
            />
            <MetricCard
                index={1}
                title="Burn Rate (Mensual)"
                value={<PrivacyBlur amount={burnRate} />}
                subtext="Gasto operativo promedio"
                icon={TrendingDown}
            />
            <MetricCard
                index={2}
                title="Runway Estimado"
                value={runway === Infinity ? "∞" : `${runway.toFixed(1)} Meses`}
                subtext="Tiempo de vida operativa"
                icon={Clock}
            />
            <MetricCard
                index={3}
                title="Total Inversión (CAPEX)"
                value={<PrivacyBlur amount={metrics.capex} />}
                subtext="Gastos de capital"
                icon={Activity}
            />
        </div>
    );
};

export default KPIGrid;
