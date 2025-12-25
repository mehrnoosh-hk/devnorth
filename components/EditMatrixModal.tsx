import React, { useState } from 'react';
import { X, Save, Edit2, Lock } from 'lucide-react';

interface Props {
  title: string;
  description: string;
  onClose: () => void;
  onSave: (title: string, description: string) => void;
}

export const EditMatrixModal: React.FC<Props> = ({ title, description: initialDescription, onClose, onSave }) => {
  const [description, setDescription] = useState(initialDescription);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    onSave(title, description.trim());
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-brand-black/95 backdrop-blur-xl">
      <div className="bg-[#121212] rounded-2xl shadow-[0_30px_90px_-20px_rgba(0,0,0,0.8)] w-full max-w-md overflow-hidden border border-brand-forest/40 animate-in zoom-in-95 duration-300">
        <div className="p-8 border-b border-brand-forest/20 flex justify-between items-center bg-[#121212] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-24 h-24 bg-brand-aqua/10 blur-[50px]" />
          
          <div className="flex items-center gap-4 relative z-10">
            <div className="p-3 bg-brand-aqua text-brand-black rounded-xl shadow-glow-aqua">
              <Edit2 size={24} strokeWidth={3} />
            </div>
            <h2 className="font-black text-white tracking-tighter text-2xl uppercase">Edit Config</h2>
          </div>
          <button onClick={onClose} className="text-slate-600 hover:text-white p-2 hover:bg-brand-forest/20 rounded-xl transition-all relative z-10">
            <X size={28} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between ml-1">
              <label className="block text-[9px] font-black text-brand-turquoise uppercase tracking-[0.4em]">Section Title</label>
              <Lock size={10} className="text-slate-700" />
            </div>
            <div className="w-full px-5 py-4 rounded-xl border border-brand-forest/40 bg-brand-black/40 text-slate-500 font-bold text-base cursor-not-allowed opacity-60">
              {title}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[9px] font-black text-brand-turquoise uppercase tracking-[0.4em] ml-1">Contextual Guidance</label>
            <textarea
              required
              autoFocus
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the purpose of this evaluation matrix..."
              rows={5}
              className="w-full px-5 py-4 rounded-xl border-2 border-brand-forest/40 bg-brand-black text-white placeholder:text-brand-forest/60 focus:border-brand-aqua focus:bg-brand-forest/10 focus:ring-4 focus:ring-brand-aqua/5 outline-none transition-all font-bold text-base resize-none leading-relaxed"
            />
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-3 py-5 bg-gradient-to-r from-brand-turquoise to-brand-aqua text-brand-black font-black uppercase tracking-[0.3em] text-[10px] rounded-xl shadow-glow-aqua transition-all duration-300 hover:scale-[1.02] active:scale-[0.97]"
            >
              <Save size={18} />
              Save Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};