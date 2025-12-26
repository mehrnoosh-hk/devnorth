import React from 'react';
import { ChevronDown } from 'lucide-react';

interface MatrixCardProps {
    categories: string[];
    selectedCategory: string;
    onSelectCategory: (category: string) => void;
    onExpand?: () => void;
    isExpanded?: boolean;
    roleTitle: string;
}

export const MatrixCard: React.FC<MatrixCardProps> = ({
    categories,
    selectedCategory,
    onSelectCategory,
    onExpand,
    isExpanded = false,
    roleTitle
}) => {
    const title = "Competency Matrix";
    const description = "A competency matrix (also called a skills matrix, career ladder, or progression framework) is a tool used by tech companies to define expected skills, behaviors, and responsibilities at different career levels for roles like backend engineers. It helps with hiring, performance reviews, promotions, and personal development. There is no universal standard, however common patterns emerge across the industry";

    const truncatedDescription = description.length > 160 && !isExpanded
        ? description.slice(0, 160) + '...'
        : description;

    return (
        <div className={`lg:col-span-2 bg-brand-black/60 rounded-lg shadow-lg border border-brand-forest/30 p-8 flex flex-col relative group overflow-hidden ${isExpanded ? 'h-full' : ''}`}>
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-brand-aqua/50 via-brand-forest/50 to-transparent" />

            <div className={`space-y-4 ${isExpanded ? 'mb-8' : 'mb-8'}`}>
                <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-3">
                    {title}
                </h2>
                <div className="relative">
                    <p className="text-slate-300 font-medium leading-relaxed text-lg max-w-2xl transition-all duration-300">
                        {truncatedDescription}
                        {description.length > 160 && !isExpanded && (
                            <button
                                onClick={onExpand}
                                className="ml-2 text-brand-aqua hover:text-white text-sm font-bold uppercase tracking-wide inline-flex items-center gap-1 group/more"
                            >
                                See more
                                <ChevronDown size={14} className="group-hover/more:translate-y-0.5 transition-transform" />
                            </button>
                        )}
                    </p>
                </div>
            </div>

            <div className="w-full mt-6 mb-4">
                <h3 className="text-sm font-medium text-slate-400 mb-3">Key Competency Categories for {roleTitle}</h3>
                <div className="h-[1px] bg-brand-forest/30 w-full" />
            </div>

            <div className="flex flex-wrap gap-3 mt-auto">
                {categories.map(cat => (
                    <button
                        key={cat}
                        onClick={() => !isExpanded && onSelectCategory(cat)}
                        disabled={isExpanded}
                        className={`px-3 py-2 rounded-sm text-[10px] font-semibold uppercase tracking-wide transition-all duration-300 border ${selectedCategory === cat
                            ? 'bg-brand-turquoise text-white shadow-glow-teal border-brand-aqua/30'
                            : `bg-brand-forest/20 text-brand-turquoise border-brand-forest/40 ${!isExpanded ? 'hover:bg-brand-forest/40 hover:text-brand-aqua' : ''}`
                            } ${isExpanded ? 'cursor-default' : ''}`}
                    >
                        {cat}
                    </button>
                ))}
            </div>
        </div>
    );
};
