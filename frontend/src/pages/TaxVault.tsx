import { DashboardLayout } from '../components/DashboardLayout';

export default function TaxVault() {
    return (
        <DashboardLayout>
            <div className="space-y-4">
                <h2 className="text-2xl font-bold text-slate-800">Tax Vault</h2>
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <p className="text-slate-600">
                        This page is now reachable from the sidebar. We can next add tax rules, deductions, and quarterly breakdown controls here.
                    </p>
                </div>
            </div>
        </DashboardLayout>
    );
}
