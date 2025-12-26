import React from 'react';
import { Skill } from '../types';
import { BrainCircuit, Star, Edit2, CheckCircle2, Sparkles } from 'lucide-react';

interface Props {
  skill: Skill;
  onEdit: (skill: Skill) => void;
  onGenerate: (skill: Skill) => void;
  loading: boolean;
  isAssessed?: boolean;
}

export const SkillCard: React.FC<Props> = ({ skill, onEdit, onGenerate, loading, isAssessed }) => {
  const isHighPriority = skill.weight >= 4;

  return (
    <div className={`relative border rounded-lg p-6 transition-all duration-700 group flex flex-col h-full overflow-hidden ${
      isAssessed
        ? 'bg-brand-black border-brand-aqua/30 shadow-[0_0_30px_-15px_rgba(54,241,205,0.1)]'
        : 'bg-brand-black/40 border-brand-forest/40 hover:border-brand-aqua/30'
    } hover:shadow-glow-aqua hover:scale-[1.02]`}>
      
      {/* Background Decorative Gradient */}
      <div className={`absolute -top-24 -left-24 w-48 h-48 blur-[80px] transition-colors duration-700 ${
        isAssessed ? 'bg-brand-aqua/10' : 'bg-brand-aqua/5 group-hover:bg-brand-aqua/10'
      }`} />
      
      {/* Large Background Checkmark for Assessed State */}
      {isAssessed && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
          <CheckCircle2 
            size={280} 
            className="text-brand-aqua opacity-[0.25] group-hover:opacity-[0.35] transition-opacity duration-700 rotate-12 -translate-y-4" 
            strokeWidth={1}
          />
        </div>
      )}

      {/* Main Content Area - Dimmed if assessed */}
      <div className={`flex-1 flex flex-col transition-all duration-700 ${isAssessed ? 'opacity-20 group-hover:opacity-40' : 'opacity-100'}`}>
        <div className="flex justify-between items-start mb-5 relative z-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className={`inline-block px-3 py-1.5 text-[9px] font-bold uppercase tracking-wide border rounded-md transition-all duration-500 ${
                isAssessed
                  ? 'text-brand-aqua bg-brand-aqua/10 border-brand-aqua/20'
                  : 'text-brand-turquoise bg-brand-forest/20 border-brand-turquoise/20 group-hover:border-brand-aqua/40'
              }`}>
                {skill.category}
              </span>
              {!isAssessed && (
                <button
                  onClick={() => onEdit(skill)}
                  className="p-1.5 rounded-md transition-all text-slate-400 hover:text-brand-aqua hover:bg-brand-aqua/10"
                  title="Edit Competency"
                >
                  <Edit2 size={14} />
                </button>
              )}
            </div>
            <h3 className={`text-xl font-bold leading-[1.1] tracking-tight transition-colors duration-500 ${
              isAssessed ? 'text-brand-aqua' : 'text-white group-hover:text-brand-aqua'
            }`}>
              {skill.name}
            </h3>
          </div>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all duration-500 ${
            isHighPriority
              ? 'bg-brand-aqua/10 border-brand-aqua/30 text-brand-aqua shadow-glow-aqua'
              : 'bg-brand-forest/30 border-brand-forest/50 text-slate-400'
          }`}>
              <Star size={14} className={isHighPriority ? 'fill-brand-aqua' : ''} />
              <span className="text-xs font-semibold">
                  {skill.weight}.0
              </span>
          </div>
        </div>

        <p className="text-sm font-medium mb-8 min-h-[48px] leading-relaxed relative z-10 text-slate-300">
          {skill.description}
        </p>

        {/* Depth Indicator */}
        <div className="flex items-center gap-2 mb-4 text-[9px] font-semibold uppercase tracking-wide relative z-10 text-slate-400">
          <BrainCircuit size={10} className="text-brand-turquoise" />
          {skill.questionCount || 1} Question(s) / Session
        </div>
      </div>
      
      {/* Button Area - Full Visibility */}
      <div className="mt-auto relative z-10">
        <button
          onClick={() => onGenerate(skill)}
          disabled={loading}
          className={`flex items-center justify-center gap-3 w-full py-4 px-6 text-xs font-bold uppercase tracking-wide rounded-lg transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
            loading
              ? 'bg-brand-forest text-slate-400'
              : isAssessed
                ? 'bg-brand-aqua/20 text-brand-aqua border border-brand-aqua/50 hover:bg-brand-aqua hover:text-brand-black hover:shadow-glow-aqua'
                : 'bg-brand-aqua text-brand-black hover:bg-white hover:shadow-glow-aqua shadow-md'
          }`}
        >
            {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-400 border-t-transparent" />
            ) : (
                <BrainCircuit size={20} className="group-hover:rotate-12 transition-transform duration-300" />
            )}
           {loading ? 'Analyzing...' : isAssessed ? 'Re-Assess Proficiency' : 'Assess Proficiency'}
        </button>
      </div>

      {/* Subtle indicator sparkle for assessed cards */}
      {isAssessed && (
        <div className="absolute top-4 right-4 animate-pulse opacity-40">
          <Sparkles size={16} className="text-brand-aqua" />
        </div>
      )}
    </div>
  );
};