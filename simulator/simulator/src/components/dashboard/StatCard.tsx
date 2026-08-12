import React, { useEffect, useState } from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  colorScheme: 'cyan' | 'emerald' | 'amber' | 'rose';
  trend?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  description,
  icon: Icon,
  colorScheme,
  trend,
}) => {
  const [displayValue, setDisplayValue] = useState<number>(0);

  // Number increment counter animation on load / update
  useEffect(() => {
    let start = 0;
    const duration = 600;
    const steps = 15;
    const increment = (value - start) / steps;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      if (currentStep >= steps) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.round(start + increment * currentStep));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  const themeStyles = {
    cyan: {
      border: 'border-cyan-500/20 hover:border-cyan-500/40',
      iconBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      glow: 'group-hover:shadow-[0_0_25px_rgba(6,182,212,0.15)]',
      accent: 'text-cyan-400',
    },
    emerald: {
      border: 'border-emerald-500/20 hover:border-emerald-500/40',
      iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      glow: 'group-hover:shadow-[0_0_25px_rgba(16,185,129,0.15)]',
      accent: 'text-emerald-400',
    },
    amber: {
      border: 'border-amber-500/20 hover:border-amber-500/40',
      iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      glow: 'group-hover:shadow-[0_0_25px_rgba(245,158,11,0.15)]',
      accent: 'text-amber-400',
    },
    rose: {
      border: 'border-rose-500/20 hover:border-rose-500/40',
      iconBg: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      glow: 'group-hover:shadow-[0_0_25px_rgba(244,63,94,0.15)]',
      accent: 'text-rose-400',
    },
  }[colorScheme];

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl glass-panel p-5 border ${themeStyles.border} transition-all duration-300 ${themeStyles.glow}`}
    >
      {/* Background ambient lighting */}
      <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full opacity-15 blur-xl bg-current text-cyan-400 pointer-events-none" />

      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            {title}
          </p>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold font-mono text-white tracking-tight">
              {displayValue}
            </span>
            {trend && (
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border bg-slate-900/60 ${themeStyles.accent}`}>
                {trend}
              </span>
            )}
          </div>
        </div>

        <div className={`p-3 rounded-xl border ${themeStyles.iconBg} transition-transform duration-300 group-hover:scale-110`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
        <span>{description}</span>
        <div className="w-1.5 h-1.5 rounded-full bg-slate-600 group-hover:bg-cyan-400 transition-colors" />
      </div>
    </div>
  );
};
