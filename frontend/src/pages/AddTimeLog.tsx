import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { getProjects, addTimeLog } from '../services/api';
import { Clock } from 'lucide-react';
import type { Project } from '../types';

export default function AddTimeLog() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { projectId } = useParams();

    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedProject, setSelectedProject] = useState(projectId || '');
    const [hours, setHours] = useState('');
    const [description, setDescription] = useState('');
    const [isBillable, setIsBillable] = useState(true);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user?.id) {
            getProjects(user.id).then(data => {
                setProjects(data);
                if (!selectedProject && data.length > 0) {
                    setSelectedProject(data[0].id);
                }
                setLoading(false);
            }).catch(() => setLoading(false));
        }
    }, [user?.id, selectedProject]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await addTimeLog(selectedProject, {
                project_id: selectedProject,
                hours_logged: parseFloat(hours),
                is_billable: isBillable,
                description,
                log_date: new Date().toISOString().split('T')[0]
            });
            navigate('/');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to log time.');
        }
    };

    if (loading) return null;

    return (
        <DashboardLayout>
            <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-8">
                    <div className="flex items-center space-x-3 mb-6">
                        <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                            <Clock size={24} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800">Log Time</h2>
                    </div>

                    {error && <div className="mb-4 text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium leading-6 text-slate-900">Project</label>
                            <select
                                required
                                value={selectedProject}
                                onChange={(e) => setSelectedProject(e.target.value)}
                                className="mt-2 block w-full rounded-md border-0 py-2 px-3 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                            >
                                {projects.map(p => (
                                    <option key={p.id} value={p.id}>{p.name} ({p.currency})</option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium leading-6 text-slate-900">Hours</label>
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    step="0.25"
                                    value={hours}
                                    onChange={(e) => setHours(e.target.value)}
                                    className="mt-2 block w-full rounded-md border-0 py-1.5 px-3 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                    placeholder="e.g. 2.5"
                                />
                            </div>
                            <div className="flex items-end pb-2">
                                <label className="flex items-center space-x-2 text-sm text-slate-700 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={isBillable}
                                        onChange={(e) => setIsBillable(e.target.checked)}
                                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                                    />
                                    <span>Billable Hours</span>
                                </label>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium leading-6 text-slate-900">Description (Optional)</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={3}
                                className="mt-2 block w-full rounded-md border-0 py-1.5 px-3 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                placeholder="What did you work on?"
                            />
                        </div>

                        <div className="mt-6 flex items-center justify-end gap-x-6">
                            <button type="button" onClick={() => navigate('/')} className="text-sm font-semibold leading-6 text-slate-900 hover:text-slate-700">Cancel</button>
                            <button type="submit" disabled={!selectedProject} className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50">Save Time Log</button>
                        </div>
                    </form>
                </div>
            </div>
        </DashboardLayout>
    );
}
