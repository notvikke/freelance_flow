import type { LucideIcon } from 'lucide-react';

interface MetricCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    colorClass: string; // e.g., "text-emerald-600 bg-emerald-100"
    trend?: string;
}

export function MetricCard({ title, value, icon: Icon, colorClass, trend }: MetricCardProps) {
    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start space-x-4">
            <div className={`p-3 rounded-xl ${colorClass}`}>
                <Icon size={24} />
            </div>
            <div>
                <p className="text-sm font-medium text-slate-500">{title}</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
                {trend && (
                    <p className="text-xs font-medium text-emerald-600 mt-1 flex items-center">
                        {trend}
                    </p>
                )}
            </div>
        </div>
    );
}
