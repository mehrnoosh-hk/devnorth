import React from 'react';
import { Competency } from '../types';
import { BrainCircuit, Star, Edit2, CheckCircle2, Sparkles } from 'lucide-react';
import { CATEGORY_ICONS, CATEGORY_COLORS } from '../constants';

interface Props {
  competency: Competency;
  onEdit: (competency: Competency) => void;
  onGenerate: (competency: Competency) => void;
  loading: boolean;
  isAssessed?: boolean;
}

export const SkillCard: React.FC<Props> = ({ competency: competency, onEdit, onGenerate, loading, isAssessed }) => {
  // TODO
  // const isHighPriority = skill.weight >= 4;
  const isHighPriority = true;

  // Get category icon and color
  const CategoryIcon = CATEGORY_ICONS[competency.category];
  const categoryColorKey = CATEGORY_COLORS[competency.category];

  return (
    <div className={`relative border rounded-lg p-6 transition-all duration-200 group flex flex-col h-full overflow-hidden border-l-4 ${isAssessed
      ? 'bg-brand-card border-brand-aqua/40 hover:bg-brand-card-hover'
      : 'bg-brand-card border-brand-border hover:border-brand-aqua/30 hover:bg-brand-card-hover'
      }`}
      style={{
        borderLeftColor: `var(--${categoryColorKey})`
      }}
    >

      {/* Subtle Background Glow - Reduced */}
      <div className="absolute -top-24 -left-24 w-48 h-48 bg-brand-aqua/[0.02] blur-[100px] pointer-events-none" />

      {/* Assessed State Border Glow */}
      {isAssessed && (
        <div className="absolute -inset-px rounded-lg border-2 border-brand-aqua/20 pointer-events-none" />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col transition-all duration-200">
        <div className="flex justify-between items-start mb-5 relative z-10">
          <div className="flex items-start gap-3">
            {/* Category Icon */}
            <div
              className="mt-0.5 p-2 rounded-md bg-brand-black/40 border transition-all"
              style={{
                borderColor: `var(--${categoryColorKey})`,
                color: `var(--${categoryColorKey})`
              }}
            >
              <CategoryIcon size={18} strokeWidth={2} />
            </div>

            <h3 className="text-xl font-bold leading-[1.1] tracking-tight transition-colors duration-200 text-white group-hover:text-brand-aqua">
              {competency.name}
            </h3>
          </div>
        </div>

        {!isAssessed && (
          <button
            onClick={() => onEdit(competency)}
            className="absolute top-4 right-4 p-1.5 rounded-md transition-all text-brand-text-muted hover:text-brand-aqua hover:bg-brand-aqua/10 z-20"
            title="Edit Competency"
          >
            <Edit2 size={14} />
          </button>
        )}

        <p className="text-sm font-medium mb-8 min-h-[48px] leading-relaxed relative z-10 text-brand-text-secondary">
          {competency.description}
        </p>

        {/* Depth Indicator */}
        <div className="flex items-center gap-2 mb-4 text-[9px] font-semibold uppercase tracking-wide relative z-10 text-brand-text-muted">
          <BrainCircuit size={10} className="text-brand-text-muted" />
          {1} Question(s) / Session
        </div>
      </div>

      {/* Button Area */}
      <div className="mt-auto relative z-10">
        <button
          onClick={() => onGenerate(competency)}
          disabled={loading}
          className={`flex items-center justify-center gap-3 w-full py-4 px-6 text-xs font-bold uppercase tracking-wide rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${loading
            ? 'bg-brand-border text-brand-text-muted cursor-wait'
            : isAssessed
              ? 'bg-transparent text-brand-aqua border-2 border-brand-aqua/50 hover:bg-brand-aqua hover:text-brand-black'
              : 'bg-brand-aqua text-brand-black hover:bg-brand-turquoise'
            }`}
        >
          {loading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-brand-text-muted border-t-transparent" />
          ) : (
            <BrainCircuit size={18} className="transition-transform duration-200 group-hover:scale-110" />
          )}
          {loading ? 'Analyzing...' : isAssessed ? 'Re-Assess Proficiency' : 'Assess Proficiency'}
        </button>
      </div>

      {/* Assessed indicator badge */}
      {isAssessed && (
        <div className="absolute top-4 right-4 px-2 py-1 rounded bg-brand-aqua/10 border border-brand-aqua/30">
          <CheckCircle2 size={14} className="text-brand-aqua" />
        </div>
      )}
    </div>
  );
};