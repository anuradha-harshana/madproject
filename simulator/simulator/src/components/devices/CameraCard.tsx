import React, { useState } from 'react';
import type { Device } from '@/types/device';
import { Camera, Eye, CameraOff, Video, Camera as CameraIcon, X } from 'lucide-react';
import { useHardware } from '@/context/HardwareContext';

interface CameraCardProps {
  device: Device;
  onOpenDetails: () => void;
}

export const CameraCard: React.FC<CameraCardProps> = ({ device, onOpenDetails }) => {
  const { showToast } = useHardware();
  const [snapshotModalOpen, setSnapshotModalOpen] = useState(false);
  const [snapshotTime, setSnapshotTime] = useState<string>('');

  const isOnline = device.status === 'online';
  const isOn = device.is_on && isOnline;

  const handleTakeSnapshot = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isOn) {
      showToast('Camera is offline. Cannot capture snapshot.', 'warning');
      return;
    }
    const now = new Date().toLocaleTimeString();
    setSnapshotTime(now);
    setSnapshotModalOpen(true);
    showToast(`Snapshot captured at ${now}`, 'success');
  };

  return (
    <>
      <div
        onClick={onOpenDetails}
        className={`group relative overflow-hidden rounded-2xl glass-panel p-5 border transition-all duration-300 cursor-pointer ${
          isOn
            ? 'border-indigo-500/40 bg-slate-900/80 hover:border-indigo-500/60'
            : 'border-slate-800/80 bg-slate-900/50 hover:border-slate-700'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between relative z-10 mb-3">
          <div className="flex items-center space-x-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center border transition-all duration-300 ${
                isOn
                  ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400 shadow-lg shadow-indigo-500/20'
                  : 'bg-slate-800/80 border-slate-700/80 text-slate-500'
              }`}
            >
              <Video className="w-5 h-5" />
            </div>

            <div>
              <h3 className="font-bold text-white text-sm tracking-tight group-hover:text-indigo-300 transition-colors">
                {device.name}
              </h3>
              <div className="flex items-center space-x-2 text-xs text-slate-400 mt-0.5">
                <span>{device.room}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleTakeSnapshot}
              disabled={!isOn}
              className={`px-2.5 py-1 rounded-xl text-xs font-mono font-semibold border flex items-center gap-1.5 transition-all ${
                isOn
                  ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/30'
                  : 'bg-slate-800/40 border-slate-800 text-slate-600 cursor-not-allowed'
              }`}
              title="Capture security frame snapshot"
            >
              <CameraIcon className="w-3.5 h-3.5" />
              Snapshot
            </button>
          </div>
        </div>

        {/* Viewport Simulation Frame */}
        <div className="relative w-full h-36 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 flex flex-col items-center justify-center my-3 select-none">
          {isOn ? (
            <>
              {/* Simulated Camera Video Content */}
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black opacity-90" />

              {/* CRT Scanline effect */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/10 to-transparent animate-scanline pointer-events-none" />

              {/* Camera Grid Overlay */}
              <div className="absolute inset-0 border border-cyan-500/10 grid grid-cols-3 grid-rows-3 pointer-events-none" />

              {/* Viewport HUD Info */}
              <div className="absolute top-2 left-2 flex items-center space-x-1.5 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-mono text-emerald-400 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>REC • LIVE HD 1080P</span>
              </div>

              <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-mono text-slate-300 border border-slate-800">
                {new Date().toLocaleTimeString()}
              </div>

              <div className="relative z-10 text-center space-y-1">
                <p className="font-mono text-xs font-bold tracking-widest text-cyan-400 uppercase drop-shadow">
                  SIMULATED CAMERA FEED
                </p>
                <p className="text-[11px] text-slate-400 font-mono">
                  [ 1920x1080 • 30 FPS • H.265 ]
                </p>
              </div>

              <div className="absolute bottom-2 left-2 text-[10px] font-mono text-slate-400 bg-black/50 px-2 py-0.5 rounded">
                CAM_ID: {device.id}
              </div>
            </>
          ) : (
            <div className="text-center space-y-2 text-slate-600 p-4">
              <CameraOff className="w-8 h-8 mx-auto stroke-1" />
              <p className="font-mono text-xs text-slate-500">CAMERA OFFLINE / DISCONNECTED</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs pt-1">
          <div className="flex items-center space-x-2">
            <span className={`w-2 h-2 rounded-full ${isOnline ? (isOn ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500') : 'bg-red-500'}`} />
            <span className="font-mono font-bold tracking-wider text-slate-300 uppercase text-[11px]">
              {isOnline ? (isOn ? '● ONLINE' : '● OFF') : 'OFFLINE'}
            </span>
          </div>

          <span className="font-mono text-[10px] text-slate-400">
            {device.room}
          </span>
        </div>
      </div>

      {/* Snapshot Preview Modal */}
      {snapshotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg bg-slate-900 border border-indigo-500/40 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Camera className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-white text-base">Security Snapshot Capture</h3>
              </div>
              <button
                onClick={() => setSnapshotModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800 p-8 text-center space-y-3">
              <div className="absolute top-3 left-3 bg-indigo-500/20 text-indigo-300 font-mono text-[11px] px-2 py-0.5 rounded border border-indigo-500/30">
                CAP_TIME: {snapshotTime}
              </div>

              <div className="py-8">
                <div className="w-16 h-16 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center mx-auto mb-3">
                  <Eye className="w-8 h-8 animate-pulse" />
                </div>
                <h4 className="font-bold text-white text-sm">{device.name}</h4>
                <p className="text-xs text-slate-400 font-mono mt-1">
                  Location: {device.room} ({device.floor} floor)
                </p>
                <div className="mt-4 p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-emerald-400 inline-block">
                  ✓ Frame stored in memory telemetry log
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setSnapshotModalOpen(false)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-indigo-600/25 transition-all"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
