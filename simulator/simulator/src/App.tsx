import React, { useState } from 'react';
import { HardwareProvider, useHardware } from '@/context/HardwareContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { StatCard } from '@/components/dashboard/StatCard';
import { FloorSelector } from '@/components/dashboard/FloorSelector';
import { DeviceGrid } from '@/components/devices/DeviceGrid';
import { DeviceDetailsDrawer } from '@/components/devices/DeviceDetailsDrawer';
import { ActivityFeed } from '@/components/activity/ActivityFeed';
import { AlertPanel } from '@/components/alerts/AlertPanel';
import { SimulationControls } from '@/components/controls/SimulationControls';
import { ToastContainer } from '@/components/common/ToastContainer';
import { 
  Cpu, 
  Power, 
  WifiOff, 
  ShieldAlert, 
  Layers, 
  Activity, 
  Info
} from 'lucide-react';

const DashboardContent: React.FC = () => {
  const { stats, isRealtimeConnected } = useHardware();
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  return (
    <div className="flex h-screen bg-[#080a0f] text-slate-100 overflow-hidden font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
      />

      {/* Main Body Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto scrollbar-thin">
        {/* Top Header */}
        <Header onOpenMobileMenu={() => setMobileSidebarOpen(true)} />

        {/* Realtime Disconnect Notification Banner if disconnected from Supabase */}
        {!isRealtimeConnected && (
          <div className="bg-gradient-to-r from-amber-950/80 via-slate-900 to-amber-950/80 border-b border-amber-500/30 px-6 py-2.5 text-xs text-amber-200 flex items-center justify-between font-mono animate-fade-in">
            <div className="flex items-center space-x-2">
              <Info className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>
                <strong>SUPABASE OFFLINE FALLBACK:</strong> Running on internal Interactive Demo Simulator Engine. All realtime actions, countdowns, and pulses are fully active.
              </span>
            </div>
            <span className="text-[10px] bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/40 text-amber-300 hidden md:inline">
              PROD SIMULATOR
            </span>
          </div>
        )}

        {/* Tab Content Container */}
        <main className="flex-1 p-4 lg:p-8 space-y-8 max-w-7xl w-full mx-auto">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-fade-in">
              {/* Statistic Cards Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  title="Total Devices"
                  value={stats.total}
                  description="All registered hardware"
                  icon={Cpu}
                  colorScheme="cyan"
                  trend="100% ONLINE BUS"
                />
                <StatCard
                  title="Active Devices"
                  value={stats.active}
                  description="Currently switched on"
                  icon={Power}
                  colorScheme="emerald"
                  trend={`${Math.round((stats.active / stats.total) * 100)}% LOAD`}
                />
                <StatCard
                  title="Offline Devices"
                  value={stats.offline}
                  description="Needs attention"
                  icon={WifiOff}
                  colorScheme="amber"
                  trend={stats.offline > 0 ? "1 PENDING" : "OPTIMAL"}
                />
                <StatCard
                  title="Safety Alerts"
                  value={stats.safetyAlerts}
                  description="Requires review"
                  icon={ShieldAlert}
                  colorScheme="rose"
                  trend={stats.safetyAlerts > 0 ? "ATTN REQ" : "SAFE"}
                />
              </div>

              {/* Simulation Controls Trigger Bar */}
              <SimulationControls />

              {/* Floor Filter & Hardware Cards Grid */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/60 pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                      Hardware Devices
                    </h2>
                    <p className="text-xs text-slate-400">
                      Select floor or filter by device type to monitor hardware sensors
                    </p>
                  </div>

                  <FloorSelector />
                </div>

                <DeviceGrid />
              </div>

              {/* Activity & Alert Panels Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
                <ActivityFeed />
                <AlertPanel />
              </div>
            </div>
          )}

          {/* DEVICES TAB */}
          {activeTab === 'devices' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between border-b border-slate-800/60 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">All Hardware Devices</h2>
                  <p className="text-xs text-slate-400">Physical layer devices & sensor nodes</p>
                </div>
                <FloorSelector />
              </div>
              <SimulationControls />
              <DeviceGrid />
            </div>
          )}

          {/* FLOORS TAB */}
          {activeTab === 'floors' && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-800/60 pb-4">
                <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                  <Layers className="w-5 h-5 text-cyan-400" /> Floor Plan Mapping
                </h2>
                <p className="text-xs text-slate-400">Interactive structural floor views</p>
              </div>
              <FloorSelector />
              <DeviceGrid />
            </div>
          )}

          {/* EVENTS TAB */}
          {activeTab === 'events' && (
            <div className="space-y-6 animate-fade-in max-w-4xl">
              <div className="border-b border-slate-800/60 pb-4">
                <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                  <Activity className="w-5 h-5 text-cyan-400" /> Full Telemetry Stream
                </h2>
                <p className="text-xs text-slate-400">Historical physical hardware bus events</p>
              </div>
              <ActivityFeed />
            </div>
          )}

          {/* ALERTS TAB */}
          {activeTab === 'alerts' && (
            <div className="space-y-6 animate-fade-in max-w-4xl">
              <div className="border-b border-slate-800/60 pb-4">
                <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-amber-400" /> Hardware Safety Alerts
                </h2>
                <p className="text-xs text-slate-400 font-mono">Real-time safety cutoff notifications</p>
              </div>
              <AlertPanel />
            </div>
          )}
        </main>
      </div>

      {/* Slide-out Device Details Drawer */}
      <DeviceDetailsDrawer />

      {/* Popup Toasts */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <HardwareProvider>
      <DashboardContent />
    </HardwareProvider>
  );
}
