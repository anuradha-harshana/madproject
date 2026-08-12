import React from 'react';
import { useHardware } from '@/context/HardwareContext';
import { 
  Activity, 
  Lightbulb, 
  Plug, 
  Flame, 
  Video, 
  Lock, 
  Thermometer, 
  Radio 
} from 'lucide-react';
import type { DeviceType } from '@/types/device';

export const ActivityFeed: React.FC = () => {
  const { events } = useHardware();

  const getEventIcon = (type: DeviceType) => {
    switch (type) {
      case 'light':
        return Lightbulb;
      case 'outlet':
        return Plug;
      case 'iron':
        return Flame;
      case 'camera':
        return Video;
      case 'lock':
        return Lock;
      case 'thermostat':
        return Thermometer;
      default:
        return Activity;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'safety':
        return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
      case 'warning':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'error':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="rounded-2xl glass-panel border border-slate-800/80 p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <Radio className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h2 className="font-bold text-white text-sm tracking-tight">Live Hardware Activity</h2>
            <p className="text-[11px] text-slate-400">Real-time bus event streaming</p>
          </div>
        </div>

        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-cyan-400">
          ● STREAMING
        </span>
      </div>

      {/* Events List */}
      <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
        {events.length > 0 ? (
          events.map((evt) => {
            const Icon = getEventIcon(evt.type);
            const badgeStyle = getSeverityBadge(evt.severity);

            return (
              <div
                key={evt.id}
                className="group p-3 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800/70 hover:border-slate-700 transition-all duration-200 flex items-center justify-between text-xs animate-slide-left"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/80 text-slate-400 group-hover:text-cyan-400 transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-white">{evt.device_name}</span>
                      <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded border ${badgeStyle}`}>
                        {evt.severity.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-slate-400 text-xs mt-0.5">{evt.description}</p>
                  </div>
                </div>

                <div className="font-mono text-[11px] text-slate-500 font-semibold whitespace-nowrap ml-2">
                  {evt.timestamp}
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-8 text-center text-slate-500 text-xs italic">
            No activity logged yet.
          </div>
        )}
      </div>
    </div>
  );
};
