import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { Device, HardwareEvent, HardwareAlert, Floor } from '@/types/device';
import { INITIAL_DEVICES, INITIAL_EVENTS, INITIAL_ALERTS } from '@/services/deviceService';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

interface ToastItem {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'safety';
  timestamp: string;
}

interface HardwareContextType {
  devices: Device[];
  events: HardwareEvent[];
  alerts: HardwareAlert[];
  lastUpdatedDeviceId: string | null;
  lastSyncTime: Date;
  isConnected: boolean;
  isRealtimeConnected: boolean;
  demoMode: boolean;
  setDemoMode: (val: boolean) => void;
  selectedFloor: Floor;
  setSelectedFloor: (floor: Floor) => void;
  selectedDeviceId: string | null;
  setSelectedDeviceId: (id: string | null) => void;
  selectedDevice: Device | null;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  showToast: (message: string, type?: ToastItem['type']) => void;
  toggleDevice: (id: string) => Promise<void>;
  updateDevice: (id: string, updates: Partial<Device>) => Promise<void>;
  refreshData: () => void;
  simulationActions: {
    turnAllLights: (isOn: boolean) => void;
    turnRandomDevice: () => void;
    simulateDeviceOffline: (id?: string) => void;
    restoreDeviceConnection: (id?: string) => void;
    triggerSafetyEvent: () => void;
    resetIronCutoff: () => void;
  };
  stats: {
    total: number;
    active: number;
    offline: number;
    safetyAlerts: number;
  };
}

const HardwareContext = createContext<HardwareContextType | null>(null);

