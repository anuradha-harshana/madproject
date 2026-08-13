import React, { useState } from 'react';
import type { Device } from '@/types/device';
import { DeviceStatus } from './DeviceStatus';
import {
  Lightbulb,
  Plug,
  Flame,
  Camera,
  WifiOff,
  Power,
  Eye,
  ShieldAlert,
  Clock,
  Zap,
  RotateCcw,
  SlidersHorizontal,
  Lock,
  Thermometer,
  Fan
} from 'lucide-react';
import { useHardware } from '@/context/HardwareContext';

interface DeviceCardProps {
  device: Device;
  onOpenDetails?: (device: Device) => void;
  onViewCamera?: (device: Device) => void;
}

export const DeviceCard: React.FC<DeviceCardProps> = ({ device, onOpenDetails, onViewCamera }) => {
  const { toggleDevice, updateDevice, simulationActions, lastUpdatedDeviceId } = useHardware();
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  const isPulsing = lastUpdatedDeviceId === device.id;
  const isIron = device.type === 'iron';
  const isCamera = device.type === 'camera';
  const isOffline = device.status === 'offline';

  // Running time format helper for Iron timer
  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOffline) return;
    setIsUpdating(true);
    try {
      await toggleDevice(device.id);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSimulateFailure = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsUpdating(true);
    try {
      if (isOffline) {
        simulationActions.restoreDeviceConnection(device.id);
      } else {
        simulationActions.simulateDeviceOffline(device.id);
      }
    } finally {
      setIsUpdating(false);
    }
  };

  // Icon mapping
  const getDeviceIcon = () => {
    switch (device.type) {
      case 'light':
        return <Lightbulb className={`w-5 h-5 ${device.is_on ? 'text-amber-400 fill-amber-400/20 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]' : 'text-slate-500'}`} />;
      case 'outlet':
        return <Plug className={`w-5 h-5 ${device.is_on ? 'text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]' : 'text-slate-500'}`} />;
      case 'iron':
        return <Flame className={`w-5 h-5 ${device.is_on ? 'text-rose-500 animate-pulse drop-shadow-[0_0_10px_rgba(244,63,94,0.6)]' : 'text-slate-500'}`} />;
      case 'camera':
        return <Camera className={`w-5 h-5 ${device.status === 'online' ? 'text-emerald-400' : 'text-slate-500'}`} />;
      case 'thermostat':
        return <Thermometer className={`w-5 h-5 ${device.is_on ? 'text-blue-400' : 'text-slate-500'}`} />;
      case 'lock':
        return <Lock className={`w-5 h-5 ${device.metadata?.locked ? 'text-emerald-400' : 'text-amber-400'}`} />;
      case 'fan':
        return <Fan className={`w-5 h-5 ${device.is_on ? 'text-indigo-400 animate-spin' : 'text-slate-500'}`} />;
      default:
        return <Zap className="w-5 h-5 text-cyan-400" />;
    }
  };

  return (
    <div
      onClick={() => onOpenDetails && onOpenDetails(device)}
      className={`group relative bg-slate-900/80 border rounded-2xl p-5 transition-all duration-300 backdrop-blur-md cursor-pointer hover:shadow-2xl flex flex-col justify-between overflow-hidden ${
        isPulsing
          ? 'border-cyan-400 ring-2 ring-cyan-500/50 shadow-cyan-500/20 scale-[1.01]'
          : isOffline
          ? 'border-rose-950/60 bg-slate-950/50 opacity-80'
          : device.is_on
          ? 'border-cyan-500/30 shadow-lg shadow-cyan-950/20 hover:border-cyan-500/60'
          : 'border-slate-800/80 hover:border-slate-700'
      }`}
    >
      {/* Top Bar: Icon, Title, Status Badge */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center space-x-3 min-w-0">
            <div className={`p-2.5 rounded-xl border transition-colors ${
              device.is_on && !isOffline
                ? 'bg-cyan-950/50 border-cyan-500/30 text-cyan-400'
                : 'bg-slate-800/60 border-slate-700/50 text-slate-400'
            }`}>
              {getDeviceIcon()}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-100 truncate group-hover:text-cyan-400 transition-colors">
                {device.name}
              </h3>
              <p className="text-[11px] text-slate-400 font-mono truncate capitalize">
                {device.room} • {device.floor} floor
              </p>
            </div>
          </div>

          <DeviceStatus status={device.status} isOn={device.is_on} />
        </div>

        {/* Safety Cutoff Alert Banner for Iron */}
        {isIron && device.metadata?.safety_cutoff_triggered && (
          <div className="my-2.5 p-2.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs font-mono flex items-center justify-between animate-fade-in">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-rose-400 flex-shrink-0 animate-bounce" />
              <span>⚠ Safety cutoff triggered</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                updateDevice(device.id, { metadata: { ...device.metadata, safety_cutoff_triggered: false } });
              }}
              className="text-[10px] bg-rose-900/60 hover:bg-rose-800 px-2 py-0.5 rounded text-rose-100 border border-rose-400/30 transition-colors"
            >
              Reset
            </button>
          </div>
        )}

        {/* Iron Timer Display */}
        {isIron && (
          <div className="my-3 p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 font-mono text-xs space-y-1.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-rose-400" />
                <span>Running Time:</span>
              </span>
              <span className={`font-bold text-sm ${device.is_on ? 'text-rose-400 animate-pulse' : 'text-slate-500'}`}>
                {formatTimer(device.metadata?.runtime_seconds || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-800/60 pt-1.5">
              <span>Safety Limit:</span>
              <span>{device.metadata?.max_safety_seconds || 200}s</span>
            </div>
          </div>
        )}

        {/* Camera Live Status Placeholder */}
        {isCamera && (
          <div className="my-3 p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 font-mono text-xs flex items-center justify-between">
            <span className="text-slate-400">Feed Status:</span>
            <span className={`font-bold text-xs uppercase ${device.status === 'online' ? 'text-emerald-400' : 'text-rose-400'}`}>
              {device.status === 'online' ? '● LIVE STREAM' : '○ OFFLINE'}
            </span>
          </div>
        )}

        {/* Power Watts Readout */}
        {!isIron && !isCamera && (
          <div className="my-3 flex items-center justify-between text-xs font-mono text-slate-400 px-1">
            <span>Power Consumption:</span>
            <span className={`font-bold ${device.is_on ? 'text-cyan-400' : 'text-slate-500'}`}>
              {device.is_on ? `${device.power_watts || 15} W` : '0 W'}
            </span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 mt-2">
        {/* Type Specific Action (ON/OFF Toggle or View Camera) */}
        {isCamera ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewCamera && onViewCamera(device);
            }}
            disabled={isOffline}
            className="flex-1 flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-emerald-950/50 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-500/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Camera</span>
          </button>
        ) : (
          <button
            onClick={handleToggle}
            disabled={isOffline || isUpdating}
            className={`flex-1 flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all duration-200 ${
              device.is_on
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md shadow-emerald-900/30 border border-emerald-400/40'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{device.is_on ? 'Turn OFF' : 'Turn ON'}</span>
          </button>
        )}

        {/* Simulate Failure / Offline Toggle Button */}
        <button
          onClick={handleSimulateFailure}
          title={isOffline ? 'Restore Connection' : 'Simulate Hardware Offline/Failure'}
          className={`p-2 rounded-xl border text-xs font-mono transition-colors ${
            isOffline
              ? 'bg-emerald-950/40 border-emerald-600/40 text-emerald-300 hover:bg-emerald-900/60'
              : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-800 hover:bg-rose-950/30'
          }`}
        >
          {isOffline ? <RotateCcw className="w-3.5 h-3.5 text-emerald-400" /> : <WifiOff className="w-3.5 h-3.5" />}
        </button>

        {/* Details Drawer Trigger */}
        {onOpenDetails && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetails(device);
            }}
            title="Configure Device"
            className="p-2 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-cyan-800/60 hover:bg-cyan-950/30 transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};

export default DeviceCard;
