import React from 'react';
import type { Floor } from '@/types/device';
import { Layers, Building, Home, ArrowUp } from 'lucide-react';
import { useHardware } from '@/context/HardwareContext';

export const FloorSelector: React.FC = () => {
  const { selectedFloor, setSelectedFloor, devices } = useHardware();

  const floors: { id: Floor; label: string; icon: React.ElementType }[] = [
    { id: 'all', label: 'All Floors', icon: Layers },
    { id: 'ground', label: 'Ground Floor', icon: Home },
    { id: 'first', label: 'First Floor', icon: Building },
    { id: 'second', label: 'Second Floor', icon: ArrowUp },
  ];

  const getFloorCount = (floorId: Floor) => {
    if (floorId === 'all') return devices.length;
    return devices.filter((d) => d.floor === floorId).length;
  };

  return (
    <div className="flex items-center gap-2 p-1.5 bg-slate-950/70 border border-slate-800/80 rounded-2xl overflow-x-auto scrollbar-none backdrop-blur-md">
      {floors.map((floor) => {
        const Icon = floor.icon;
        const isSelected = selectedFloor === floor.id;
        const count = getFloorCount(floor.id);

        return (
          <button
            key={floor.id}
            onClick={() => setSelectedFloor(floor.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
              isSelected
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 border border-cyan-400/30 scale-[1.02]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-slate-500'}`} />
            <span>{floor.label}</span>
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
  );
};
