import React, { createContext, useContext, useEffect, useState } from 'react';

interface NeuralContextType {
  neuronsPaused: boolean;
  toggleNeuronsPaused: () => void;
  selectedNeuronId: string | null;
  setSelectedNeuronId: (id: string | null) => void;
  pulseCount: number;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  setDarkMode: (dark: boolean) => void;
}

const NeuralContext = createContext<NeuralContextType>({
  neuronsPaused: false,
  toggleNeuronsPaused: () => {},
  selectedNeuronId: null,
  setSelectedNeuronId: () => {},
  pulseCount: 144,
  isDarkMode: true,
  toggleDarkMode: () => {},
  setDarkMode: () => {},
});

export function NeuralProvider({ children }: { children: React.ReactNode }) {
  const [neuronsPaused, setNeuronsPaused] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('gemrus_neurons_paused') === 'true';
  });

  const [selectedNeuronId, setSelectedNeuronId] = useState<string | null>(null);
  const [pulseCount, setPulseCount] = useState<number>(144);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem('gemrus_neural_dark');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('neurons-paused', neuronsPaused);
      window.localStorage.setItem('gemrus_neurons_paused', String(neuronsPaused));
    }
  }, [neuronsPaused]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', isDarkMode);
      window.localStorage.setItem('gemrus_neural_dark', String(isDarkMode));
    }
  }, [isDarkMode]);

  useEffect(() => {
    if (neuronsPaused) return;
    const timer = setInterval(() => {
      setPulseCount((p) => p + 1);
    }, 3000);
    return () => clearInterval(timer);
  }, [neuronsPaused]);

  const toggleNeuronsPaused = () => {
    setNeuronsPaused((prev) => !prev);
  };

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  const setDarkMode = (dark: boolean) => {
    setIsDarkMode(dark);
  };

  return (
    <NeuralContext.Provider
      value={{
        neuronsPaused,
        toggleNeuronsPaused,
        selectedNeuronId,
        setSelectedNeuronId,
        pulseCount,
        isDarkMode,
        toggleDarkMode,
        setDarkMode,
      }}
    >
      {children}
    </NeuralContext.Provider>
  );
}

export function useNeural() {
  return useContext(NeuralContext);
}
