import React, { useMemo } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  Node, 
  Edge,
  MarkerType,
  Handle,
  Position
} from 'reactflow';
import { Task, Dependency } from '../types';
import { motion } from 'motion/react';
import { AlertCircle, Clock, User } from 'lucide-react';

const TaskNode = ({ data }: { data: Task }) => {
  const priorityColors = {
    low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    medium: 'bg-amber-50 text-amber-700 border-amber-200',
    high: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  return (
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`p-4 rounded-xl border-2 w-64 shadow-lg bg-white ${priorityColors[data.priority]}`}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-slate-400" />
      
      <div className="flex justify-between items-start mb-2">
        <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">
          {data.id}
        </span>
        {data.priority === 'high' && <AlertCircle size={14} className="text-rose-500" />}
      </div>
      
      <h3 className="font-bold text-slate-900 leading-tight mb-2">{data.title}</h3>
      
      <div className="flex gap-3 mt-3 pt-3 border-t border-slate-100">
        <div className="flex items-center gap-1 text-[11px] text-slate-500">
          <Clock size={12} />
          {data.estimated_hours}h
        </div>
        <div className="flex items-center gap-1 text-[11px] text-slate-500">
          <User size={12} />
          {data.assignee || 'Unassigned'}
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-slate-400" />
    </motion.div>
  );
};

const nodeTypes = {
  task: TaskNode,
};

interface GraphViewProps {
  tasks: Task[];
  dependencies: Dependency[];
}

export default function GraphView({ tasks, dependencies }: GraphViewProps) {
  const nodes: Node[] = useMemo(() => {
    return tasks.map((task, index) => ({
      id: task.id,
      type: 'task',
      data: task,
      position: { x: index * 300, y: index * 150 }, // Simple layout for now
    }));
  }, [tasks]);

  const edges: Edge[] = useMemo(() => {
    return dependencies.map((dep) => ({
      id: dep.id,
      source: dep.depends_on_id,
      target: dep.task_id,
      animated: true,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: '#94a3b8',
      },
      style: { stroke: '#94a3b8' },
    }));
  }, [dependencies]);

  return (
    <div className="h-full w-full bg-slate-50">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
      >
        <Background color="#cbd5e1" gap={20} />
        <Controls />
      </ReactFlow>
    </div>
  );
}
