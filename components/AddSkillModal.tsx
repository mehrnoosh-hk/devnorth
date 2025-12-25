import React, { useState } from 'react';
import { X, Plus, Save, Sparkles, Star, ClipboardList, Zap, Target, Edit3, MessageSquare } from 'lucide-react';
import { Category, Skill } from '../types';

interface Props {
  onClose: () => void;
  onAdd: (skill: Skill) => void;
  initialSkill?: Skill;
}

export const AddSkillModal: React.FC<Props> = ({ onClose, onAdd, initialSkill }) => {
  const [name, setName] = useState(initialSkill?.name || '');
  const [category, setCategory] = useState<Category>(initialSkill?.category || Category.TECHNICAL);
  const [description, setDescription] = useState(initialSkill?.description || '');
  const [customPrompt, setCustomPrompt] = useState(initialSkill?.customPrompt || '');
  const [weight, setWeight] = useState(initialSkill?.weight || 3);
  const [questionCount, setQuestionCount] = useState(initialSkill?.questionCount || 1);

  const isEditing = !!initialSkill;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;

    const skillData: Skill = {
      id: initialSkill?.id || Math.random().toString(36).substr(2, 9),
      name: name.trim(),
      category,
      description: description.trim(),
      weight,
      questionCount,
      keyBehaviors: initialSkill?.keyBehaviors || [],
      customPrompt: customPrompt.trim() || undefined
    };

    onAdd(skillData);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-brand-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-brand-black rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] w-full max-w-2xl overflow-hidden border border-brand-forest/30 animate-in zoom-in-95 duration-300">

        {/* Header */}
        <div className="px-8 py-6 border-b border-brand-forest/20 flex justify-between items-center bg-brand-black/50 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 ${isEditing ? 'bg-brand-aqua' : 'bg-brand-blue'} text-brand-black rounded-2xl flex items-center justify-center shadow-lg shadow-brand-blue/10`}>
              {isEditing ? <Edit3 size={24} strokeWidth={3} /> : <Plus size={24} strokeWidth={3} />}
            </div>
            <div>
              <h2 className="font-black text-white tracking-tight text-2xl">
                {isEditing ? 'Update Competency' : 'Define Competency'}
              </h2>
              <p className="text-[10px] text-brand-turquoise font-bold uppercase tracking-widest">
                {isEditing ? 'Refining Matrix Entry' : 'New Matrix Entry'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-white hover:bg-brand-forest/20 rounded-xl transition-all"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[80vh] overflow-y-auto">

          <div className="space-y-4">
            <div className="flex items-center gap-2 px-1">
              <ClipboardList size={16} className="text-brand-blue" />
              <h3 className="text-xs font-black text-brand-turquoise uppercase tracking-widest">Skill Foundation</h3>
            </div>

            <div className="bg-brand-black/40 p-6 rounded-3xl border border-brand-forest/20 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">Identity</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Distributed Systems"
                    className="w-full px-5 py-3.5 rounded-2xl border-2 border-brand-forest/40 bg-brand-black text-white placeholder:text-slate-600 focus:ring-4 focus:ring-brand-blue/5 focus:border-brand-blue outline-none transition-all font-bold text-base"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">Classification</label>
                  <div className="relative">
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as Category)}
                      className="w-full px-5 py-3.5 rounded-2xl border-2 border-brand-forest/40 bg-brand-black text-white focus:ring-4 focus:ring-brand-blue/5 focus:border-brand-blue outline-none transition-all font-bold text-base appearance-none cursor-pointer"
                    >
                      {Object.values(Category).map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-brand-blue">
                      <Target size={16} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">Description & Criteria</label>
                <textarea
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Primary evaluation targets for this skill..."
                  rows={2}
                  className="w-full px-5 py-4 rounded-2xl border-2 border-brand-forest/40 bg-brand-black text-white placeholder:text-slate-600 focus:ring-4 focus:ring-brand-blue/5 focus:border-brand-blue outline-none transition-all font-bold text-base resize-none leading-relaxed"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Weighting */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 px-1">
                <Star size={16} className="text-brand-blue" />
                <h3 className="text-xs font-black text-brand-turquoise uppercase tracking-widest">Priority</h3>
              </div>
              <div className="bg-brand-blue/5 p-6 rounded-3xl border border-brand-blue/20 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-brand-blue uppercase tracking-widest">Weight</span>
                  <span className="text-xs font-black text-brand-blue">{weight}/5</span>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setWeight(lvl)}
                      className={`flex-1 h-10 rounded-xl flex items-center justify-center text-xs font-black transition-all ${weight >= lvl
                          ? 'bg-brand-blue text-brand-black shadow-glow-teal'
                          : 'bg-brand-black text-slate-500 border border-brand-forest/30'
                        }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Question Count */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 px-1">
                <MessageSquare size={16} className="text-brand-aqua" />
                <h3 className="text-xs font-black text-brand-turquoise uppercase tracking-widest">Probe Depth</h3>
              </div>
              <div className="bg-brand-aqua/5 p-6 rounded-3xl border border-brand-aqua/20 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-brand-aqua uppercase tracking-widest">Questions</span>
                  <span className="text-xs font-black text-brand-aqua">{questionCount} Qs</span>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setQuestionCount(lvl)}
                      className={`flex-1 h-10 rounded-xl flex items-center justify-center text-xs font-black transition-all ${questionCount >= lvl
                          ? 'bg-brand-aqua text-brand-black shadow-glow-aqua'
                          : 'bg-brand-black text-slate-500 border border-brand-forest/30'
                        }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 px-1">
              <Zap size={16} className="text-brand-aqua" />
              <h3 className="text-xs font-black text-brand-turquoise uppercase tracking-widest">Intelligence Tuning</h3>
            </div>

            <div className="bg-brand-black/40 p-6 rounded-3xl border border-brand-forest/20 space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-brand-aqua/10 rounded-xl border border-brand-aqua/20 text-brand-aqua">
                  <Sparkles size={16} />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Custom Assessment Context</label>
                  <p className="text-[11px] text-slate-500 font-bold mt-0.5">Refine the AI's focus for situational probing.</p>
                </div>
              </div>
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="e.g. 'Emphasize cloud-native scalability' or 'Focus on team leadership during outages'"
                rows={2}
                className="w-full px-5 py-4 rounded-2xl border-2 border-brand-forest/40 bg-brand-black text-white placeholder:text-slate-600 focus:ring-4 focus:ring-brand-aqua/5 focus:border-brand-aqua outline-none transition-all font-bold text-base resize-none"
              />
            </div>
          </div>

          <div className="pt-8 pb-4">
            <button
              type="submit"
              className={`group relative w-full flex items-center justify-center gap-3 py-5 ${isEditing ? 'bg-brand-aqua' : 'bg-brand-blue'} text-brand-black font-black uppercase tracking-[0.3em] text-xs rounded-3xl shadow-2xl hover:brightness-110 transition-all active:scale-[0.98] overflow-hidden`}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              <Save size={18} strokeWidth={3} />
              {isEditing ? 'Save Changes' : 'Register Competency'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};