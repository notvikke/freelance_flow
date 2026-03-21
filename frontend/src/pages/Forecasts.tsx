import { DashboardLayout } from '../components/DashboardLayout';

export default function Forecasts() {
    return (
        <DashboardLayout>
            <div className="space-y-4">
                <h2 className="text-2xl font-bold text-slate-800">Forecasts</h2>
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <p className="text-slate-600">
                        This section is connected now. Next step is to expand this into a detailed month-by-month forecast view.
                    </p>
                </div>
            </div>
        </DashboardLayout>
    );
}
