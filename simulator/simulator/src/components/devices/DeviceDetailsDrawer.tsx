import React from 'react';
import { useHardware } from '@/context/HardwareContext';
import { 
  X, 
  Clock, 
  Zap, 
  Cpu, 
  Wifi, 
  WifiOff, 
  Flame, 
  RotateCcw,
  Building
} from 'lucide-react';

export const DeviceDetailsDrawer: React.FC = () => {
  const { 
    selectedDevice, 
    setSelectedDeviceId, 
    toggleDevice, 
    updateDevice, 
    events, 
    simulationActions 
  } = useHardware();

  if (!selectedDevice) return null;

  const deviceEvents = events.filter((e) => e.device_id === selectedDevice.id);
  const isOnline = selectedDevice.status === 'online';
  const isOn = selectedDevice.is_on && isOnline;

  const handleClose = () => {
    setSelectedDeviceId(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={handleClose}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md h-full bg-slate-950/95 border-l border-slate-800 shadow-2xl flex flex-col overflow-y-auto animate-slide-left text-slate-200 select-none">
        {/* Header */}
        <div className="p-6 border-b border-slate-800/80 flex items-center justify-between sticky top-0 bg-slate-950/90 backdrop-blur-md z-20">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-cyan-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-white text-base tracking-tight">{selectedDevice.name}</h2>
              <p className="text-xs text-slate-400 font-mono">ID: {selectedDevice.id}</p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 p-6 space-y-6">
          {/* Status Banner */}
          <div className={`p-4 rounded-2xl border flex items-center justify-between ${
            isOn 
              ? 'bg-gradient-to-r from-emerald-950/40 to-slate-900 border-emerald-500/40 text-emerald-300' 
              : 'bg-slate-900/60 border-slate-800 text-slate-400'
          }`}>
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 rounded-full ${isOnline ? (isOn ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500') : 'bg-red-500'}`} />
              <div>
                <div className="font-mono text-xs font-bold uppercase tracking-wider">
                  {isOnline ? (isOn ? 'DEVICE ACTIVE' : 'STANDBY') : 'HARDWARE OFFLINE'}
                </div>
                <div className="text-[11px] opacity-80 font-mono">
                  {isOnline ? 'Realtime Relay Synchronized' : 'Hardware Disconnected'}
                </div>
              </div>
            </div>

            <button
              onClick={() => toggleDevice(selectedDevice.id)}
              disabled={!isOnline}
              className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all ${
                isOn 
                  ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-md shadow-emerald-500/20' 
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              } ${!isOnline ? 'opacity-40 cursor-not-allowed' : ''}`}
            >
              {isOn ? 'TURN OFF' : 'TURN ON'}
            </button>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 gap-3 font-mono text-xs">
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-1">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-cyan-400" /> Power Load
              </span>
              <p className="text-white font-bold text-base">{selectedDevice.power_watts}W</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-1">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Building className="w-3.5 h-3.5 text-indigo-400" /> Location
              </span>
              <p className="text-white font-bold text-xs truncate">{selectedDevice.room}</p>
              <p className="text-[10px] text-slate-500 uppercase">{selectedDevice.floor} Floor</p>
            </div>
          </div>

          {/* Iron Special Safety Section if Iron */}
          {selectedDevice.type === 'iron' && (
            <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-3">
              <div className="flex items-center justify-between text-xs text-amber-400 font-semibold">
                <span className="flex items-center gap-1.5">
                  <Flame className="w-4 h-4" /> Thermal Safety Cutoff
                </span>
                <span className="font-mono text-[10px] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  {selectedDevice.metadata?.max_safety_seconds || 200}s MAX
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Current Runtime</span>
                  <span className="text-white font-bold">{selectedDevice.metadata?.runtime_seconds || 0}s</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Cutoff Flag</span>
                  <span className={selectedDevice.metadata?.safety_cutoff_triggered ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                    {selectedDevice.metadata?.safety_cutoff_triggered ? 'TRIGGERED' : 'NORMAL'}
                  </span>
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => simulationActions.triggerSafetyEvent()}
                  className="flex-1 py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-mono text-xs font-semibold rounded-xl border border-rose-500/30 transition-colors"
                >
                  Test Auto-Cutoff
                </button>
                <button
                  onClick={() => simulationActions.resetIronCutoff()}
                  className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs font-semibold rounded-xl border border-slate-700 transition-colors"
                >
                  Reset
                </button>
              </div>
            </div>
          )}

          {/* Device Controls */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Hardware Simulation Controls
            </h3>
            
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  if (isOnline) simulationActions.simulateDeviceOffline(selectedDevice.id);
                  else simulationActions.restoreDeviceConnection(selectedDevice.id);
                }}
                className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold flex items-center justify-center space-x-2 text-slate-300 transition-colors"
              >
                {isOnline ? (
                  <>
                    <WifiOff className="w-4 h-4 text-amber-400" />
                    <span>Drop Connection</span>
                  </>
                ) : (
                  <>
                    <Wifi className="w-4 h-4 text-emerald-400" />
                    <span>Restore Link</span>
                  </>
                )}
              </button>

              <button
                onClick={() =>
                  updateDevice(selectedDevice.id, {
                    last_updated: new Date().toISOString(),
                  })
                }
                className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold flex items-center justify-center space-x-2 text-slate-300 transition-colors"
              >
                <RotateCcw className="w-4 h-4 text-cyan-400" />
                <span>Force Ping</span>
              </button>
            </div>
          </div>

          {/* Event History Stream for this Device */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between text-xs">
              <h3 className="font-semibold text-slate-400 uppercase tracking-wider">
                Telemetry Log ({deviceEvents.length})
              </h3>
              <Clock className="w-3.5 h-3.5 text-slate-500" />
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {deviceEvents.length > 0 ? (
                deviceEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs flex items-start justify-between"
                  >
                    <div className="space-y-0.5">
                      <p className="text-slate-200 font-medium">{evt.description}</p>
                      <span className="text-[10px] text-slate-500 font-mono">{evt.timestamp}</span>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-slate-800 text-slate-400">
                      {evt.severity}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 italic p-3 text-center bg-slate-900/30 rounded-xl">
                  No logged events for this device yet.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/80 text-xs text-slate-500 flex items-center justify-between font-mono">
          <span>Updated {new Date(selectedDevice.last_updated).toLocaleTimeString()}</span>
          <span>Supabase Table: devices</span>
        </div>
      </aside>
    </div>
  );
};
