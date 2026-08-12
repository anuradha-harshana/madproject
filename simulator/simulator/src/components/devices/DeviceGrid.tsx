import React, { useState } from 'react';
import { DeviceCard } from './DeviceCard';
import { useHardware } from '@/context/HardwareContext';
import { Search, Cpu, SlidersHorizontal } from 'lucide-react';

export const DeviceGrid: React.FC = () => {
  const { devices, selectedFloor } = useHardware();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  // Filter devices by floor, search query, and type
  const filteredDevices = devices.filter((device) => {
    if (selectedFloor !== 'all' && device.floor !== selectedFloor) return false;

    if (
      searchQuery &&
      !device.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !device.room.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !device.type.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }

    if (typeFilter !== 'all' && device.type !== typeFilter) return false;

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Search & Filter Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by device name, room, or floor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950/70 border border-slate-800/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 transition-colors"
          />
        </div>

        {/* Type Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 font-mono text-xs">
          <span className="text-slate-500 text-[11px] font-sans flex items-center gap-1 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Type:
          </span>
          {['all', 'light', 'outlet', 'iron', 'camera', 'lock', 'thermostat'].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-xl capitalize font-semibold transition-all ${
                typeFilter === t
                  ? 'bg-slate-800 text-cyan-300 border border-cyan-500/30'
                  : 'bg-slate-950/40 text-slate-400 hover:text-slate-200 border border-slate-800/60'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Container */}
      {filteredDevices.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-5">
          {filteredDevices.map((device) => (
            <DeviceCard key={device.id} device={device} />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="rounded-2xl glass-panel border border-slate-800 p-12 text-center space-y-4 max-w-lg mx-auto my-8">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500 shadow-inner">
            <Cpu className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-white font-bold text-base">No hardware devices found</h3>
            <p className="text-slate-400 text-xs mt-1">
              No physical devices matched your selected floor or search criteria.
            </p>
          </div>
          <button
            onClick={() => {
              setSearchQuery('');
              setTypeFilter('all');
            }}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold rounded-xl border border-slate-700 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};