export const HardwareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [devices, setDevices] = useState<Device[]>(INITIAL_DEVICES);
  const [events, setEvents] = useState<HardwareEvent[]>(INITIAL_EVENTS);
  const [alerts, setAlerts] = useState<HardwareAlert[]>(INITIAL_ALERTS);
  const [lastUpdatedDeviceId, setLastUpdatedDeviceId] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<Date>(new Date());
  const [isRealtimeConnected, setIsRealtimeConnected] = useState<boolean>(isSupabaseConfigured);
  const [isConnected] = useState<boolean>(true);
  const [demoMode, setDemoMode] = useState<boolean>(true);
  const [selectedFloor, setSelectedFloor] = useState<Floor>('all');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newToast: ToastItem = {
      id,
      message,
      type,
      timestamp: new Date().toLocaleTimeString(),
    };
    setToasts((prev) => [newToast, ...prev.slice(0, 4)]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const triggerCardPulse = useCallback((deviceId: string) => {
    setLastUpdatedDeviceId(deviceId);
    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = setTimeout(() => {
      setLastUpdatedDeviceId(null);
    }, 1400);
  }, []);

  const addEvent = useCallback((deviceId: string, deviceName: string, type: Device['type'], description: string, severity: HardwareEvent['severity'] = 'info') => {
    const newEvt: HardwareEvent = {
      id: `evt-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      device_id: deviceId,
      device_name: deviceName,
      type,
      description,
      timestamp: new Date().toLocaleTimeString(),
      severity,
    };
    setEvents((prev) => [newEvt, ...prev.slice(0, 30)]);
  }, []);

  const addAlert = useCallback((deviceId: string, deviceName: string, title: string, message: string, severity: HardwareAlert['severity'] = 'warning') => {
    const newAlt: HardwareAlert = {
      id: `alt-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      device_id: deviceId,
      device_name: deviceName,
      title,
      message,
      severity,
      timestamp: 'Just now',
      resolved: false,
    };
    setAlerts((prev) => [newAlt, ...prev]);
  }, []);

  // Sync device state locally and with Supabase if connected
  const updateDevice = useCallback(async (id: string, updates: Partial<Device>) => {
    const nowIso = new Date().toISOString();
    
    setDevices((prev) => {
      const target = prev.find((d) => d.id === id);
      if (!target) return prev;

      const updatedMetadata = updates.metadata ? { ...target.metadata, ...updates.metadata } : target.metadata;
      
      const newDeviceState: Device = {
        ...target,
        ...updates,
        metadata: updatedMetadata,
        last_updated: nowIso,
      };

      // Toast notification for user action / state change
      if (updates.is_on !== undefined && updates.is_on !== target.is_on) {
        const stateText = updates.is_on ? 'turned ON' : 'turned OFF';
        showToast(`${target.name} ${stateText}`, updates.is_on ? 'success' : 'info');
        addEvent(id, target.name, target.type, `Changed state → ${updates.is_on ? 'ON' : 'OFF'}`, 'info');
      }

      return prev.map((d) => (d.id === id ? newDeviceState : d));
    });

    triggerCardPulse(id);
    setLastSyncTime(new Date());

    // Push update to Supabase if configured
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('devices').upsert([{ id, ...updates, last_updated: nowIso }]);
      } catch (err) {
        console.warn('Supabase sync error:', err);
      }
    }
  }, [addEvent, showToast, triggerCardPulse]);

  const toggleDevice = useCallback(async (id: string) => {
    const target = devices.find((d) => d.id === id);
    if (!target) return;

    if (target.status === 'offline') {
      showToast(`Cannot toggle ${target.name} - Device is OFFLINE`, 'error');
      return;
    }

    const nextIsOn = !target.is_on;
    let nextWatts = 0;

    if (nextIsOn) {
      if (target.type === 'iron') nextWatts = 1800;
      else if (target.type === 'light') nextWatts = 14;
      else if (target.type === 'outlet') nextWatts = 42;
      else if (target.type === 'camera') nextWatts = 8;
      else if (target.type === 'thermostat') nextWatts = 180;
      else if (target.type === 'fan') nextWatts = 28;
      else nextWatts = 15;
    }

    // Reset safety cutoff flag if manually turning on/off
    const metaUpdates = target.type === 'iron' ? { safety_cutoff_triggered: false, runtime_seconds: nextIsOn ? 0 : target.metadata?.runtime_seconds } : {};

    await updateDevice(id, {
      is_on: nextIsOn,
      power_watts: nextWatts,
      metadata: metaUpdates,
    });
  }, [devices, updateDevice, showToast]);

  // Realtime Supabase Channel Listener
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    const channel = supabase
      .channel('public:devices')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'devices' }, (payload) => {
        setIsRealtimeConnected(true);
        const newRow = payload.new as Device;
        if (!newRow || !newRow.id) return;

        setDevices((prev) => {
          const exists = prev.some((d) => d.id === newRow.id);
          if (exists) {
            return prev.map((d) => (d.id === newRow.id ? { ...d, ...newRow } : d));
          }
          return [...prev, newRow];
        });

        triggerCardPulse(newRow.id);
        setLastSyncTime(new Date());
        showToast(`Realtime update received for ${newRow.name || 'Device'}`, 'info');
        addEvent(newRow.id, newRow.name || 'Device', newRow.type || 'outlet', `Remote payload update received`, 'info');
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsRealtimeConnected(true);
        } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
          setIsRealtimeConnected(false);
        }
      });

    return () => {
      if (supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, [addEvent, showToast, triggerCardPulse]);

  // Iron Safety Cutoff Automatic Countdown Timer Loop
  useEffect(() => {
    const timer = setInterval(() => {
      setDevices((prev) => {
        let updated = false;

        const nextList = prev.map((dev) => {
          if (dev.type === 'iron' && dev.is_on && dev.status === 'online') {
            updated = true;
            const currentRuntime = (dev.metadata?.runtime_seconds || 0) + 1;
            const maxSafety = dev.metadata?.max_safety_seconds || 200;

            // Safety Cutoff Trigger condition
            if (currentRuntime >= maxSafety) {
              showToast(`⚠️ Safety Cutoff Triggered! ${dev.name} automatically switched OFF!`, 'safety');
              addEvent(dev.id, dev.name, 'iron', 'Automatically switched OFF due to safety timeout', 'safety');
              addAlert(dev.id, dev.name, 'Safety Cutoff Triggered', `${dev.name} automatically switched OFF after reaching max runtime limit (${maxSafety}s).`, 'safety');
              triggerCardPulse(dev.id);

              return {
                ...dev,
                is_on: false,
                power_watts: 0,
                last_updated: new Date().toISOString(),
                metadata: {
                  ...dev.metadata,
                  runtime_seconds: 0,
                  safety_cutoff_triggered: true,
                },
              };
            }

            return {
              ...dev,
              metadata: {
                ...dev.metadata,
                runtime_seconds: currentRuntime,
              },
            };
          }
          return dev;
        });

        return updated ? nextList : prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [addAlert, addEvent, showToast, triggerCardPulse]);

  // Simulation Controls Actions
  const turnAllLights = useCallback((isOn: boolean) => {
    setDevices((prev) =>
      prev.map((d) => {
        if (d.type === 'light' && d.status !== 'offline') {
          return {
            ...d,
            is_on: isOn,
            power_watts: isOn ? 14 : 0,
            last_updated: new Date().toISOString(),
          };
        }
        return d;
      })
    );
    setLastSyncTime(new Date());
    showToast(isOn ? 'Turned ALL lights ON' : 'Turned ALL lights OFF', isOn ? 'success' : 'info');
    addEvent('sys', 'System Controller', 'light', `Mass action: Turned all lights ${isOn ? 'ON' : 'OFF'}`, 'info');
  }, [addEvent, showToast]);

  const turnRandomDevice = useCallback(() => {
    setDevices((prev) => {
      const onlineDevices = prev.filter((d) => d.status === 'online');
      if (onlineDevices.length === 0) return prev;
      const target = onlineDevices[Math.floor(Math.random() * onlineDevices.length)];
      const nextState = !target.is_on;

      triggerCardPulse(target.id);
      showToast(`Simulated update: ${target.name} turned ${nextState ? 'ON' : 'OFF'}`, 'info');
      addEvent(target.id, target.name, target.type, `Random simulation toggle → ${nextState ? 'ON' : 'OFF'}`, 'info');

      return prev.map((d) =>
        d.id === target.id
          ? {
              ...d,
              is_on: nextState,
              power_watts: nextState ? (d.power_watts || 25) : 0,
              last_updated: new Date().toISOString(),
            }
          : d
      );
    });
    setLastSyncTime(new Date());
  }, [addEvent, showToast, triggerCardPulse]);

  const simulateDeviceOffline = useCallback((id?: string) => {
    setDevices((prev) => {
      const targetId = id || prev.find((d) => d.status === 'online')?.id;
      if (!targetId) return prev;
      const target = prev.find((d) => d.id === targetId);
      if (!target) return prev;

      triggerCardPulse(target.id);
      showToast(`Network Drop Simulated: ${target.name} went OFFLINE`, 'warning');
      addEvent(target.id, target.name, target.type, `Connection lost → OFFLINE`, 'warning');
      addAlert(target.id, target.name, 'Device Offline', `${target.name} failed hardware heartbeat check.`, 'warning');

      return prev.map((d) =>
        d.id === targetId
          ? {
              ...d,
              status: 'offline',
              is_on: false,
              power_watts: 0,
              last_updated: new Date().toISOString(),
            }
          : d
      );
    });
    setLastSyncTime(new Date());
  }, [addAlert, addEvent, showToast, triggerCardPulse]);

  const restoreDeviceConnection = useCallback((id?: string) => {
    setDevices((prev) => {
      const targetId = id || prev.find((d) => d.status === 'offline')?.id;
      if (!targetId) return prev;
      const target = prev.find((d) => d.id === targetId);
      if (!target) return prev;

      triggerCardPulse(target.id);
      showToast(`Connection Restored: ${target.name} is back ONLINE`, 'success');
      addEvent(target.id, target.name, target.type, `Connection restored → ONLINE`, 'info');

      return prev.map((d) =>
        d.id === targetId
          ? {
              ...d,
              status: 'online',
              last_updated: new Date().toISOString(),
            }
          : d
      );
    });
    setLastSyncTime(new Date());
  }, [addEvent, showToast, triggerCardPulse]);

  const triggerSafetyEvent = useCallback(() => {
    const iron = devices.find((d) => d.type === 'iron');
    if (!iron) return;

    updateDevice(iron.id, {
      is_on: false,
      power_watts: 0,
      metadata: {
        ...iron.metadata,
        runtime_seconds: 0,
        safety_cutoff_triggered: true,
      },
    });

    showToast('⚠️ Manual Safety Test: Bedroom Iron Cutoff Activated!', 'safety');
    addAlert(iron.id, iron.name, 'Safety Cutoff Test Triggered', 'Manual test signal forced immediate thermal shutdown of Bedroom Iron.', 'safety');
    addEvent(iron.id, iron.name, 'iron', 'Manual safety cutoff forced', 'safety');
  }, [addAlert, addEvent, devices, showToast, updateDevice]);

  const resetIronCutoff = useCallback(() => {
    const iron = devices.find((d) => d.type === 'iron');
    if (!iron) return;

    updateDevice(iron.id, {
      metadata: {
        ...iron.metadata,
        safety_cutoff_triggered: false,
        runtime_seconds: 0,
      },
    });
    showToast('Bedroom Iron safety lock reset. Device ready.', 'info');
  }, [devices, showToast, updateDevice]);

  const refreshData = useCallback(() => {
    setLastSyncTime(new Date());
    showToast('Refreshed physical device states', 'info');
  }, [showToast]);

  const selectedDevice = devices.find((d) => d.id === selectedDeviceId) || null;

  // Stats calculation
  const stats = {
    total: devices.length,
    active: devices.filter((d) => d.is_on && d.status === 'online').length,
    offline: devices.filter((d) => d.status === 'offline').length,
    safetyAlerts: alerts.filter((a) => a.severity === 'safety' || a.severity === 'error').length,
  };

  return (
    <HardwareContext.Provider
      value={{
        devices,
        events,
        alerts,
        lastUpdatedDeviceId,
        lastSyncTime,
        isConnected,
        isRealtimeConnected,
        demoMode,
        setDemoMode,
        selectedFloor,
        setSelectedFloor,
        selectedDeviceId,
        setSelectedDeviceId,
        selectedDevice,
        toasts,
        dismissToast,
        showToast,
        toggleDevice,
        updateDevice,
        refreshData,
        simulationActions: {
          turnAllLights,
          turnRandomDevice,
          simulateDeviceOffline,
          restoreDeviceConnection,
          triggerSafetyEvent,
          resetIronCutoff,
        },
        stats,
      }}
    >
      {children}
    </HardwareContext.Provider>
  );
};

export const useHardware = () => {
  const context = useContext(HardwareContext);
  if (!context) throw new Error('useHardware must be used within a HardwareProvider');
  return context;
};
