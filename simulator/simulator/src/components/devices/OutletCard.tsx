import React from 'react';
import type { Device } from '@/types/device';
import { Zap, Plug, Power, Gauge } from 'lucide-react';
import { useHardware } from '@/context/HardwareContext';

interface OutletCardProps {
  device: Device;
  onOpenDetails: () => void;
}

export const OutletCard: React.FC<OutletCardProps> = ({ device, onOpenDetails }) => {
  const { toggleDevice } = useHardware();

  const isOnline = device.status === 'online';
  const isOn = device.is_on && isOnline;
  const powerWatts = device.power_watts || (isOn ? 42 : 0);
  const voltage = device.metadata?.voltage || 120;
  const amps = device.metadata?.current_amps || (isOn ? (powerWatts / voltage).toFixed(2) : 0);

  return (
    <div
      onClick={onOpenDetails}
      className={`group relative overflow-hidden rounded-2xl glass-panel p-5 border transition-all duration-300 cursor-pointer ${
        isOn
          ? 'border-cyan-500/40 bg-gradient-to-br from-cyan-950/20 via-slate-900/80 to-slate-950 glow-cyan'
          : 'border-slate-800/80 bg-slate-900/50 hover:border-slate-700'
      }`}
    >
      {/* Background Cyan Glow when ON */}
      {isOn && (
        <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-cyan-500/15 blur-2xl pointer-events-none" />
      )}

      {/* Header */}
      <div className="flex items-start justify-between relative z-10">
        <div className="flex items-center space-x-3">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition-all duration-300 ${
              isOn
                ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-400 shadow-lg shadow-cyan-500/20 scale-105'
                : 'bg-slate-800/80 border-slate-700/80 text-slate-500'
            }`}
          >
            <Plug className="w-6 h-6" />
          </div>

          <div>
            <h3 className="font-bold text-white text-sm tracking-tight group-hover:text-cyan-300 transition-colors">
              {device.name}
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
              ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-lg shadow-cyan-500/30 hover:bg-cyan-400'
              : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700'
          } ${!isOnline ? 'opacity-40 cursor-not-allowed' : ''}`}
          title={isOn ? 'Switch Outlet OFF' : 'Switch Outlet ON'}
        >
          <Power className="w-4 h-4" />
        </button>
      </div>

      {/* Power Monitoring Readout */}
      <div className="mt-5 space-y-3 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className={`w-2 h-2 rounded-full ${isOnline ? (isOn ? 'bg-cyan-400 animate-pulse' : 'bg-slate-500') : 'bg-red-500'}`} />
            <span className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase">
              {isOnline ? (isOn ? 'ON' : 'OFF') : 'OFFLINE'}
            </span>
          </div>

          <div className="flex items-center space-x-1.5 font-mono text-xs font-bold">
            <Zap className={`w-3.5 h-3.5 ${isOn ? 'text-cyan-400 animate-pulse' : 'text-slate-500'}`} />
            <span className={isOn ? 'text-cyan-300' : 'text-slate-500'}>
              Power: {powerWatts}W
            </span>
          </div>
        </div>

        {/* Voltage & Amps Grid */}
        <div className="grid grid-cols-2 gap-2 pt-2 text-xs font-mono">
          <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
            <span className="text-slate-400 text-[10px]">Voltage</span>
            <span className="text-slate-200 font-semibold">{voltage}V</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
            <span className="text-slate-400 text-[10px]">Load Current</span>
            <span className="text-slate-200 font-semibold">{amps}A</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400 relative z-10">
        <span className="flex items-center gap-1">
          <Gauge className="w-3 h-3 text-cyan-400" /> Active Load Monitoring
        </span>
        <span className="font-mono text-[10px] text-slate-400">
          Updated {new Date(device.last_updated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
};
