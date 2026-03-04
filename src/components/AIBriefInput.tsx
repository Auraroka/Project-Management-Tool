import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Loader2, Send } from 'lucide-react';

interface AIBriefInputProps {
  onSuccess: (projectId: string) => void;
}

export default function AIBriefInput({ onSuccess }: AIBriefInputProps) {
  const [brief, setBrief] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brief.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brief }),
      });
      const data = await response.json();
      if (data.projectId) {
        onSuccess(data.projectId);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="max-w-2xl mx-auto p-8 bg-white rounded-3xl shadow-2xl border border-slate-100"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-indigo-500 rounded-2xl text-white">
          <Sparkles size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Project Architect</h2>
          <p className="text-slate-500 text-sm">Describe your project and let AI build the roadmap.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <textarea
          value={brief}
          onChange={(e) => setBrief(e.target.value)}
          placeholder="e.g., Build a mobile app for tracking fitness goals with social features and a dashboard..."
          className="w-full h-40 p-5 rounded-2xl bg-slate-50 border-2 border-slate-100 focus:border-indigo-500 focus:ring-0 transition-all resize-none text-slate-700 placeholder:text-slate-400"
        />

        <button
          disabled={loading || !brief.trim()}
          className="w-full mt-6 py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              Architecting Project...
            </>
          ) : (
            <>
              <Send size={20} />
              Generate Control Map
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
}
