import React from 'react';
import { useHardware } from '@/context/HardwareContext';
import { CheckCircle2, AlertTriangle, Info, Flame, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useHardware();

  if (toasts.length === 0) return null;

  const getToastIcon = (type: string) => {
    switch (type) {
      case 'safety':
        return Flame;
      case 'success':
        return CheckCircle2;
      case 'warning':
      case 'error':
        return AlertTriangle;
      default:
        return Info;
    }
  };

  const getToastStyle = (type: string) => {
    switch (type) {
      case 'safety':
        return 'bg-slate-900/95 border-rose-500/80 text-rose-200 shadow-rose-500/20';
      case 'success':
        return 'bg-slate-900/95 border-emerald-500/80 text-emerald-200 shadow-emerald-500/20';
      case 'warning':
        return 'bg-slate-900/95 border-amber-500/80 text-amber-200 shadow-amber-500/20';
      case 'error':
        return 'bg-slate-900/95 border-red-500/80 text-red-200 shadow-red-500/20';
      default:
        return 'bg-slate-900/95 border-cyan-500/80 text-cyan-200 shadow-cyan-500/20';
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col space-y-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const Icon = getToastIcon(toast.type);
        const style = getToastStyle(toast.type);

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start justify-between p-3.5 rounded-2xl border backdrop-blur-xl shadow-xl transition-all duration-300 animate-slide-left ${style}`}
          >
            <div className="flex items-start space-x-3">
              <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-white leading-tight">{toast.message}</p>
                <span className="text-[10px] font-mono text-slate-400 block">{toast.timestamp}</span>
              </div>
            </div>

            <button
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors ml-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
