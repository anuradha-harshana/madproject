import React, { useState } from 'react';
import type { Device } from '@/types/device';
import { DeviceStatus } from './DeviceStatus';
import {
  Home,
  Building,
  ArrowUp,
  MapPin,
  Lightbulb,
  Plug,
  Flame,
  Camera,
  Eye,
  SlidersHorizontal,
  Zap,
  Lock,
  Thermometer,
  Fan
} from 'lucide-react';
import { useHardware } from '@/context/HardwareContext';

interface FloorViewProps {
  onOpenDetails?: (device: Device) => void;
  onViewCamera?: (device: Device) => void;
}

type SelectedFloorTab = 'ground' | 'first' | 'second';

interface RoomLayout {
  id: string;
  name: string;
  gridArea: string;
  bgGradient: string;
  borderColor: string;
}

export const FloorView: React.FC<FloorViewProps> = ({ onOpenDetails, onViewCamera }) => {
  const { devices, toggleDevice, lastUpdatedDeviceId } = useHardware();
  const [selectedFloor, setSelectedFloor] = useState<SelectedFloorTab>('ground');

  const floorConfigs: { id: 'ground' | 'first' | 'second'; title: string; subtitle: string; icon: React.ElementType; color: string }[] = [
    {
      id: 'ground',
      title: 'Ground Floor',
      subtitle: 'Living Room, Kitchen, Garage & Entrance',
      icon: Home,
      color: 'from-cyan-500 to-blue-600',
    },
    {
      id: 'first',
      title: 'First Floor',
      subtitle: 'Bedrooms, Hallway & Study',
      icon: Building,
      color: 'from-purple-500 to-indigo-600',
    },
    {
      id: 'second',
      title: 'Second Floor / Attic',
      subtitle: 'Master Suite, Ironing Station & Balcony',
      icon: ArrowUp,
      color: 'from-amber-500 to-rose-600',
    },
  ];

  // Room placement layouts for interactive 2D blueprint GUI
  const roomLayoutsByFloor: Record<SelectedFloorTab, RoomLayout[]> = {
    ground: [
      { id: 'Living Room', name: 'Living Room', gridArea: 'col-span-12 md:col-span-8 row-span-2', bgGradient: 'from-cyan-950/40 via-slate-900/80 to-slate-950', borderColor: 'border-cyan-500/30' },
      { id: 'Kitchen', name: 'Kitchen', gridArea: 'col-span-12 md:col-span-4 row-span-2', bgGradient: 'from-blue-950/40 via-slate-900/80 to-slate-950', borderColor: 'border-blue-500/30' },
      { id: 'Garage', name: 'Garage', gridArea: 'col-span-12 md:col-span-5 row-span-2', bgGradient: 'from-slate-900 via-slate-950 to-slate-950', borderColor: 'border-slate-700/50' },
      { id: 'Front Entrance', name: 'Front Entrance', gridArea: 'col-span-12 md:col-span-3 row-span-2', bgGradient: 'from-emerald-950/30 via-slate-900/80 to-slate-950', borderColor: 'border-emerald-500/30' },
      { id: 'Backyard Patio', name: 'Backyard Patio / Backyard', gridArea: 'col-span-12 md:col-span-4 row-span-2', bgGradient: 'from-teal-950/30 via-slate-900/80 to-slate-950', borderColor: 'border-teal-500/30' },
    ],
    first: [
      { id: 'Master Bedroom', name: 'Master Bedroom', gridArea: 'col-span-12 md:col-span-7 row-span-2', bgGradient: 'from-purple-950/40 via-slate-900/80 to-slate-950', borderColor: 'border-purple-500/30' },
      { id: 'Study', name: 'Study / Office', gridArea: 'col-span-12 md:col-span-5 row-span-2', bgGradient: 'from-indigo-950/40 via-slate-900/80 to-slate-950', borderColor: 'border-indigo-500/30' },
      { id: 'Hallway', name: 'Hallway', gridArea: 'col-span-12 md:col-span-12 row-span-1', bgGradient: 'from-slate-900 via-slate-950 to-slate-950', borderColor: 'border-slate-700/50' },
    ],
    second: [
      { id: 'Master Bedroom', name: 'Master Bedroom / Suite', gridArea: 'col-span-12 md:col-span-6 row-span-2', bgGradient: 'from-amber-950/40 via-slate-900/80 to-slate-950', borderColor: 'border-amber-500/30' },
      { id: 'Balcony', name: 'Balcony Terrace', gridArea: 'col-span-12 md:col-span-6 row-span-2', bgGradient: 'from-rose-950/30 via-slate-900/80 to-slate-950', borderColor: 'border-rose-500/30' },
    ],
  };

  const activeFloorConfig = floorConfigs.find((f) => f.id === selectedFloor) || floorConfigs[0];
  const floorDevices = devices.filter((d) => d.floor === selectedFloor);
  const activeCount = floorDevices.filter((d) => d.is_on && d.status === 'online').length;
  const totalWatts = floorDevices.reduce((sum, d) => sum + (d.is_on ? d.power_watts || 0 : 0), 0);
  const offlineCount = floorDevices.filter((d) => d.status === 'offline').length;
  const FloorIcon = activeFloorConfig.icon;

  const currentRooms = roomLayoutsByFloor[selectedFloor];

  const getDeviceIcon = (dev: Device) => {
    switch (dev.type) {
      case 'light':
        return <Lightbulb className={`w-4 h-4 ${dev.is_on ? 'text-amber-400 fill-amber-400/20' : 'text-slate-500'}`} />;
      case 'outlet':
        return <Plug className={`w-4 h-4 ${dev.is_on ? 'text-cyan-400' : 'text-slate-500'}`} />;
      case 'iron':
        return <Flame className={`w-4 h-4 ${dev.is_on ? 'text-rose-400 animate-pulse' : 'text-slate-500'}`} />;
      case 'camera':
        return <Camera className={`w-4 h-4 ${dev.status === 'online' ? 'text-emerald-400' : 'text-slate-500'}`} />;
      case 'thermostat':
        return <Thermometer className={`w-4 h-4 ${dev.is_on ? 'text-blue-400' : 'text-slate-500'}`} />;
      case 'lock':
        return <Lock className={`w-4 h-4 ${dev.metadata?.locked ? 'text-emerald-400' : 'text-amber-400'}`} />;
      case 'fan':
        return <Fan className={`w-4 h-4 ${dev.is_on ? 'text-indigo-400 animate-spin' : 'text-slate-500'}`} />;
      default:
        return <Zap className="w-4 h-4 text-cyan-400" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Bar: Title & Floor Buttons */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-cyan-400" />
            <span>Interactive Floor Plan GUI</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Visual spatial placement of hardware sensors and smart devices on the architectural blueprint.
          </p>
        </div>

        {/* Floor Selection Buttons */}
        <div className="flex items-center gap-1.5 font-mono">
          {[
            { id: 'ground' as const, label: 'Ground Floor', icon: Home },
            { id: 'first' as const, label: '1st Floor', icon: Building },
            { id: 'second' as const, label: '2nd Floor', icon: ArrowUp },
          ].map((tab) => {
            const TabIcon = tab.icon;
            const isSelected = selectedFloor === tab.id;
            const count = devices.filter((d) => d.floor === tab.id).length;

            return (
              <button
                key={tab.id}
                onClick={() => setSelectedFloor(tab.id)}
                className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 border border-cyan-400/40 scale-[1.02]'
                    : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border border-slate-800'
                }`}
              >
                <TabIcon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                    isSelected ? 'bg-white/20 text-white font-bold' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Floor Container */}
      <section className="bg-slate-950/90 border border-slate-800/90 rounded-3xl p-6 shadow-2xl backdrop-blur-md space-y-6">
        {/* Floor Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
          <div className="flex items-center space-x-4">
            <div className={`p-3 rounded-2xl bg-gradient-to-br ${activeFloorConfig.color} text-white shadow-lg shadow-cyan-500/10`}>
              <FloorIcon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-100 flex items-center gap-3">
                <span>{activeFloorConfig.title}</span>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {floorDevices.length} Devices Registered
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{activeFloorConfig.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-3 font-mono text-xs">
            <div className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
              <span className="text-slate-500 mr-2">Active:</span>
              <span className="font-bold text-emerald-400">{activeCount} / {floorDevices.length}</span>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
              <span className="text-slate-500 mr-2">Total Load:</span>
              <span className="font-bold text-cyan-400">{totalWatts} W</span>
            </div>
            {offlineCount > 0 && (
              <div className="px-3.5 py-2 rounded-xl bg-rose-950/60 border border-rose-800/60 text-rose-300">
                <span>{offlineCount} Offline</span>
              </div>
            )}
          </div>
        </div>

        {/* 2D GRAPHICAL BLUEPRINT MAP EXCLUSIVELY */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-1">
            <div className="flex items-center space-x-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>🟢 Device ON</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                <span>⚪ Device OFF</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span>🔴 Offline / Error</span>
              </span>
            </div>
            <span className="hidden md:inline text-slate-500">
              💡 Click any device node to toggle hardware power
            </span>
          </div>

          {/* Architectural Grid Map Container */}
          <div className="relative min-h-[460px] p-6 rounded-2xl bg-[#06080d] border border-cyan-500/20 shadow-2xl overflow-hidden grid grid-cols-12 gap-4">
            {/* Blueprint Grid Lines Background Effect */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:2rem_2rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20 pointer-events-none" />

            {/* Render Each Room Block */}
            {currentRooms.map((room) => {
              const roomDevices = floorDevices.filter((d) => {
                const rName = d.room.toLowerCase();
                const targetName = room.id.toLowerCase();
                return rName.includes(targetName) || targetName.includes(rName);
              });

              const isAnyDeviceOnInRoom = roomDevices.some((d) => d.is_on && d.status === 'online');
              const roomWatts = roomDevices.reduce((sum, d) => sum + (d.is_on ? d.power_watts || 0 : 0), 0);

              return (
                <div
                  key={room.id}
                  className={`relative rounded-2xl p-4 border transition-all duration-300 flex flex-col justify-between overflow-hidden bg-gradient-to-br ${room.bgGradient} ${room.borderColor} ${room.gridArea} ${
                    isAnyDeviceOnInRoom
                      ? 'shadow-lg shadow-cyan-950/30 border-opacity-80 ring-1 ring-cyan-500/30'
                      : 'border-opacity-40 hover:border-opacity-60'
                  }`}
                >
                  {isAnyDeviceOnInRoom && (
                    <div className="absolute inset-0 bg-cyan-500/5 pointer-events-none animate-pulse" />
                  )}

                  <div className="flex items-center justify-between z-10 mb-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400" />
                      <h4 className="text-sm font-bold text-slate-100 font-sans tracking-wide">
                        {room.name}
                      </h4>
                    </div>
                    <div className="flex items-center space-x-2 text-[10px] font-mono">
                      <span className="px-2 py-0.5 rounded bg-slate-900/80 border border-slate-800 text-slate-300">
                        {roomDevices.length} Pin{roomDevices.length === 1 ? '' : 's'}
                      </span>
                      <span className={`px-2 py-0.5 rounded ${roomWatts > 0 ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/30' : 'bg-slate-900 text-slate-500'}`}>
                        {roomWatts} W
                      </span>
                    </div>
                  </div>

                  <div className="z-10 grid grid-cols-1 sm:grid-cols-2 gap-3 my-auto">
                    {roomDevices.map((dev) => {
                      const isOffline = dev.status === 'offline';
                      const isPulsing = lastUpdatedDeviceId === dev.id;

                      return (
                        <div
                          key={dev.id}
                          onClick={() => !isOffline && toggleDevice(dev.id)}
                          className={`group/pin relative p-3 rounded-xl border transition-all duration-200 cursor-pointer flex items-center justify-between gap-2.5 backdrop-blur-md ${
                            isPulsing
                              ? 'border-cyan-400 ring-2 ring-cyan-500/50 bg-cyan-950/80'
                              : isOffline
                              ? 'border-rose-900/60 bg-rose-950/20 opacity-70'
                              : dev.is_on
                              ? 'border-emerald-500/50 bg-emerald-950/40 hover:bg-emerald-900/50 shadow-md shadow-emerald-950/20'
                              : 'border-slate-800 bg-slate-900/70 hover:bg-slate-800/80'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5 min-w-0">
                            <div className={`p-2 rounded-lg border flex-shrink-0 ${
                              dev.is_on && !isOffline
                                ? 'bg-emerald-900/50 border-emerald-500/40 text-emerald-300'
                                : 'bg-slate-800 border-slate-700 text-slate-400'
                            }`}>
                              {getDeviceIcon(dev)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-100 truncate group-hover/pin:text-cyan-300 transition-colors">
                                {dev.name}
                              </p>
                              <p className="text-[10px] font-mono text-slate-400 truncate">
                                {dev.is_on ? `${dev.power_watts || 15}W` : '0W'}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-1 flex-shrink-0">
                            <DeviceStatus status={dev.status} isOn={dev.is_on} size="sm" />

                            {dev.type === 'camera' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onViewCamera && onViewCamera(dev);
                                }}
                                className="p-1 rounded bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/30"
                                title="View Stream"
                              >
                                <Eye className="w-3 h-3" />
                              </button>
                            )}

                            {onOpenDetails && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenDetails(dev);
                                }}
                                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-cyan-300"
                                title="Configure"
                              >
                                <SlidersHorizontal className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {roomDevices.length === 0 && (
                      <div className="col-span-full py-4 text-center border border-dashed border-slate-800/80 rounded-xl text-[11px] font-mono text-slate-500">
                        No hardware pins assigned to this zone
                      </div>
                    )}
                  </div>

                  <div className="z-10 mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span>ZONE: {room.id.toUpperCase()}</span>
                    <span className="text-slate-400 font-bold">{roomDevices.filter((d) => d.is_on).length} ACTIVE</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default FloorView;
