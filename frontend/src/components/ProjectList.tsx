import type { Project } from '../types';
import { Briefcase, ArrowRight, Plus, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ProjectListProps {
    projects: Project[];
}

export function ProjectList({ projects }: ProjectListProps) {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-lg font-semibold text-slate-800">Projects</h3>
                <Link to="/projects/new" className="inline-flex items-center text-sm text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-md font-medium transition-colors">
                    <Plus size={16} className="mr-1" /> Add Project
                </Link>
            </div>
            {projects.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                    No active projects. Add one to get started!
                </div>
            ) : (
                <ul className="divide-y divide-slate-100">
                    {projects.map((project) => (
                        <li key={project.id} className="p-4 hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0 group cursor-pointer">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 group-hover:bg-white group-hover:shadow-sm transition-all">
                                        <Briefcase size={20} />
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-slate-900">{project.name}</h4>
                                        <p className="text-xs text-slate-500 capitalize">{project.status}</p>
                                    </div>
                                </div>
                                <div className="text-right flex items-center space-x-6">
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">
                                            {project.currency} {project.contract_value.toLocaleString()}
                                        </p>
                                        <p className="text-xs text-slate-500">Contract Value</p>
                                    </div>
                                    <div className="flex space-x-2">
                                        <Link to={`/time-logs/new/${project.id}`} className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors" title="Log Time">
                                            <Clock size={18} />
                                        </Link>
                                        <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors" title="View Details">
                                            <ArrowRight size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
