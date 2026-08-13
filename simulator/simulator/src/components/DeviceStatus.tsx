import React from 'react';
import { WifiOff, AlertTriangle } from 'lucide-react';
import type { DeviceStatus as StatusType } from '@/types/device';

interface DeviceStatusProps {
  status: StatusType | string;
  isOn?: boolean;
  size?: 'sm' | 'md';
}

export const DeviceStatus: React.FC<DeviceStatusProps> = ({ status, isOn = false, size = 'md' }) => {
  const normStatus = (status || '').toString().toLowerCase();

  // Status determination
  let badgeStyle = 'bg-slate-800 text-slate-400 border-slate-700/60';
  let label = 'OFF';
  let dotStyle = 'bg-slate-500';
  let icon = null;

  if (normStatus === 'offline') {
    badgeStyle = 'bg-rose-950/60 text-rose-300 border-rose-800/60 font-medium';
    label = 'OFFLINE';
    dotStyle = 'bg-rose-500';
    icon = <WifiOff className="w-3 h-3 text-rose-400 mr-1" />;
  } else if (normStatus === 'error' || normStatus === 'warning') {
    badgeStyle = 'bg-amber-950/60 text-amber-300 border-amber-800/60 font-medium';
    label = 'ERROR';
    dotStyle = 'bg-amber-500 animate-ping';
    icon = <AlertTriangle className="w-3 h-3 text-amber-400 mr-1" />;
  } else if (isOn || normStatus === 'on' || normStatus === 'online') {
    badgeStyle = 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40 shadow-sm shadow-emerald-500/10 font-semibold';
    label = normStatus === 'online' && !isOn ? 'ONLINE' : 'ON';
    dotStyle = 'bg-emerald-400 animate-pulse';
  }

  const py = size === 'sm' ? 'py-0.5 px-2 text-[10px]' : 'py-1 px-2.5 text-xs';

  return (
    <span className={`inline-flex items-center rounded-full border ${badgeStyle} ${py} font-mono uppercase tracking-wider backdrop-blur-xs transition-all duration-200`}>
      {icon}
      {!icon && <span className={`w-1.5 h-1.5 rounded-full ${dotStyle} mr-1.5 flex-shrink-0`} />}
      <span>{label}</span>
    </span>
  );
};

export default DeviceStatus;
