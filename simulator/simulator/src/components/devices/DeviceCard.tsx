import React from 'react';
import type { Device } from '@/types/device';
import { LightCard } from './LightCard';
import { OutletCard } from './OutletCard';
import { IronCard } from './IronCard';
import { CameraCard } from './CameraCard';
import { StandardCard } from './StandardCard';
import { useHardware } from '@/context/HardwareContext';

interface DeviceCardProps {
  device: Device;
}

export const DeviceCard: React.FC<DeviceCardProps> = ({ device }) => {
  const { setSelectedDeviceId, lastUpdatedDeviceId } = useHardware();

  const isUpdated = lastUpdatedDeviceId === device.id;

  const handleOpenDetails = () => {
    setSelectedDeviceId(device.id);
  };

  const renderCardBody = () => {
    switch (device.type) {
      case 'light':
        return <LightCard device={device} onOpenDetails={handleOpenDetails} />;
      case 'outlet':
        return <OutletCard device={device} onOpenDetails={handleOpenDetails} />;
      case 'iron':
        return <IronCard device={device} onOpenDetails={handleOpenDetails} />;
      case 'camera':
        return <CameraCard device={device} onOpenDetails={handleOpenDetails} />;
      default:
        return <StandardCard device={device} onOpenDetails={handleOpenDetails} />;
    }
  };

  return (
    <div className={`relative transition-all duration-300 ${isUpdated ? 'realtime-updated scale-[1.01]' : ''}`}>
      {renderCardBody()}
    </div>
  );
};
