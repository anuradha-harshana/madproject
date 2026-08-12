export type DeviceType = 'light' | 'outlet' | 'iron' | 'camera' | 'lock' | 'thermostat' | 'fan';

export type Floor = 'all' | 'ground' | 'first' | 'second';

export type DeviceStatus = 'online' | 'offline' | 'warning' | 'error';

export interface DeviceMetadata {
  // Iron specific
  runtime_seconds?: number;
  max_safety_seconds?: number; // E.g., 180 seconds (3 mins) or 300
  safety_cutoff_triggered?: boolean;

  // Light specific
  brightness?: number; // 0-100
  color_temp?: number; // Kelvin e.g. 3000-6500

  // Camera specific
  feed_status?: 'live' | 'buffering' | 'offline';
  motion_detected?: boolean;
  last_snapshot?: string;

  // Outlet specific
  voltage?: number;
  current_amps?: number;

  // Thermostat specific
  target_temp?: number;
  current_temp?: number;
  mode?: 'heat' | 'cool' | 'eco' | 'off';

  // Lock specific
  locked?: boolean;
  battery_level?: number;
}

export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  floor: 'ground' | 'first' | 'second';
  room: string;
  is_on: boolean;
  status: DeviceStatus;
  power_watts: number;
  last_updated: string;
  metadata?: DeviceMetadata;
}

export interface HardwareEvent {
  id: string;
  device_id: string;
  device_name: string;
  type: DeviceType;
  description: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'error' | 'safety';
}

export interface HardwareAlert {
  id: string;
  device_id: string;
  device_name: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'error' | 'safety';
  timestamp: string;
  resolved: boolean;
}

export interface FilterState {
  floor: Floor;
  searchQuery: string;
  typeFilter: string;
  statusFilter: string;
}
