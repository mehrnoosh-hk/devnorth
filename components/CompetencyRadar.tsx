import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip
} from 'recharts';
import { Competency, Category } from '../types';

interface Props {
  competencies: Competency[];
  onClick?: () => void;
}

export const CompetencyRadar: React.FC<Props> = ({ competencies, onClick }) => {
  // Aggregate weight by category
  const data = Object.values(Category).map(cat => {
    const competenciesInCat = competencies.filter(c => c.category === cat);
    const totalWeight = competenciesInCat.reduce((acc, curr) => acc + curr.weight, 0);
    const maxWeight = competenciesInCat.length * 5;
    const normalized = maxWeight > 0 ? (totalWeight / maxWeight) * 100 : 0;

    return {
      subject: cat.split(' ')[0],
      fullSubject: cat,
      A: normalized,
      fullMark: 100,
    };
  });

  return (
    <div
      onClick={onClick}
      className={`h-full w-full bg-brand-black/60 rounded-lg shadow-lg border border-brand-forest/30 p-4 flex flex-col relative overflow-hidden group ${onClick ? 'cursor-pointer hover:border-brand-aqua/50 transition-colors' : ''}`}
    >
      <div className="absolute top-0 right-0 p-3 opacity-50">
        <div className="w-12 h-12 bg-brand-aqua/5 blur-xl rounded-full" />
      </div>
      <h3 className="text-[10px] font-bold text-brand-turquoise mb-5 uppercase tracking-wider opacity-60 group-hover:opacity-100 transition-opacity">Ideal Competency Matrix</h3>
      <div className="flex-1 min-h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
            <PolarGrid stroke="#4C6085" strokeWidth={1} />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fill: '#36F1CD', fontSize: 9, fontWeight: 700, letterSpacing: '0.05em' }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 100]}
              tick={false}
              axisLine={false}
            />
            <Radar
              name="Benchmark"
              dataKey="A"
              stroke="#36F1CD"
              strokeWidth={3}
              fill="#36F1CD"
              fillOpacity={0.3}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(50, 50, 44, 0.95)',
                borderRadius: '8px',
                border: '1px solid rgba(54, 241, 205, 0.2)',
                color: '#fff',
                fontSize: '12px',
                fontWeight: '700',
                boxShadow: '0 5px 20px -5px rgba(0,0,0,0.4)',
                backdropFilter: 'blur(8px)'
              }}
              itemStyle={{ color: '#36F1CD' }}
              cursor={{ stroke: '#36F1CD', strokeWidth: 1 }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};