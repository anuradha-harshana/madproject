import React from 'react';
import type { Device } from '@/types/device';
import { Flame, ShieldAlert, Power, Timer, AlertOctagon, RotateCcw } from 'lucide-react';
import { useHardware } from '@/context/HardwareContext';

interface IronCardProps {
  device: Device;
  onOpenDetails: () => void;
}

export const IronCard: React.FC<IronCardProps> = ({ device, onOpenDetails }) => {
  const { toggleDevice, simulationActions } = useHardware();

  const isOnline = device.status === 'online';
  const isOn = device.is_on && isOnline;
  const cutoffTriggered = Boolean(device.metadata?.safety_cutoff_triggered);

  const runtimeSeconds = device.metadata?.runtime_seconds || 0;
  const maxSafetySeconds = device.metadata?.max_safety_seconds || 200;
  const remainingSeconds = Math.max(0, maxSafetySeconds - runtimeSeconds);

  // Format mm:ss
  const formatMmSs = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progressPercent = Math.min(100, Math.round((runtimeSeconds / maxSafetySeconds) * 100));

  return (
    <div
      onClick={onOpenDetails}
      className={`group relative overflow-hidden rounded-2xl glass-panel p-5 border transition-all duration-300 cursor-pointer ${
        cutoffTriggered
          ? 'border-rose-500/80 bg-gradient-to-br from-rose-950/40 via-slate-900/90 to-slate-950 safety-active'
          : isOn
          ? 'border-amber-500/50 bg-gradient-to-br from-amber-950/30 via-slate-900/90 to-slate-950 shadow-[0_0_30px_rgba(245,158,11,0.2)]'
          : 'border-slate-800/80 bg-slate-900/50 hover:border-slate-700'
      }`}
    >
      {/* Background Heat Glow when ON */}
      {isOn && (
        <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-rose-500/20 blur-3xl pointer-events-none animate-pulse" />
      )}

      {/* Safety Cutoff Warning Overlay Header */}
      {cutoffTriggered && (
        <div className="mb-3 px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center justify-between animate-pulse">
          <span className="flex items-center gap-1.5">
            <AlertOctagon className="w-4 h-4 text-rose-400" />
            Safety Cutoff Triggered
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              simulationActions.resetIronCutoff();
            }}
            className="text-[10px] bg-rose-500 hover:bg-rose-400 text-white px-2 py-0.5 rounded font-mono uppercase tracking-wider transition-colors flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between relative z-10">
        <div className="flex items-center space-x-3">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition-all duration-300 ${
              cutoffTriggered
                ? 'bg-rose-500/20 border-rose-500/50 text-rose-400 shadow-lg shadow-rose-500/30'
                : isOn
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-400 shadow-lg shadow-amber-500/20 scale-105'
                : 'bg-slate-800/80 border-slate-700/80 text-slate-500'
            }`}
          >
            <Flame className={`w-6 h-6 ${isOn ? 'text-amber-400 animate-bounce' : ''}`} />
          </div>

          <div>
            <h3 className="font-bold text-white text-sm tracking-tight flex items-center gap-1.5 group-hover:text-amber-300 transition-colors">
              🔥 {device.name}
              <span className="text-[10px] bg-rose-500/20 text-rose-400 px-1.5 py-0.2 rounded border border-rose-500/30 font-mono">
                SAFETY HIGH
              </span>
            </h3>
            <div className="flex items-center space-x-2 text-xs text-slate-400 mt-0.5">
              <span>{device.room}</span>
              <span>•</span>
              <span className="font-mono text-[11px] uppercase">{device.floor} Floor</span>
            </div>
          </div>
        </div>

        {/* Toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleDevice(device.id);
          }}
          disabled={!isOnline}
          className={`p-2.5 rounded-xl border transition-all duration-200 ${
            isOn
              ? 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/30 hover:bg-rose-600'
              : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700'
          } ${!isOnline ? 'opacity-40 cursor-not-allowed' : ''}`}
          title={isOn ? 'Turn Iron OFF' : 'Turn Iron ON'}
        >
          <Power className="w-4 h-4" />
        </button>
      </div>

      {/* Timer & Safety Cutoff Progress */}
      <div className="mt-4 space-y-3 relative z-10">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <span className={`w-2 h-2 rounded-full ${isOnline ? (isOn ? 'bg-amber-400 animate-pulse' : 'bg-slate-500') : 'bg-red-500'}`} />
            <span className="font-mono font-bold tracking-wider text-slate-300 uppercase">
              Status: {isOnline ? (isOn ? '● ON' : '● OFF') : 'OFFLINE'}
            </span>
          </div>

          {isOn && (
            <span className="font-mono text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
              1800W Active
            </span>
          )}
        </div>

        {/* Runtime & Safety Cutoff Timers */}
        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <div className="text-slate-400 text-[10px] flex items-center gap-1 mb-0.5">
              <Timer className="w-3 h-3 text-slate-400" /> Runtime
            </div>
            <div className="text-white font-bold text-sm tracking-wide">
              {formatMmSs(runtimeSeconds)}
            </div>
          </div>

          <div className={`p-2.5 rounded-xl border ${
            remainingSeconds < 30 ? 'bg-rose-950/40 border-rose-500/40 text-rose-300' : 'bg-slate-950/70 border-slate-800/80 text-amber-400'
          }`}>
            <div className="text-[10px] flex items-center gap-1 mb-0.5 opacity-80">
              <ShieldAlert className="w-3 h-3" /> Safety Cutoff
            </div>
            <div className="font-bold text-sm tracking-wide">
              {formatMmSs(remainingSeconds)} remaining
            </div>
          </div>
        </div>

        {/* Linear Progress Countdown Indicator */}
        {isOn && (
          <div className="space-y-1 pt-1" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>Auto-Cutoff Threshold</span>
              <span className="text-amber-400 font-semibold">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700/50">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  progressPercent > 80 ? 'bg-gradient-to-r from-amber-500 to-rose-500 animate-pulse' : 'bg-gradient-to-r from-amber-400 to-orange-500'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer & Demo trigger */}
      <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400 relative z-10">
        <span className="flex items-center gap-1 text-slate-400">
          Auto-Cutoff: {maxSafetySeconds}s Limit
        </span>

        {isOn && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              simulationActions.triggerSafetyEvent();
            }}
            className="text-[10px] font-mono text-rose-400 hover:text-rose-300 underline font-semibold"
          >
            Force Cutoff Now
          </button>
        )}
      </div>
    </div>
  );
};
