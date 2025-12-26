import React from 'react';
import { LucideIcon } from 'lucide-react';

interface SidebarNavItemProps {
  icon: LucideIcon;
  label: string;
  isActive: boolean;
  onClick: () => void;
  isCollapsed: boolean;
  badge?: number;
  disabled?: boolean;
  showDot?: boolean;
}

export const SidebarNavItem: React.FC<SidebarNavItemProps> = ({
  icon: Icon,
  label,
  isActive,
  onClick,
  isCollapsed,
  badge,
  disabled = false,
  showDot = false
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center w-full rounded-lg transition-all duration-300 relative py-4 px-4 ${
        isCollapsed ? 'justify-center' : 'gap-4 text-sm font-semibold'
      } ${
        isActive
          ? 'bg-brand-aqua text-brand-black shadow-glow-aqua'
          : 'text-slate-400 hover:bg-brand-forest/30 hover:text-brand-aqua'
      } ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
      title={isCollapsed ? label : ""}
    >
      <Icon size={20} className="shrink-0" />
      <span className={`transition-opacity duration-300 whitespace-nowrap ${isCollapsed ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'}`}>
        {label}
      </span>
      {badge !== undefined && badge > 0 && (
        <span className={`ml-auto px-2 py-0.5 text-[10px] rounded-md font-bold transition-opacity duration-300 ${
          isActive ? 'bg-brand-black text-brand-aqua' : 'bg-brand-forest text-brand-aqua'
        } ${isCollapsed ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'}`}>
          {badge}
        </span>
      )}
      {isCollapsed && showDot && (
        <span className="absolute top-2 right-2 w-2 h-2 bg-brand-aqua rounded-full shadow-glow-aqua" />
      )}
    </button>
  );
};
