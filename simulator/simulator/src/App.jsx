import React from 'react';
import { HardwareProvider } from '@/context/HardwareContext';
import { Simulator } from '@/pages/Simulator';

export const App = () => {
  return (
    <HardwareProvider>
      <Simulator />
    </HardwareProvider>
  );
};

export default App;
