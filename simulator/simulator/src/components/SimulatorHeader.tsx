import React from 'react';
import { useHardware } from '@/context/HardwareContext';
import {
  Cpu,
  Radio,
  Plus,
  RefreshCw,
  Power,
  Layers,
  Grid
} from 'lucide-react';

interface SimulatorHeaderProps {
  viewMode: 'grid' | 'floor';
  setViewMode: (mode: 'grid' | 'floor') => void;
  onOpenAddDevice?: () => void;
}

export const SimulatorHeader: React.FC<SimulatorHeaderProps> = ({ viewMode, setViewMode, onOpenAddDevice }) => {
  const { isRealtimeConnected, refreshData, simulationActions } = useHardware();

  return (
    <header className="sticky top-0 z-30 bg-slate-950/90 border-b border-slate-800/80 backdrop-blur-xl px-4 lg:px-8 py-4 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left Title & Status */}
        <div className="flex items-center space-x-3.5">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-500/20">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-extrabold text-white tracking-tight">
                Smart Home Hardware Simulator
              </h1>
              {/* Supabase Connection Status Badge */}
              <span className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono border ${
                isRealtimeConnected
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40 shadow-xs shadow-emerald-500/20'
                  : 'bg-amber-950/80 text-amber-300 border-amber-500/40'
              }`}>
                <Radio className={`w-3 h-3 ${isRealtimeConnected ? 'text-emerald-400 animate-pulse' : 'text-amber-400'}`} />
                <span>{isRealtimeConnected ? 'Supabase Sync Active' : 'Offline Mock Engine'}</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Bidirectional Hardware Controller & Realtime Sync Layer
            </p>
          </div>
        </div>

        {/* Right View Switcher & Action Buttons */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* View Mode Toggle Buttons */}
          <div className="flex items-center p-1 bg-slate-900 border border-slate-800 rounded-xl font-mono text-xs">
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'grid'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Grid View</span>
            </button>
            <button
              onClick={() => setViewMode('floor')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'floor'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Floor View</span>
            </button>
          </div>

          {/* Turn All Off Quick Action */}
          <button
            onClick={() => simulationActions.turnAllLights(false)}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
            title="Turn Off All Lights"
          >
            <Power className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden sm:inline">Turn Off Lights</span>
          </button>

          {/* Refresh Data */}
          <button
            onClick={refreshData}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-cyan-400 border border-slate-800 transition-colors"
            title="Refresh Device State"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Add Device Button */}
          {onOpenAddDevice && (
            <button
              onClick={onOpenAddDevice}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/20 transition-all transform hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4" />
              <span>Add Device</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default SimulatorHeader;
