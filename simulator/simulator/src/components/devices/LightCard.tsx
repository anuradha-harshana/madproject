import React from 'react';
import type { Device } from '@/types/device';
import { Lightbulb, Sun, Power } from 'lucide-react';
import { useHardware } from '@/context/HardwareContext';

interface LightCardProps {
  device: Device;
  onOpenDetails: () => void;
}

export const LightCard: React.FC<LightCardProps> = ({ device, onOpenDetails }) => {
  const { toggleDevice, updateDevice } = useHardware();

  const isOnline = device.status === 'online';
  const isOn = device.is_on && isOnline;
  const brightness = device.metadata?.brightness ?? (isOn ? 85 : 0);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const val = parseInt(e.target.value, 10);
    updateDevice(device.id, {
      metadata: { ...device.metadata, brightness: val },
      is_on: val > 0,
      power_watts: Math.round((val / 100) * 16),
    });
  };

  return (
    <div
      onClick={onOpenDetails}
      className={`group relative overflow-hidden rounded-2xl glass-panel p-5 border transition-all duration-300 cursor-pointer ${
        isOn
          ? 'border-amber-500/40 bg-gradient-to-br from-amber-950/20 via-slate-900/80 to-slate-950 glow-amber'
          : 'border-slate-800/80 bg-slate-900/50 hover:border-slate-700'
      }`}
    >
      {/* Warm Ambient Glow behind the lightbulb */}
      {isOn && (
        <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-amber-500/20 blur-2xl pointer-events-none animate-pulse" />
      )}

      {/* Card Header */}
      <div className="flex items-start justify-between relative z-10">
        <div className="flex items-center space-x-3">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition-all duration-300 ${
              isOn
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-400 shadow-lg shadow-amber-500/20 scale-105'
                : 'bg-slate-800/80 border-slate-700/80 text-slate-500'
            }`}
          >
            <Lightbulb className={`w-6 h-6 transition-all ${isOn ? 'drop-shadow-[0_0_8px_rgba(245,158,11,0.8)] text-amber-300' : ''}`} />
          </div>

          <div>
            <h3 className="font-bold text-white text-sm tracking-tight group-hover:text-amber-300 transition-colors">
              {device.name}
            </h3>
            <div className="flex items-center space-x-2 text-xs text-slate-400 mt-0.5">
              <span>{device.room}</span>
              <span>•</span>
              <span className="font-mono text-[11px] uppercase">{device.floor} Floor</span>
            </div>
          </div>
        </div>

        {/* Toggle Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleDevice(device.id);
          }}
          disabled={!isOnline}
          className={`p-2.5 rounded-xl border transition-all duration-200 ${
            isOn
              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/30 hover:bg-amber-400'
              : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700'
          } ${!isOnline ? 'opacity-40 cursor-not-allowed' : ''}`}
          title={isOn ? 'Turn Light OFF' : 'Turn Light ON'}
        >
          <Power className="w-4 h-4" />
        </button>
      </div>

      {/* Main State & Brightness */}
      <div className="mt-5 space-y-3 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className={`w-2 h-2 rounded-full ${isOnline ? (isOn ? 'bg-amber-400 animate-pulse' : 'bg-slate-500') : 'bg-red-500'}`} />
            <span className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase">
              {isOnline ? (isOn ? 'ON • 85%' : 'OFF') : 'OFFLINE'}
            </span>
          </div>

          {isOn && (
            <span className="text-xs font-mono text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
              {device.power_watts}W
            </span>
          )}
        </div>

        {/* Dimmer Slider Controls */}
        {isOn && (
          <div className="space-y-1 pt-1" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
              <span className="flex items-center gap-1">
                <Sun className="w-3 h-3 text-amber-400" /> Brightness
              </span>
              <span>{brightness}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={brightness}
              onChange={handleSliderChange}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
            />
          </div>
        )}
      </div>

      {/* Footer info */}
      <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400 relative z-10">
        <span className="flex items-center gap-1">
          💡 Smart Ambiance
        </span>
        <span className="font-mono text-[10px] text-slate-400">
          Updated {new Date(device.last_updated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
};
