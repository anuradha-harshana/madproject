import React from 'react';
import { useHardware } from '@/context/HardwareContext';
import { ShieldAlert, AlertTriangle, Info, CheckCircle2, Flame, ShieldX } from 'lucide-react';
import type { HardwareAlert } from '@/types/device';

export const AlertPanel: React.FC = () => {
  const { alerts } = useHardware();

  const getAlertStyle = (severity: HardwareAlert['severity']) => {
    switch (severity) {
      case 'safety':
        return {
          card: 'bg-rose-950/30 border-rose-500/40 text-rose-200',
          iconBg: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
          badge: 'bg-rose-500 text-white',
          Icon: Flame,
        };
      case 'error':
        return {
          card: 'bg-red-950/30 border-red-500/40 text-red-200',
          iconBg: 'bg-red-500/20 text-red-400 border-red-500/30',
          badge: 'bg-red-500/20 text-red-400 border-red-500/30',
          Icon: ShieldX,
        };
      case 'warning':
        return {
          card: 'bg-amber-950/25 border-amber-500/30 text-amber-200',
          iconBg: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
          badge: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
          Icon: AlertTriangle,
        };
      default:
        return {
          card: 'bg-slate-900/60 border-slate-800 text-slate-300',
          iconBg: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
          badge: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
          Icon: Info,
        };
    }
  };

  return (
    <div className="rounded-2xl glass-panel border border-slate-800/80 p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-bold text-white text-sm tracking-tight">System Alerts</h2>
            <p className="text-[11px] text-slate-400">Active hardware notifications</p>
          </div>
        </div>

        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-amber-400">
          {alerts.length} ALERTS
        </span>
      </div>

      <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
        {alerts.length > 0 ? (
          alerts.map((alt) => {
            const style = getAlertStyle(alt.severity);
            const IconComponent = style.Icon;

            return (
              <div
                key={alt.id}
                className={`p-4 rounded-xl border transition-all duration-200 space-y-2 ${style.card}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div className={`p-2 rounded-xl border ${style.iconBg}`}>
                      <IconComponent className="w-4 h-4" />
                    </div>

                    <div>
                      <h3 className="font-bold text-xs text-white tracking-tight">{alt.title}</h3>
                      <p className="text-[11px] opacity-90">{alt.device_name}</p>
                    </div>
                  </div>

                  <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase ${style.badge}`}>
                    {alt.severity}
                  </span>
                </div>

                <p className="text-xs opacity-90 pl-1 leading-relaxed">{alt.message}</p>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono opacity-70">
                  <span>Logged: {alt.timestamp}</span>
                  <span>ID: {alt.id}</span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-8 text-center text-slate-500 text-xs italic flex flex-col items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            <span>All hardware systems operational. No active alerts.</span>
          </div>
        )}
      </div>
    </div>
  );
};
