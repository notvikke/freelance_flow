import type { ReactNode } from 'react';
import { LayoutDashboard, PieChart, Calculator, Settings, LogOut, Menu } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface DashboardLayoutProps {
    children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex h-screen bg-slate-50 font-sans">
            {/* Sidebar */}
            <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200">
                <div className="p-6 border-b border-slate-100">
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-500 to-indigo-600">
                        FreelanceFlow
                    </h1>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    <NavItem icon={LayoutDashboard} label="Dashboard" to="/" />
                    <NavItem icon={PieChart} label="Forecasts" to="/forecasts" />
                    <NavItem icon={Calculator} label="Tax Vault" to="/tax-vault" />
                    <NavItem icon={Settings} label="Settings" to="/settings" />
                </nav>
                <div className="p-4 border-t border-slate-100">
                    <button onClick={handleLogout} className="flex items-center space-x-3 text-slate-500 hover:text-red-600 transition-colors w-full px-4 py-2">
                        <LogOut size={20} />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden">
                {/* Mobile Header */}
                <header className="md:hidden bg-white border-b border-slate-200 p-4 flex justify-between items-center">
                    <h1 className="text-xl font-bold text-slate-800">FreelanceFlow</h1>
                    <button className="text-slate-500">
                        <Menu size={24} />
                    </button>
                </header>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8">
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
}

function NavItem({ icon: Icon, label, to }: { icon: LucideIcon, label: string, to: string }) {
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                `flex items-center space-x-3 w-full px-4 py-3 rounded-xl transition-all ${isActive
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`
            }
        >
            <Icon size={20} />
            <span>{label}</span>
        </NavLink>
    );
}
