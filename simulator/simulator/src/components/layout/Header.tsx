import React, { useState, useEffect } from 'react';
import { 
  RefreshCw, 
  Menu, 
  Sliders, 
  User, 
  Wifi, 
  WifiOff 
} from 'lucide-react';
import { useHardware } from '@/context/HardwareContext';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const { 
    isRealtimeConnected, 
    lastSyncTime, 
    refreshData, 
    demoMode, 
    setDemoMode 
  } = useHardware();

  const [secondsAgo, setSecondsAgo] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Live seconds ago ticker
  useEffect(() => {
    const updateTicker = () => {
      const diff = Math.floor((Date.now() - lastSyncTime.getTime()) / 1000);
      setSecondsAgo(Math.max(0, diff));
    };

    updateTicker();
    const interval = setInterval(updateTicker, 1000);
    return () => clearInterval(interval);
  }, [lastSyncTime]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    refreshData();
    setTimeout(() => setIsRefreshing(false), 600);
  };

  return (
    <header className="sticky top-0 z-20 bg-slate-950/70 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-8 py-4">
      <div className="flex items-center justify-between gap-4">
        {/* Title Section */}
        <div className="flex items-center space-x-3">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden text-slate-400 hover:text-white p-2 rounded-xl bg-slate-900 border border-slate-800"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              Hardware Simulator
            </h1>
            <p className="text-xs text-slate-400 hidden sm:block">
              Real-time physical device simulation & telemetry stream
            </p>
          </div>
        </div>

        {/* Right Action Controls & Status */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          {/* Demo Mode Toggle */}
          <div className="hidden md:flex items-center space-x-2 bg-slate-900/80 border border-slate-800/80 rounded-xl px-3 py-1.5 text-xs">
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-300 font-medium">Demo Mode</span>
            <button
              onClick={() => setDemoMode(!demoMode)}
              className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                demoMode ? 'bg-cyan-500' : 'bg-slate-700'
              }`}
              role="switch"
              aria-checked={demoMode}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  demoMode ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Supabase Connection Indicator */}
          <div className="flex items-center space-x-2 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-1.5 text-xs font-mono">
            <span className="relative flex h-2 w-2">
              {isRealtimeConnected && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              )}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isRealtimeConnected ? 'bg-cyan-400' : 'bg-amber-400'}`}></span>
            </span>
            
            <div className="flex items-center gap-1 text-[11px] font-semibold tracking-wider">
              {isRealtimeConnected ? (
                <span className="text-cyan-300 flex items-center gap-1">
                  <Wifi className="w-3 h-3 text-cyan-400" />
                  REALTIME CONNECTED
                </span>
              ) : (
                <span className="text-amber-300 flex items-center gap-1">
                  <WifiOff className="w-3 h-3 text-amber-400" />
                  SIMULATED MODE
                </span>
              )}
            </div>

            <span className="text-slate-600 hidden xl:inline">|</span>
            <span className="text-slate-400 text-[11px] hidden xl:inline">
              Last sync: {secondsAgo === 0 ? 'just now' : `${secondsAgo}s ago`}
            </span>
          </div>

          {/* Refresh Button */}
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all shadow-sm active:scale-95 disabled:opacity-50"
            title="Refresh hardware status"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-cyan-400' : ''}`} />
          </button>

          {/* User Profile Placeholder */}
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-slate-800 to-slate-700 border border-slate-700/80 flex items-center justify-center text-slate-300 shadow-inner">
            <User className="w-4 h-4" />
          </div>
        </div>
      </div>
    </header>
  );
};
