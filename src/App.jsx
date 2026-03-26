import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { FinanceProvider } from './lib/financeContext';
import { useStore } from './lib/store';
import BusinessLayout from './components/layout/BusinessLayout';
import PersonalLayout from './components/layout/PersonalLayout';

// Business Components
import TransactionForm from './components/inputs/TransactionForm';
import TransactionTable from './components/transactions/TransactionTable';
import KPIGrid from './components/dashboard/KPIGrid';
import FinancialCharts from './components/dashboard/FinancialCharts';
import ScenarioBuilder from './components/simulation/ScenarioBuilder';
import OutcomeVisualizer from './components/simulation/OutcomeVisualizer';
import MasterTimeline from './components/roadmap/MasterTimeline';
import FinancialStatements from './components/finance/FinancialStatements';
import ProjectionsDashboard from './components/projections/ProjectionsDashboard';
import DashboardHelp from './components/dashboard/DashboardHelp';
import ToolsDashboard from './components/tools/ToolsDashboard';
import BudgetDashboard from './components/budget/BudgetDashboard';
import InventoryDashboard from './components/inventory/InventoryDashboard';
import ProductLab from './components/products/ProductLab';
import InsightsPanel from './components/insights/InsightsPanel';
import FinancialFlow from './components/analytics/FinancialFlow';
import TaxVault from './components/tax/TaxVault';
import SubscriptionManager from './components/subscriptions/SubscriptionManager';


// Personal Components
import PersonalDashboard from './components/dashboard/PersonalDashboard';
import WealthDashboard from './components/wealth/WealthDashboard';
import AssetGrowthForecaster from './components/wealth/AssetGrowthForecaster';
import GoalsDashboard from './components/goals/GoalsDashboard';
import TheOracle from './components/forecasting/TheOracle';
import CashFlowDashboard from './components/cashflow/CashFlowDashboard';

import { HelpCircle } from 'lucide-react';

function AppContent() {
  const { simParams, setSimParams } = useStore();

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/business/dashboard" replace />} />

      {/* BUSINESS APP ROUTES */}
      <Route path="/business/*" element={
        <BusinessLayout>
          <Routes>
            <Route path="dashboard" element={
              <>
                <div className="mb-8">
                  <h2 className="text-3xl font-bold text-white mb-2">Panorama Financiero</h2>
                  <p className="text-gray-400">Resumen ejecutivo del estado de Aurum Nutrition.</p>
                </div>
                <InsightsPanel />
                <KPIGrid />
                <FinancialCharts />
                <DashboardHelp />
              </>
            } />
            <Route path="transactions" element={
              <div className="space-y-8">
                <TransactionForm />
                <TransactionTable />
              </div>
            } />
            <Route path="flow" element={<FinancialFlow />} />
            <Route path="tax" element={<TaxVault />} />
            <Route path="budget" element={<BudgetDashboard />} />
            <Route path="financial" element={<FinancialStatements />} />
            <Route path="subscriptions" element={<SubscriptionManager />} />
            <Route path="goals" element={<GoalsDashboard />} />
            <Route path="inventory" element={<InventoryDashboard />} />
            <Route path="tools" element={<ToolsDashboard />} />
            <Route path="products" element={<ProductLab />} />
            <Route path="roadmap" element={<MasterTimeline />} />
            <Route path="projections" element={<ProjectionsDashboard />} />
            <Route path="oracle" element={<TheOracle />} />
            <Route path="simulation" element={
              <>
                <div className="mb-8">
                  <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
                    Simulador de Éxito
                    <div className="group relative">
                      <HelpCircle size={24} className="text-gray-600 hover:text-aurum-gold cursor-help transition-colors" />
                      <div className="absolute top-full left-0 mt-2 w-80 bg-aurum-black border border-aurum-gold/30 p-4 rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-50 backdrop-blur-md">
                        <h4 className="text-aurum-gold font-bold mb-2 text-sm">Herramienta de Proyección Financiera</h4>
                        <ul className="text-gray-300 text-xs space-y-2 list-disc pl-4">
                          <li>Proyecta el futuro financiero basado en variables clave.</li>
                          <li>Permite visualizar el impacto del crecimiento en ventas (+10%), reducción de costos (-5%), etc.</li>
                          <li>Úsalo para planear escenarios: Optimista, Realista y Pesimista.</li>
                        </ul>
                      </div>
                    </div>
                  </h2>
                  <p className="text-gray-400">Proyecta el futuro financiero basado en variables clave.</p>
                </div>
                <ScenarioBuilder params={simParams} setParams={setSimParams} />
                <OutcomeVisualizer params={simParams} />
              </>
            } />
          </Routes>
        </BusinessLayout>
      } />

      {/* PERSONAL APP ROUTES */}
      <Route path="/personal/*" element={
        <PersonalLayout>
          <Routes>
            <Route path="dashboard" element={<PersonalDashboard />} />
            <Route path="wealth" element={
              <div className="space-y-8">
                <WealthDashboard />
                <div className="bg-aurum-black/50 p-6 rounded-2xl border border-aurum-gray/50">
                  <h3 className="text-xl font-bold text-white mb-6">Proyector de Crecimiento de Activos</h3>
                  <AssetGrowthForecaster />
                </div>
              </div>
            } />
            <Route path="cashflow" element={<CashFlowDashboard />} />
            <Route path="goals" element={<GoalsDashboard />} />
            <Route path="oracle" element={<TheOracle />} />
          </Routes>
        </PersonalLayout>
      } />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <FinanceProvider>
        <AppContent />
      </FinanceProvider>
    </Router>
  );
}

export default App;
