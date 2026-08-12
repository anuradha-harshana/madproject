import React from 'react';
import { 
  LayoutDashboard, 
  Cpu, 
  Layers, 
  Activity, 
  ShieldAlert, 
  Radio, 
  X,
  Sparkles
} from 'lucide-react';
import { useHardware } from '@/context/HardwareContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  mobileOpen,
  setMobileOpen,
}) => {
  const { stats, isConnected } = useHardware();

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'devices', label: 'Devices', icon: Cpu, badge: stats.total },
    { id: 'floors', label: 'Floors', icon: Layers },
    { id: 'events', label: 'Events', icon: Activity },
    { id: 'alerts', label: 'Alerts', icon: ShieldAlert, badge: stats.safetyAlerts > 0 ? stats.safetyAlerts : undefined, badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  ];

  const content = (
    <div className="flex flex-col h-full bg-slate-950/80 backdrop-blur-xl border-r border-slate-800/60 w-64 text-slate-300 select-none">
      {/* Logo Header */}
      <div className="p-6 border-b border-slate-800/60 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Radio className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-1.5">
              HomeSync
              <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                IoT
              </span>
            </h1>
            <p className="text-xs text-slate-400 font-medium">Hardware Simulator</p>
          </div>
        </div>
        
        {/* Mobile close button */}
        <button 
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800/60 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          Control Center
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-300 border border-cyan-500/30 shadow-md shadow-cyan-500/5'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-4 h-4 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                <span>{item.label}</span>
              </div>

              {item.badge !== undefined && (
                <span className={`text-xs px-2 py-0.5 rounded-full font-mono font-medium border ${
                  item.badgeColor || 'bg-slate-800 text-slate-400 border-slate-700'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Hardware Project Info Banner */}
      <div className="px-4 py-3 mx-3 mb-4 rounded-xl bg-slate-900/50 border border-slate-800/80 text-xs">
        <div className="flex items-center gap-1.5 text-cyan-400 font-semibold mb-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Physical Layer Active</span>
        </div>
        <p className="text-slate-400 text-[11px] leading-relaxed">
          Bi-directional Realtime relay synced with Supabase datastore.
        </p>
      </div>

      {/* Bottom Simulator Status */}
      <div className="p-4 border-t border-slate-800/60 bg-slate-950/60">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400 font-medium">Simulator Status</span>
          <div className="flex items-center space-x-2">
            <span className="relative flex h-2.5 w-2.5">
              {isConnected && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isConnected ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
            </span>
            <span className={`font-semibold font-mono text-[11px] ${isConnected ? 'text-emerald-400' : 'text-red-400'}`}>
              ● {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block h-screen sticky top-0 z-30">
        {content}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div 
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-full">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
