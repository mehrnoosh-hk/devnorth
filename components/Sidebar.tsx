import React from 'react';
import {
  Users,
  Target,
  Settings,
  Sparkles,
  History as HistoryIcon
} from 'lucide-react';
import { SidebarNavItem } from './SidebarNavItem';
import { ViewState, InterviewSession } from '../types';

interface SidebarProps {
  view: ViewState;
  setView: (view: ViewState) => void;
  history: InterviewSession[];
  isSidebarCollapsed: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  view,
  setView,
  history,
  isSidebarCollapsed
}) => {
  return (
    <aside className={`relative flex flex-col bg-brand-black border-r border-brand-forest/20 flex-shrink-0 z-30 shadow-lg transition-all duration-300 ease-in-out ${isSidebarCollapsed ? 'w-20' : 'w-full md:w-72'}`}>

      {/* Header */}
      <div className={`border-b border-brand-forest/20 flex flex-col transition-all duration-300 h-[88px] ${isSidebarCollapsed ? 'items-center justify-center px-4 py-6' : 'items-start px-6 py-6'}`}>
        <div className={`flex items-center justify-between w-full ${isSidebarCollapsed ? 'flex-col gap-4' : ''}`}>
          <div className={`flex items-center gap-3 text-brand-aqua group cursor-default ${isSidebarCollapsed ? 'justify-center' : ''}`}>
            <div className={`bg-brand-forest/40 p-2 rounded-lg border border-brand-aqua/20 group-hover:border-brand-aqua/50 transition-colors shrink-0`}>
              <Target size={26} />
            </div>
            {!isSidebarCollapsed && (
              <span className="font-bold text-xl tracking-tight group-hover:text-white transition-colors">DevNorth</span>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className={`space-y-2 flex-1 ${isSidebarCollapsed ? 'px-3 py-4' : 'px-4 py-4'}`}>
        <SidebarNavItem
          icon={Users}
          label="Competency Map"
          isActive={view === 'DASHBOARD'}
          onClick={() => setView('DASHBOARD')}
          isCollapsed={isSidebarCollapsed}
        />
        <SidebarNavItem
          icon={HistoryIcon}
          label="Practice Logs"
          isActive={view === 'HISTORY'}
          onClick={() => setView('HISTORY')}
          isCollapsed={isSidebarCollapsed}
          badge={history.length}
          showDot={history.length > 0}
        />
        <SidebarNavItem
          icon={Settings}
          label="Configuration"
          isActive={false}
          onClick={() => {}}
          isCollapsed={isSidebarCollapsed}
          disabled={true}
        />
      </nav>

      {/* AI Intelligence Box */}
      <div className={`transition-all duration-300 ${isSidebarCollapsed ? 'px-2 py-5' : 'px-5 py-5'}`}>
        <div className={`bg-brand-forest/20 rounded-lg border border-brand-turquoise/20 shadow-md overflow-hidden relative group transition-all duration-300 ${isSidebarCollapsed ? 'p-3 flex justify-center' : 'px-5 py-5'}`}>
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-brand-aqua/5 blur-3xl group-hover:bg-brand-aqua/10 transition-colors" />
          <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-2 mb-3'}`}>
            <Sparkles size={16} className="text-brand-aqua animate-pulse shrink-0" />
            {!isSidebarCollapsed && (
              <span className="font-extrabold text-[10px] uppercase tracking-wide text-brand-turquoise">AI Intelligence</span>
            )}
          </div>
          {!isSidebarCollapsed && (
            <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
              Evaluations calibrated against <span className="text-brand-aqua">Staff+ standards</span>. Data persists locally.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
};
