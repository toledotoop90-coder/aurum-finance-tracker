import React, { useState } from 'react';
import { TrendingUp, TrendingDown, DollarSign, PieChart, Activity } from 'lucide-react';
import { useStore } from '../../lib/store';
import AssetAllocation from './AssetAllocation';
import InvestmentPortfolio from './InvestmentPortfolio';
import WealthForecaster from './WealthForecaster';

const WealthDashboard = () => {
    const { isPrivacyMode, personalAssets } = useStore();
    const [activeTab, setActiveTab] = useState('overview');

    // Calculate Wealth Metrics dynamically
    const wealthMetrics = React.useMemo(() => {
        const assets = personalAssets.filter(item => item.type === 'asset');

        // 1. Net Worth (Total Assets)
        const netWorth = assets.reduce((acc, item) => acc + item.value, 0);

        // 2. Daily Change (Sum of all asset changes)
        const dailyChange = assets.reduce((acc, item) => acc + (item.change || 0), 0);

        // 3. Daily Change Percent (Weighted average or simple calc based on total vs change)
        // If we have total value and total change, percent = (change / (total - change)) * 100 roughly, 
        // or just sum of changes / (total - changes). 
        // Let's use: (Total Change / (Net Worth - Total Change)) * 100 for a true "day over day" growth
        const previousValue = netWorth - dailyChange;
        const dailyChangePercent = previousValue > 0 ? ((dailyChange / previousValue) * 100).toFixed(2) : 0;

        // 4. Top Performer (Asset with highest positive change)
        const topPerformerAsset = assets.reduce((prev, current) => {
            return (prev.change > current.change) ? prev : current;
        }, { change: -Infinity, title: 'None', changePercent: 0 });

        const topPerformer = topPerformerAsset.change > 0 ? topPerformerAsset.title : 'N/A';
        const topPerformerReturn = topPerformerAsset.change > 0 ? topPerformerAsset.changePercent : 0;

        return {
            netWorth,
            dailyChange,
            dailyChangePercent,
            topPerformer,
            topPerformerReturn
        };
    }, [personalAssets]);

    const { netWorth, dailyChange, dailyChangePercent, topPerformer, topPerformerReturn } = wealthMetrics;

    const formatCurrency = (amount) => {
        if (isPrivacyMode) return '••••••';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2 bg-gradient-to-r from-aurum-gold to-white bg-clip-text text-transparent">
                        Fortuna Personal
                    </h2>
                    <p className="text-gray-400">Gestión de patrimonio y diversificación de activos.</p>
                </div>

                <div className="flex bg-aurum-black border border-aurum-gray rounded-lg p-1">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'overview' ? 'bg-aurum-gold text-black' : 'text-gray-400 hover:text-white'}`}
                    >
                        Panorama
                    </button>
                    <button
                        onClick={() => setActiveTab('portfolio')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'portfolio' ? 'bg-aurum-gold text-black' : 'text-gray-400 hover:text-white'}`}
                    >
                        Portafolio
                    </button>
                    <button
                        onClick={() => setActiveTab('forecast')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'forecast' ? 'bg-aurum-gold text-black' : 'text-gray-400 hover:text-white'}`}
                    >
                        Predicciones
                    </button>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-aurum-black/50 p-6 rounded-2xl border border-aurum-gray/50 hover:border-aurum-gold/30 transition-all group">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-aurum-gold/10 rounded-xl group-hover:bg-aurum-gold/20 transition-colors">
                            <DollarSign className="text-aurum-gold" size={24} />
                        </div>
                        <span className={`flex items-center text-sm ${dailyChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {dailyChange > 0 ? '+' : ''}{dailyChangePercent}%
                            {dailyChange >= 0 ? <TrendingUp size={16} className="ml-1" /> : <TrendingDown size={16} className="ml-1" />}
                        </span>
                    </div>
                    <p className="text-gray-400 text-sm mb-1">Net Worth</p>
                    <h3 className="text-3xl font-bold text-white tracking-tight">{formatCurrency(netWorth)}</h3>
                </div>

                <div className="bg-aurum-black/50 p-6 rounded-2xl border border-aurum-gray/50 hover:border-aurum-gold/30 transition-all group">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-blue-500/10 rounded-xl group-hover:bg-blue-500/20 transition-colors">
                            <PieChart className="text-blue-400" size={24} />
                        </div>
                        <span className="text-gray-500 text-xs uppercase tracking-wider">Hoy</span>
                    </div>
                    <p className="text-gray-400 text-sm mb-1">Diversificación</p>
                    <h3 className="text-3xl font-bold text-white tracking-tight">5 Clases</h3>
                </div>

                <div className="bg-aurum-black/50 p-6 rounded-2xl border border-aurum-gray/50 hover:border-aurum-gold/30 transition-all group">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-purple-500/10 rounded-xl group-hover:bg-purple-500/20 transition-colors">
                            <Activity className="text-purple-400" size={24} />
                        </div>
                        <span className="text-green-500 text-sm">+{topPerformerReturn}%</span>
                    </div>
                    <p className="text-gray-400 text-sm mb-1">Top Performer</p>
                    <h3 className="text-3xl font-bold text-white tracking-tight">{topPerformer}</h3>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="min-h-[400px]">
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <AssetAllocation />
                        <div className="bg-aurum-black/50 p-6 rounded-2xl border border-aurum-gray/50">
                            <h3 className="text-xl font-bold text-white mb-6">Desglose de Activos Estratégicos</h3>
                            <div className="space-y-4">
                                {personalAssets.slice(0, 10).map((asset) => (
                                    <div key={asset.id} className="flex items-center justify-between p-4 bg-aurum-dark/50 rounded-xl border border-aurum-gray/20 hover:border-aurum-gold/20 transition-all group">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-aurum-gold/10 flex items-center justify-center text-aurum-gold font-bold border border-aurum-gold/20 group-hover:bg-aurum-gold group-hover:text-black transition-colors">
                                                {asset.title.substring(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="text-white font-medium">{asset.title}</p>
                                                <p className="text-xs text-gray-500">{asset.details}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-white font-mono font-medium">{formatCurrency(asset.value)}</p>
                                            <div className={`text-xs flex items-center justify-end gap-1 ${asset.changePercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                                <span>{asset.changePercent > 0 ? '+' : ''}{asset.changePercent}%</span>
                                                {asset.changePercent >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'portfolio' && <InvestmentPortfolio privacy={isPrivacyMode} />}

                {activeTab === 'forecast' && <WealthForecaster privacy={isPrivacyMode} />}
            </div>
        </div>
    );
};

export default WealthDashboard;
