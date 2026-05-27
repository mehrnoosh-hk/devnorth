import React from 'react';

interface MatrixCardProps {
    roleTitle: string;
}

export const MatrixCard: React.FC<MatrixCardProps> = ({
    roleTitle
}) => {
    const title = "Competency Matrix";
    const description = "A competency matrix (also called a skills matrix, career ladder, or progression framework) is a tool used by tech companies to define expected skills, behaviors, and responsibilities at different career levels for roles like backend engineers. It helps with hiring, performance reviews, promotions, and personal development. There is no universal standard, however common patterns emerge across the industry";

    return (
        <div className="lg:col-span-2 bg-brand-black/60 rounded-lg shadow-lg border border-brand-forest/30 p-8 flex flex-col relative group overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-brand-aqua/50 via-brand-forest/50 to-transparent" />

            <div className="space-y-4 mb-8">
                <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-3">
                    {title}
                </h2>
                <div className="relative">
                    <p className="text-slate-300 font-medium leading-relaxed text-lg max-w-2xl transition-all duration-300">
                        {description}
                    </p>
                </div>
            </div>
        </div>
    );
};
