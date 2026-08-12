import React, { useState } from 'react';
import { useHardware } from '@/context/HardwareContext';
import { 
  Sliders, 
  Lightbulb, 
  WifiOff, 
  Wifi, 
  Flame, 
  Shuffle, 
  AlertTriangle,
  X
} from 'lucide-react';

export const SimulationControls: React.FC = () => {
  const { simulationActions } = useHardware();

  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    title: string;
    description: string;
    action: () => void;
  }>({
    open: false,
    title: '',
    description: '',
    action: () => {},
  });

  const triggerConfirmed = (title: string, description: string, action: () => void) => {
    setConfirmModal({
      open: true,
      title,
      description,
      action,
    });
  };

  const handleConfirm = () => {
    confirmModal.action();
    setConfirmModal((prev) => ({ ...prev, open: false }));
  };

  return (
    <div className="rounded-2xl glass-panel border border-slate-800/80 p-5 space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-bold text-white text-sm tracking-tight">Hardware Simulation Controls</h2>
            <p className="text-[11px] text-slate-400">Interactive live presentation triggers</p>
          </div>
        </div>

        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-indigo-400">
          DEMO ENGINE ACTIVE
        </span>
      </div>

      {/* Grid of Action Triggers */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 font-mono text-xs">
        {/* All Lights ON */}
        <button
          onClick={() => simulationActions.turnAllLights(true)}
          className="p-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-semibold flex flex-col items-center justify-center space-y-1.5 transition-all active:scale-95 group text-center"
        >
          <Lightbulb className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
          <span className="text-[11px]">All Lights ON</span>
        </button>

        {/* All Lights OFF */}
        <button
          onClick={() => simulationActions.turnAllLights(false)}
          className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold flex flex-col items-center justify-center space-y-1.5 transition-all active:scale-95 group text-center"
        >
          <Lightbulb className="w-4 h-4 text-slate-500 group-hover:scale-110 transition-transform" />
          <span className="text-[11px]">All Lights OFF</span>
        </button>

        {/* Random Toggle */}
        <button
          onClick={() => simulationActions.turnRandomDevice()}
          className="p-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-semibold flex flex-col items-center justify-center space-y-1.5 transition-all active:scale-95 group text-center"
        >
          <Shuffle className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
          <span className="text-[11px]">Random Toggle</span>
        </button>

        {/* Simulate Offline */}
        <button
          onClick={() => simulationActions.simulateDeviceOffline()}
          className="p-3 rounded-xl bg-amber-950/30 hover:bg-amber-950/50 border border-amber-500/30 text-amber-300 font-semibold flex flex-col items-center justify-center space-y-1.5 transition-all active:scale-95 group text-center"
        >
          <WifiOff className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
          <span className="text-[11px]">Simulate Offline</span>
        </button>

        {/* Restore Connection */}
        <button
          onClick={() => simulationActions.restoreDeviceConnection()}
          className="p-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-semibold flex flex-col items-center justify-center space-y-1.5 transition-all active:scale-95 group text-center"
        >
          <Wifi className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
          <span className="text-[11px]">Restore Link</span>
        </button>

        {/* Trigger Safety Event */}
        <button
          onClick={() =>
            triggerConfirmed(
              'Trigger Safety Cutoff Test',
              'This will simulate an active thermal emergency on the Bedroom Iron and trigger automatic cutoff shutdown.',
              () => simulationActions.triggerSafetyEvent()
            )
          }
          className="p-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-semibold flex flex-col items-center justify-center space-y-1.5 transition-all active:scale-95 group text-center"
        >
          <Flame className="w-4 h-4 text-rose-400 group-hover:scale-110 transition-transform animate-pulse" />
          <span className="text-[11px]">Safety Cutoff</span>
        </button>
      </div>

      {/* Confirmation Modal */}
      {confirmModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-slate-900 border border-rose-500/50 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-rose-400">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="font-bold text-white text-base">{confirmModal.title}</h3>
              </div>
              <button
                onClick={() => setConfirmModal((prev) => ({ ...prev, open: false }))}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{confirmModal.description}</p>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={() => setConfirmModal((prev) => ({ ...prev, open: false }))}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold rounded-xl shadow-lg shadow-rose-500/30"
              >
                Execute Test Signal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
