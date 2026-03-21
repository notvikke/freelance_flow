import { DashboardLayout } from '../components/DashboardLayout';

export default function Settings() {
    return (
        <DashboardLayout>
            <div className="space-y-4">
                <h2 className="text-2xl font-bold text-slate-800">Settings</h2>
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <p className="text-slate-600">
                        This area is now active. Next useful settings to add are profile, default currency, and tax bracket preferences.
                    </p>
                </div>
            </div>
        </DashboardLayout>
    );
}
