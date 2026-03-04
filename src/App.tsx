import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import GraphView from './components/GraphView';
import AIBriefInput from './components/AIBriefInput';
import { Project, Task, Dependency } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, Zap, ShieldAlert, Users, Calendar } from 'lucide-react';

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [projectData, setProjectData] = useState<{ tasks: Task[], dependencies: Dependency[] } | null>(null);
  const [view, setView] = useState<'brief' | 'graph' | 'dashboard'>('brief');

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (activeProjectId) {
      fetchProjectData(activeProjectId);
    }
  }, [activeProjectId]);

  const fetchProjects = async () => {
    const res = await fetch('/api/projects');
    const data = await res.json();
    setProjects(data);
  };

  const fetchProjectData = async (id: string) => {
    const res = await fetch(`/api/projects/${id}/data`);
    const data = await res.json();
    setProjectData(data);
    setView('graph');
  };

  const handleProjectSuccess = (id: string) => {
    fetchProjects();
    setActiveProjectId(id);
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      <Sidebar 
        projects={projects} 
        activeProjectId={activeProjectId}
        onSelectProject={setActiveProjectId}
        onNewProject={() => setView('brief')}
      />

      <main className="flex-1 flex flex-col relative">
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-10 z-10">
          <div className="flex items-center gap-6">
            <h2 className="text-xl font-bold text-slate-900">
              {activeProjectId ? projects.find(p => p.id === activeProjectId)?.name : 'New Project'}
            </h2>
            
            {activeProjectId && (
              <div className="flex bg-slate-100 p-1 rounded-xl">
                <TabButton 
                  active={view === 'graph'} 
                  onClick={() => setView('graph')} 
                  label="Visual Map" 
                  icon={<Zap size={14} />} 
                />
                <TabButton 
                  active={view === 'dashboard'} 
                  onClick={() => setView('dashboard')} 
                  label="Intelligence" 
                  icon={<LayoutDashboard size={14} />} 
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200" />
              ))}
              <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-900 text-white text-[10px] flex items-center justify-center font-bold">
                +5
              </div>
            </div>
            <button className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200">
              Share Tower
            </button>
          </div>
        </header>

        <div className="flex-1 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {view === 'brief' && (
              <motion.div 
                key="brief"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="h-full flex items-center justify-center p-10"
              >
                <AIBriefInput onSuccess={handleProjectSuccess} />
              </motion.div>
            )}

            {view === 'graph' && projectData && (
              <motion.div 
                key="graph"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full w-full"
              >
                <GraphView 
                  tasks={projectData.tasks} 
                  dependencies={projectData.dependencies} 
                />
              </motion.div>
            )}

            {view === 'dashboard' && projectData && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full p-10 overflow-y-auto"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                  <StatCard icon={<ShieldAlert className="text-rose-500" />} label="Critical Risks" value="3" trend="High Impact" />
                  <StatCard icon={<Users className="text-indigo-500" />} label="Team Velocity" value="84%" trend="+12% vs last week" />
                  <StatCard icon={<Zap className="text-amber-500" />} label="AI Efficiency" value="92%" trend="Optimal Path" />
                  <StatCard icon={<Calendar className="text-emerald-500" />} label="Est. Completion" value="Apr 24" trend="On Track" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 mb-6">AI Prioritization Radar</h3>
                    <div className="space-y-4">
                      {projectData.tasks.slice(0, 4).map((task, i) => (
                        <div key={task.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                          <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-400 text-xs">
                              0{i+1}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 text-sm">{task.title}</p>
                              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Priority: {task.priority}</p>
                            </div>
                          </div>
                          <button className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-slate-600 hover:bg-slate-50 transition-all">
                            View Details
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-900 p-8 rounded-3xl text-white shadow-xl">
                    <h3 className="text-lg font-bold mb-6">Risk Prediction</h3>
                    <div className="space-y-6">
                      <RiskItem label="Dependency Bottleneck" probability={85} color="bg-rose-500" />
                      <RiskItem label="Resource Overload" probability={42} color="bg-amber-500" />
                      <RiskItem label="Timeline Drift" probability={15} color="bg-emerald-500" />
                    </div>
                    <div className="mt-10 p-4 bg-white/10 rounded-2xl border border-white/10">
                      <p className="text-xs text-white/60 leading-relaxed italic">
                        "AI suggests re-allocating 2 team members from Task B to Task D to mitigate the 85% bottleneck risk."
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function TabButton({ active, onClick, label, icon }: { active: boolean, onClick: () => void, label: string, icon: React.ReactNode }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
        active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function StatCard({ icon, label, value, trend }: { icon: React.ReactNode, label: string, value: string, trend: string }) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-slate-50 rounded-xl">{icon}</div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</span>
      </div>
      <p className="text-3xl font-black text-slate-900 mb-1">{value}</p>
      <p className="text-[10px] font-bold text-slate-500">{trend}</p>
    </div>
  );
}

function RiskItem({ label, probability, color }: { label: string, probability: number, color: string }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs font-bold">
        <span className="text-white/60">{label}</span>
        <span>{probability}%</span>
      </div>
      <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${probability}%` }}
          className={`h-full ${color}`}
        />
      </div>
    </div>
  );
}
