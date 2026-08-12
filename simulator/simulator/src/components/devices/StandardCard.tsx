import React from 'react';
import type { Device } from '@/types/device';
import { Lock, Unlock, Thermometer, Fan, Power, ShieldCheck } from 'lucide-react';
import { useHardware } from '@/context/HardwareContext';

interface StandardCardProps {
  device: Device;
  onOpenDetails: () => void;
}

export const StandardCard: React.FC<StandardCardProps> = ({ device, onOpenDetails }) => {
  const { toggleDevice, updateDevice } = useHardware();

  const isOnline = device.status === 'online';
  const isOn = device.is_on && isOnline;

  const getDeviceIcon = () => {
    if (device.type === 'lock') {
      const isLocked = device.metadata?.locked ?? true;
      return isLocked ? Lock : Unlock;
    }
    if (device.type === 'thermostat') return Thermometer;
    if (device.type === 'fan') return Fan;
    return Power;
  };

  const Icon = getDeviceIcon();

  return (
    <div
      onClick={onOpenDetails}
      className={`group relative overflow-hidden rounded-2xl glass-panel p-5 border transition-all duration-300 cursor-pointer ${
        isOn
          ? 'border-emerald-500/40 bg-gradient-to-br from-emerald-950/20 via-slate-900/80 to-slate-950 glow-emerald'
          : 'border-slate-800/80 bg-slate-900/50 hover:border-slate-700'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between relative z-10">
        <div className="flex items-center space-x-3">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition-all duration-300 ${
              isOn
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400 shadow-lg shadow-emerald-500/20 scale-105'
                : 'bg-slate-800/80 border-slate-700/80 text-slate-500'
            }`}
          >
            <Icon className={`w-6 h-6 ${device.type === 'fan' && isOn ? 'animate-spin' : ''}`} />
          </div>

          <div>
            <h3 className="font-bold text-white text-sm tracking-tight group-hover:text-emerald-300 transition-colors">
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
              ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/30 hover:bg-emerald-400'
              : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700'
          } ${!isOnline ? 'opacity-40 cursor-not-allowed' : ''}`}
          title={isOn ? 'Turn Device OFF' : 'Turn Device ON'}
        >
          <Power className="w-4 h-4" />
        </button>
      </div>

      {/* Device Specific Content */}
      <div className="mt-5 space-y-3 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className={`w-2 h-2 rounded-full ${isOnline ? (isOn ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500') : 'bg-red-500'}`} />
            <span className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase">
              {isOnline ? (isOn ? 'ON / ACTIVE' : 'OFF') : 'OFFLINE'}
            </span>
          </div>

          {device.type === 'thermostat' && (
            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              {device.metadata?.current_temp || 72}°F
            </span>
          )}

          {device.type === 'lock' && (
            <span className="text-xs font-mono text-cyan-400 font-semibold bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
              {device.metadata?.locked ? 'LOCKED' : 'UNLOCKED'}
            </span>
          )}
        </div>

        {/* Thermostat Controls */}
        {device.type === 'thermostat' && (
          <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-xs" onClick={(e) => e.stopPropagation()}>
            <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400 text-[10px]">Target</span>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() =>
                    updateDevice(device.id, {
                      metadata: { ...device.metadata, target_temp: (device.metadata?.target_temp || 70) - 1 },
                    })
                  }
                  className="w-4 h-4 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 flex items-center justify-center font-bold"
                >
                  -
                </button>
                <span className="font-bold text-white">{device.metadata?.target_temp || 70}°F</span>
                <button
                  onClick={() =>
                    updateDevice(device.id, {
                      metadata: { ...device.metadata, target_temp: (device.metadata?.target_temp || 70) + 1 },
                    })
                  }
                  className="w-4 h-4 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 flex items-center justify-center font-bold"
                >
                  +
                </button>
              </div>
            </div>

            <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400 text-[10px]">HVAC Mode</span>
              <span className="font-bold text-cyan-400 uppercase text-[10px]">
                {device.metadata?.mode || 'COOL'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400 relative z-10">
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> System Active
        </span>
        <span className="font-mono text-[10px] text-slate-400">
          Updated {new Date(device.last_updated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
};
