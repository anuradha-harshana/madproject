import React, { useState } from 'react';
import type { Device, DeviceType } from '@/types/device';
import { useHardware } from '@/context/HardwareContext';
import { SimulatorHeader } from '@/components/SimulatorHeader';
import { DeviceCard } from '@/components/DeviceCard';
import { FloorView } from '@/components/FloorView';
import { StatCard } from '@/components/dashboard/StatCard';
import { SimulationControls } from '@/components/controls/SimulationControls';
import { ToastContainer } from '@/components/common/ToastContainer';
import { DeviceDetailsDrawer } from '@/components/devices/DeviceDetailsDrawer';
import {
  Cpu,
  Power,
  WifiOff,
  ShieldAlert,
  X,
  Plus,
  Camera,
  Video,
  Filter
} from 'lucide-react';

export const Simulator: React.FC = () => {
  const { devices, stats, updateDevice, setSelectedDeviceId } = useHardware();

  const [viewMode, setViewMode] = useState<'grid' | 'floor'>('grid');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [activeCameraDevice, setActiveCameraDevice] = useState<Device | null>(null);
  const [isAddDeviceOpen, setIsAddDeviceOpen] = useState<boolean>(false);

  // New device form state
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<DeviceType>('light');
  const [newFloor, setNewFloor] = useState<'ground' | 'first' | 'second'>('ground');
  const [newRoom, setNewRoom] = useState('Living Room');

  // Filtered devices for Grid mode
  const filteredDevices = devices.filter((d) => {
    if (selectedType !== 'all' && d.type !== selectedType) return false;
    return true;
  });

  const handleAddDeviceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newId = `dev-${newType}-${Date.now().toString().slice(-4)}`;
    const newDev: Device = {
      id: newId,
      name: newName,
      type: newType,
      floor: newFloor,
      room: newRoom,
      is_on: false,
      status: 'online',
      power_watts: 0,
      last_updated: new Date().toISOString(),
      metadata: newType === 'iron' ? { runtime_seconds: 0, max_safety_seconds: 200 } : {},
    };

    updateDevice(newId, newDev);
    setNewName('');
    setIsAddDeviceOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#080a0f] text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 flex flex-col">
      <ToastContainer />

      {/* Main Header */}
      <SimulatorHeader
        viewMode={viewMode}
        setViewMode={setViewMode}
        onOpenAddDevice={() => setIsAddDeviceOpen(true)}
      />

      <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
        {/* Metric Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Devices"
            value={stats.total}
            description="Hardware units registered"
            icon={Cpu}
            colorScheme="cyan"
            trend="SYNCHRONIZED"
          />
          <StatCard
            title="Active Hardware"
            value={stats.active}
            description="Currently powered ON"
            icon={Power}
            colorScheme="emerald"
            trend={`${Math.round((stats.active / Math.max(stats.total, 1)) * 100)}% LOAD`}
          />
          <StatCard
            title="Offline Devices"
            value={stats.offline}
            description="Network link down"
            icon={WifiOff}
            colorScheme="amber"
            trend={stats.offline > 0 ? "ATTENTION" : "ALL ONLINE"}
          />
          <StatCard
            title="Safety Cutoffs"
            value={stats.safetyAlerts}
            description="Auto shutoff events"
            icon={ShieldAlert}
            colorScheme="rose"
            trend={stats.safetyAlerts > 0 ? "PROTECTED" : "SAFE"}
          />
        </div>

        {/* Action Controls Toolbar */}
        <SimulationControls />

        {/* View Content Switcher */}
        {viewMode === 'floor' ? (
          <FloorView
            onOpenDetails={(dev) => setSelectedDeviceId(dev.id)}
            onViewCamera={(dev) => setActiveCameraDevice(dev)}
          />
        ) : (
          <div className="space-y-6">
            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md">
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-semibold text-slate-300">Filter Hardware Type:</span>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none font-mono text-xs">
                {['all', 'light', 'outlet', 'iron', 'camera', 'thermostat', 'lock'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setSelectedType(t)}
                    className={`px-3 py-1.5 rounded-xl capitalize transition-all whitespace-nowrap ${
                      selectedType === t
                        ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                        : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {t === 'all' ? 'All Devices' : t}
                  </button>
                ))}
              </div>
            </div>

            {/* Device Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredDevices.map((device) => (
                <DeviceCard
                  key={device.id}
                  device={device}
                  onOpenDetails={(dev) => setSelectedDeviceId(dev.id)}
                  onViewCamera={(dev) => setActiveCameraDevice(dev)}
                />
              ))}
            </div>

            {filteredDevices.length === 0 && (
              <div className="py-16 text-center bg-slate-950/40 border border-dashed border-slate-800 rounded-3xl">
                <Cpu className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <h3 className="text-slate-300 font-semibold text-sm">No hardware matches selected filter</h3>
                <p className="text-slate-500 text-xs mt-1">Select "All Devices" or reset your search.</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Device Details Drawer */}
      <DeviceDetailsDrawer />

      {/* Camera Live Stream Modal */}
      {activeCameraDevice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-emerald-950 border border-emerald-500/40 text-emerald-400">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">{activeCameraDevice.name}</h3>
                  <p className="text-xs text-slate-400 font-mono">
                    {activeCameraDevice.room} • 1080p HD Live Stream
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveCameraDevice(null)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Placeholder Container */}
            <div className="relative aspect-video bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center group">
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/50 z-10" />
              <div className="absolute top-3 left-3 z-20 flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded">
                  LIVE STREAM
                </span>
              </div>
              <div className="absolute bottom-3 left-3 z-20 font-mono text-[11px] text-slate-300">
                REC • {new Date().toLocaleTimeString()}
              </div>

              {/* Simulated Video Content */}
              <div className="text-center z-10 space-y-2">
                <Video className="w-12 h-12 text-slate-700 mx-auto animate-pulse" />
                <p className="text-xs font-mono text-slate-400">
                  [Simulated 1080p RTSP Stream Feed]
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end">
              <button
                onClick={() => setActiveCameraDevice(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                Close Feed
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add New Hardware Device Modal */}
      {isAddDeviceOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <form
            onSubmit={handleAddDeviceSubmit}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2.5">
                <Plus className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-slate-100">Add Test Hardware Device</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddDeviceOpen(false)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-slate-400 mb-1.5 font-sans font-medium">Device Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Balcony Floodlight"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5 font-sans font-medium">Device Type</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as DeviceType)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 capitalize"
                >
                  <option value="light">Light</option>
                  <option value="outlet">Outlet</option>
                  <option value="iron">Iron</option>
                  <option value="camera">Camera</option>
                  <option value="thermostat">Thermostat</option>
                  <option value="lock">Lock</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1.5 font-sans font-medium">Floor</label>
                  <select
                    value={newFloor}
                    onChange={(e) => setNewFloor(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 capitalize"
                  >
                    <option value="ground">Ground Floor</option>
                    <option value="first">First Floor</option>
                    <option value="second">Second Floor</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1.5 font-sans font-medium">Room</label>
                  <input
                    type="text"
                    required
                    value={newRoom}
                    onChange={(e) => setNewRoom(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsAddDeviceOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors shadow-lg shadow-cyan-500/20"
              >
                Create Device
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Simulator;
