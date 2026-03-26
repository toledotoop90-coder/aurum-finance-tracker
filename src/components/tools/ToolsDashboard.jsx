import React, { useState } from 'react';
import { Calculator, Package, TrendingUp, AlertTriangle, Ship, DollarSign, Activity, AlertCircle } from 'lucide-react';
import { useFinance } from '../../lib/financeContext';
import { formatCurrency } from '../../lib/calculations';

const ToolsDashboard = () => {
    const { metrics } = useFinance();
    const [activeTool, setActiveTool] = useState('landed');

    return (
        <div className="space-y-6 animate-fade-in">
            <header className="mb-6">
                <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                    <Calculator className="text-aurum-gold" />
                    Herramientas de Precisión
                </h2>
                <p className="text-gray-400">Calculadoras especializadas para decisiones de alto nivel.</p>
            </header>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap gap-2 p-1 bg-black/40 rounded-lg w-fit border border-white/10 mb-6">
                <button
                    onClick={() => setActiveTool('landed')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-bold transition-all ${activeTool === 'landed' ? 'bg-aurum-gold text-black shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                    <Ship size={16} /> Landed Cost
                </button>
                <button
                    onClick={() => setActiveTool('unit')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-bold transition-all ${activeTool === 'unit' ? 'bg-aurum-gold text-black shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                    <Package size={16} /> Unit Economics
                </button>
                <button
                    onClick={() => setActiveTool('runway')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-bold transition-all ${activeTool === 'runway' ? 'bg-aurum-gold text-black shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                    <Activity size={16} /> Runway
                </button>
            </div>

            {/* Content Area */}
            <div className="glass-panel p-6 min-h-[400px]">
                {activeTool === 'landed' && <LandedCostCalculator />}
                {activeTool === 'unit' && <UnitEconomicsCalculator />}
                {activeTool === 'runway' && <RunwayMonitor metrics={metrics} />}
            </div>
        </div>
    );
};

// --- Sub-Components ---

const LandedCostCalculator = () => {
    const [values, setValues] = useState({
        invoiceValue: 5000, // USD
        freight: 1200, // USD
        insurance: 50, // USD
        exchangeRate: 19.50, // MXN/USD
        igiRate: 10, // % Arancel
        dtaRate: 0.8, // % Derecho Trámite Aduanero
        units: 1000,
        otherExpenses: 5000 // MXN (Agente, Maniobras)
    });

    // Calculations
    const customsValueUSD = values.invoiceValue + values.freight + values.insurance;
    const customsValueMXN = customsValueUSD * values.exchangeRate;

    const igiAmount = customsValueMXN * (values.igiRate / 100);
    const dtaAmount = customsValueMXN * (values.dtaRate / 100);
    const ivaBase = customsValueMXN + igiAmount + dtaAmount;
    const ivaAmount = ivaBase * 0.16;

    const totalImportCostMXN = customsValueMXN + igiAmount + dtaAmount + values.otherExpenses; // Excludes IVA as it is creditable
    const costPerUnit = totalImportCostMXN / values.units;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
                <h3 className="text-xl font-bold text-white mb-4 border-b border-gray-700 pb-2">Datos de Importación</h3>
                <div className="grid grid-cols-2 gap-4">
                    <InputGroup label="Valor Factura (USD)" value={values.invoiceValue} onChange={v => setValues({ ...values, invoiceValue: v })} help="Precio total pagado al proveedor (Incoterm EXW o FOB)." />
                    <InputGroup label="Flete Internacional (USD)" value={values.freight} onChange={v => setValues({ ...values, freight: v })} help="Costo de transporte (Barco/Avión) hasta puerto mexicano." />
                    <InputGroup label="Seguro (USD)" value={values.insurance} onChange={v => setValues({ ...values, insurance: v })} help="Prima de seguro de mercancía (obligatorio para base gravable)." />
                    <InputGroup label="Tipo de Cambio (MXN)" value={values.exchangeRate} onChange={v => setValues({ ...values, exchangeRate: v })} help="Cotización del dólar a la venta (Diario Oficial)." />
                    <InputGroup label="Unidades" value={values.units} onChange={v => setValues({ ...values, units: v })} help="Cantidad total de piezas importadas en este lote." />
                    <InputGroup label="Gastos Locales (MXN)" value={values.otherExpenses} onChange={v => setValues({ ...values, otherExpenses: v })} help="Honorarios de Agente Aduanal, Maniobras en puerto y Flete nacional." />
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4 bg-black/20 p-4 rounded-xl">
                    <InputGroup label="Tasa IGI (Arancel %)" value={values.igiRate} onChange={v => setValues({ ...values, igiRate: v })} help="Impuesto General de Importación. Varía por fracción (Suplementos ~10%)." />
                    <InputGroup label="Tasa DTA (%)" value={values.dtaRate} onChange={v => setValues({ ...values, dtaRate: v })} help="Derecho de Trámite Aduanero. Generalmente 8 al millar (0.8%)." />
                </div>
            </div>

            <div className="bg-aurum-gray/30 p-6 rounded-xl border border-gray-700 h-fit">
                <h3 className="text-xl font-bold text-aurum-gold mb-4 text-center">Resultado: Costo Unitario</h3>
                <div className="text-center mb-8">
                    <span className="text-5xl font-bold text-white block mb-2">{formatCurrency(costPerUnit)}</span>
                    <span className="text-sm text-gray-400">MXN por unidad (Antes de IVA)</span>
                </div>

                <div className="space-y-2 text-sm text-gray-300 border-t border-gray-600 pt-4">
                    <div className="flex justify-between">
                        <span>Valor Aduana (MXN):</span>
                        <span className="font-mono">{formatCurrency(customsValueMXN)}</span>
                    </div>
                    <div className="flex justify-between text-red-300">
                        <span>+ Arancel (IGI):</span>
                        <span className="font-mono">{formatCurrency(igiAmount)}</span>
                    </div>
                    <div className="flex justify-between text-red-300">
                        <span>+ DTA:</span>
                        <span className="font-mono">{formatCurrency(dtaAmount)}</span>
                    </div>
                    <div className="flex justify-between text-yellow-500 font-bold mt-2 pt-2 border-t border-gray-700">
                        <span>IVA en Aduana (Acreditable):</span>
                        <span className="font-mono">{formatCurrency(ivaAmount)}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2 text-center">* El IVA se paga al importar pero se recupera, no es costo directo.</p>
                </div>
            </div>
        </div>
    );
};

const UnitEconomicsCalculator = () => {
    const [values, setValues] = useState({
        salePrice: 850,
        productCost: 250, // Link this mentally to Landed Cost
        shipping: 120, // Free shipping to client
        packaging: 15,
        paymentFeePercent: 3.6, // Stripe/PayPal + IVA
        paymentFixed: 3,
        cac: 150 // Cost per Acquisition
    });

    const paymentCost = (values.salePrice * (values.paymentFeePercent / 100)) + values.paymentFixed;
    const totalCostOfDelivery = values.productCost + values.shipping + values.packaging + paymentCost;
    const grossMargin = values.salePrice - totalCostOfDelivery;
    const netProfit = grossMargin - values.cac;

    const breakEvenRoas = values.salePrice / (grossMargin || 1);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
                <h3 className="text-xl font-bold text-white mb-4 border-b border-gray-700 pb-2">Estructura de Precio</h3>
                <InputGroup label="Precio de Venta (Público)" value={values.salePrice} onChange={v => setValues({ ...values, salePrice: v })} help="Precio final al cliente con IVA incluido." />

                <div className="bg-red-500/5 p-4 rounded-xl space-y-3 border border-red-500/10">
                    <h4 className="text-red-300 text-sm font-bold">Costos Directos</h4>
                    <InputGroup label="Costo Producto (Landed)" value={values.productCost} onChange={v => setValues({ ...values, productCost: v })} help="Tu costo unitario real (ver calculadora Landed Cost)." />
                    <InputGroup label="Envío Promedio" value={values.shipping} onChange={v => setValues({ ...values, shipping: v })} help="Costo promedio de guía (Fedex/Estafeta) si das envío gratis." />
                    <InputGroup label="Caja + Etiquetas (Pick&Pack)" value={values.packaging} onChange={v => setValues({ ...values, packaging: v })} help="Costo de caja, relleno, etiqueta y mano de obra de empaque." />
                </div>

                <div className="bg-blue-500/5 p-4 rounded-xl space-y-3 border border-blue-500/10">
                    <h4 className="text-blue-300 text-sm font-bold">Costos Variables</h4>
                    <div className="flex gap-4">
                        <InputGroup label="Comisión Pasarela (%)" value={values.paymentFeePercent} onChange={v => setValues({ ...values, paymentFeePercent: v })} help="Lo que retiene Stripe/MercadoPago (aprox 3.6% + IVA)." />
                        <InputGroup label="Costo Fijo Pago ($)" value={values.paymentFixed} onChange={v => setValues({ ...values, paymentFixed: v })} help="Tarifa fija por transacción (ej. $3.00 MXN)." />
                    </div>
                    <InputGroup label="CAC (Costo Adquisición Meta/Google)" value={values.cac} onChange={v => setValues({ ...values, cac: v })} help="Cuánto gastas en publicidad para conseguir 1 venta." />
                </div>
            </div>

            <div className="space-y-6">
                {/* Visual Waterfall */}
                <div className="bg-black/40 p-6 rounded-xl flex flex-col items-center justify-center border border-gray-700 h-full relative overflow-hidden">
                    <div className="text-center z-10">
                        <p className="text-gray-400 text-sm mb-1">Tu Utilidad Real de Bolsillo</p>
                        <h2 className={`text-6xl font-bold mb-2 ${netProfit > 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {formatCurrency(netProfit)}
                        </h2>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${netProfit > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                            {((netProfit / values.salePrice) * 100).toFixed(1)}% Margen Neto
                        </span>
                    </div>

                    <div className="w-full mt-8 space-y-2">
                        <ProgressBar label="Costo Producto" amount={values.productCost} total={values.salePrice} color="bg-gray-500" />
                        <ProgressBar label="Logística (Envío+Pack)" amount={values.shipping + values.packaging} total={values.salePrice} color="bg-yellow-500" />
                        <ProgressBar label="Pasarelas" amount={paymentCost} total={values.salePrice} color="bg-blue-500" />
                        <ProgressBar label="Marketing (CAC)" amount={values.cac} total={values.salePrice} color="bg-purple-500" />
                    </div>

                    <div className="absolute bottom-4 right-4 text-right">
                        <p className="text-xs text-gray-500">ROAS Mínimo (Break-Even)</p>
                        <p className="text-xl font-bold text-aurum-gold">{breakEvenRoas.toFixed(2)}x</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const RunwayMonitor = ({ metrics }) => {
    // Logic: Total Available Cash / Monthly Burn Rate
    // We'll simulate burn rate if metrics don't have history, or use OpEx
    const cash = metrics.balance;
    const monthlyBurn = metrics.opex > 0 ? metrics.opex : 1; // Avoid division by zero
    const monthsLeft = cash / monthlyBurn;

    // Status Logic
    const getStatus = (months) => {
        if (months < 3) return { color: 'text-red-500', bg: 'bg-red-500/10', text: 'CRÍTICO', icon: AlertTriangle };
        if (months < 6) return { color: 'text-yellow-500', bg: 'bg-yellow-500/10', text: 'PRECAUCIÓN', icon: AlertTriangle };
        return { color: 'text-green-500', bg: 'bg-green-500/10', text: 'SALUDABLE', icon: TrendingUp };
    };

    const status = getStatus(monthsLeft);
    const StatusIcon = status.icon;

    return (
        <div className="flex flex-col items-center justify-center p-8 text-center max-w-2xl mx-auto">
            <div className={`w-32 h-32 rounded-full flex items-center justify-center mb-6 border-4 ${status.color.replace('text', 'border')} ${status.bg} shadow-[0_0_50px_rgba(0,0,0,0.5)] animate-pulse`}>
                <StatusIcon size={48} className={status.color} />
            </div>

            <h3 className="text-2xl text-gray-400 mb-2">Pista de Vida (Runway)</h3>
            <div className="text-7xl font-bold text-white font-mono mb-4">
                {monthsLeft > 24 ? '+24' : monthsLeft.toFixed(1)} <span className="text-2xl text-gray-500">Meses</span>
            </div>

            <span className={`px-4 py-2 rounded-lg font-bold tracking-wider ${status.bg} ${status.color} mb-8`}>
                ESTADO: {status.text}
            </span>

            <div className="grid grid-cols-2 gap-8 w-full bg-black/40 p-6 rounded-xl border border-gray-700">
                <div>
                    <p className="text-gray-500 text-sm mb-1">Efectivo Disponible</p>
                    <p className="text-2xl font-bold text-white">{formatCurrency(cash)}</p>
                </div>
                <div>
                    <p className="text-gray-500 text-sm mb-1">Burn Rate Mensual</p>
                    <p className="text-2xl font-bold text-red-400">-{formatCurrency(monthlyBurn)}</p>
                </div>
            </div>
            <p className="mt-4 text-xs text-gray-500">
                *Calculado dividiendo tu Saldo Total entre tus Gastos Operativos (OPEX) actuales.
            </p>
        </div>
    );
};

// Helpers
const InputGroup = ({ label, value, onChange, help }) => (
    <div>
        <div className="flex items-center gap-2 mb-1">
            <label className="text-gray-400 text-xs block">{label}</label>
            {help && (
                <div className="group relative inline-flex items-center cursor-help">
                    <AlertCircle size={12} className="text-gray-600 hover:text-aurum-gold transition-colors" />
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-aurum-black border border-aurum-gold/30 p-2 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-50 backdrop-blur-md">
                        <p className="text-gray-300 text-[10px] leading-relaxed text-center">{help}</p>
                        <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-2 h-2 bg-aurum-black border-r border-b border-aurum-gold/30 transform rotate-45"></div>
                    </div>
                </div>
            )}
        </div>
        <input
            type="number"
            value={value}
            onChange={e => onChange(Number(e.target.value))}
            className="w-full bg-black/40 border border-gray-700 rounded p-2 text-white focus:border-aurum-gold outline-none text-sm font-mono"
        />
    </div>
);

const ProgressBar = ({ label, amount, total, color }) => {
    const percent = (amount / total) * 100;
    return (
        <div className="w-full">
            <div className="flex justify-between text-xs mb-0.5">
                <span className="text-gray-400">{label}</span>
                <span className="text-gray-300 font-mono">{formatCurrency(amount)}</span>
            </div>
            <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div className={`h-full ${color}`} style={{ width: `${percent}%` }}></div>
            </div>
        </div>
    );
};

export default ToolsDashboard;
