import { useState, useEffect } from 'react';
import type { ReactElement } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import AddProject from './pages/AddProject';
import AddTimeLog from './pages/AddTimeLog';
import Forecasts from './pages/Forecasts';
import TaxVault from './pages/TaxVault';
import Settings from './pages/Settings';
import { DashboardLayout } from './components/DashboardLayout';
import { MetricCard } from './components/MetricCard';
import { IncomeChart } from './components/IncomeChart';
import { ProjectList } from './components/ProjectList';
import { Wallet, Lock, Activity } from 'lucide-react';
import type { Project, ForecastResponse, RealHourlyRateResponse } from './types';
import { getProjects, getForecast, getStats } from './services/api';

function ProtectedRoute({ children }: { children: ReactElement }) {
  const { token, isLoading } = useAuth();
  if (isLoading) return <div>Loading...</div>;
  if (!token) return <Navigate to="/login" />;
  return children;
}

function Dashboard() {
  const { user, token } = useAuth();
  const [stats, setStats] = useState<RealHourlyRateResponse | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;

    const fetchData = async () => {
      try {
        const [projectsData, forecastData, statsData] = await Promise.all([
          getProjects(),
          getForecast(),
          getStats()
        ]);
        setProjects(projectsData);
        setForecast(forecastData);
        setStats(statsData);
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex h-64 items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  // Transform forecast for chart (Simplified for MVP)
  // Ideally, backend returns historical + forecast series. 
  // For now, we'll just show a placeholder or basic point.
  const chartData = [
    { month: 'Forecast Q+1', income: 0, forecast: forecast?.forecasted_revenue_q1 || 0 }
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header Section */}
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Overview</h2>
          <p className="text-slate-500">Welcome back, {user?.name || 'Freelancer'}. Here's your financial clarity.</p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCard
            title="Safe to Spend"
            value={stats ? "N/A" : "..."} // Logic pending
            icon={Wallet}
            colorClass="bg-emerald-100 text-emerald-600"
            trend="Calculated from cash flow"
          />
          <MetricCard
            title="Tax Bill (Q+1)"
            value={forecast ? `$${forecast.predicted_tax_bill.toLocaleString()}` : "$0"}
            icon={Lock}
            colorClass="bg-indigo-100 text-indigo-600"
          />
          <MetricCard
            title="Real Hourly Rate"
            value={stats ? `$${stats.real_hourly_rate}/hr` : "$0/hr"}
            icon={Activity}
            colorClass="bg-amber-100 text-amber-600"
            trend="Effective after taxes"
          />
        </div>

        {/* Main Content Split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Chart Section (2/3 width) */}
          <div className="lg:col-span-2">
            <IncomeChart data={chartData} />
          </div>

          {/* Project List (1/3 width) */}
          <div className="lg:col-span-1">
            <ProjectList projects={projects} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/projects/new" element={
            <ProtectedRoute>
              <AddProject />
            </ProtectedRoute>
          } />
          <Route path="/forecasts" element={
            <ProtectedRoute>
              <Forecasts />
            </ProtectedRoute>
          } />
          <Route path="/tax-vault" element={
            <ProtectedRoute>
              <TaxVault />
            </ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          } />
          <Route path="/time-logs/new" element={
            <ProtectedRoute>
              <AddTimeLog />
            </ProtectedRoute>
          } />
          <Route path="/time-logs/new/:projectId" element={
            <ProtectedRoute>
              <AddTimeLog />
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
