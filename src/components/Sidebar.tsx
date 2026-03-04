import React from 'react';
import { Project } from '../types';
import { LayoutDashboard, Plus, Settings, BarChart2, Users, Layers } from 'lucide-react';

interface SidebarProps {
  projects: Project[];
  activeProjectId: string | null;
  onSelectProject: (id: string) => void;
  onNewProject: () => void;
}

export default function Sidebar({ projects, activeProjectId, onSelectProject, onNewProject }: SidebarProps) {
  return (
    <div className="w-72 h-screen bg-white border-r border-slate-200 flex flex-col p-6">
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-black italic">
          CT
        </div>
        <h1 className="font-bold text-xl tracking-tight text-slate-900">Control Tower</h1>
      </div>

      <nav className="space-y-1 mb-10">
        <NavItem icon={<LayoutDashboard size={18} />} label="Dashboard" active />
        <NavItem icon={<Layers size={18} />} label="All Projects" />
        <NavItem icon={<Users size={18} />} label="Team Capacity" />
        <NavItem icon={<BarChart2 size={18} />} label="Risk Radar" />
        <NavItem icon={<Settings size={18} />} label="Settings" />
      </nav>

      <div className="flex-1 overflow-y-auto">
        <div className="flex items-center justify-between mb-4 px-2">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Recent Projects</h2>
          <button 
            onClick={onNewProject}
            className="p-1 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
          >
            <Plus size={16} />
          </button>
        </div>

        <div className="space-y-1">
          {projects.map((project) => (
            <button
              key={project.id}
              onClick={() => onSelectProject(project.id)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeProjectId === project.id 
                  ? 'bg-indigo-50 text-indigo-700' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {project.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-auto pt-6 border-t border-slate-100">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
            SA
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-slate-900">Shabbir Ahmad</p>
            <p className="text-[10px] text-slate-500">Project Architect</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <button className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
      active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
    }`}>
      {icon}
      {label}
    </button>
  );
}
