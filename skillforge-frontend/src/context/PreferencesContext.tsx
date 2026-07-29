'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type ThemeOption = 'dark' | 'light' | 'system';
export type PositionOption = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
export type SizeOption = 'small' | 'medium' | 'large';

interface PreferencesContextType {
  theme: ThemeOption;
  position: PositionOption;
  size: SizeOption;
  devToolsHidden: boolean;
  isModalOpen: boolean;
  setTheme: (theme: ThemeOption) => void;
  setPosition: (pos: PositionOption) => void;
  setSize: (size: SizeOption) => void;
  setDevToolsHidden: (hidden: boolean) => void;
  openPreferencesModal: () => void;
  closePreferencesModal: () => void;
}

const PreferencesContext = createContext<PreferencesContextType | undefined>(undefined);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeOption>('dark');
  const [position, setPositionState] = useState<PositionOption>('bottom-right');
  const [size, setSizeState] = useState<SizeOption>('medium');
  const [devToolsHidden, setDevToolsHiddenState] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Apply theme to DOM document root
  const applyThemeToDOM = (selectedTheme: ThemeOption) => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;

    let effectiveTheme = selectedTheme;
    if (selectedTheme === 'system') {
      const systemIsDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      effectiveTheme = systemIsDark ? 'dark' : 'light';
    }

    root.setAttribute('data-theme', effectiveTheme);
    root.setAttribute('data-theme-setting', selectedTheme);
  };

  // Apply all preferences to DOM
  const applyPreferencesToDOM = (t: ThemeOption, p: PositionOption, s: SizeOption) => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;
    applyThemeToDOM(t);
    root.setAttribute('data-position', p);
    root.setAttribute('data-size', s);
  };

  // Initial load
  useEffect(() => {
    try {
      const saved = localStorage.getItem('skillverse_preferences');
      let loadedTheme: ThemeOption = 'dark';
      let loadedPos: PositionOption = 'bottom-right';
      let loadedSize: SizeOption = 'medium';
      let loadedHidden = false;

      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.theme) loadedTheme = parsed.theme;
        if (parsed.position) loadedPos = parsed.position;
        if (parsed.size) loadedSize = parsed.size;
        if (typeof parsed.devToolsHidden === 'boolean') loadedHidden = parsed.devToolsHidden;
      }

      setThemeState(loadedTheme);
      setPositionState(loadedPos);
      setSizeState(loadedSize);
      setDevToolsHiddenState(loadedHidden);

      applyPreferencesToDOM(loadedTheme, loadedPos, loadedSize);
    } catch (e) {
      console.warn("Failed to load preferences", e);
    }
  }, []);

  // System theme listener
  useEffect(() => {
    if (theme !== 'system') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      applyThemeToDOM('system');
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  // Save to localStorage & update DOM
  const savePreferences = (updated: Partial<{ theme: ThemeOption; position: PositionOption; size: SizeOption; devToolsHidden: boolean }>) => {
    try {
      const current = { theme, position, size, devToolsHidden, ...updated };
      localStorage.setItem('skillverse_preferences', JSON.stringify(current));
      applyPreferencesToDOM(current.theme, current.position, current.size);
    } catch (e) {
      console.warn("Failed to save preferences", e);
    }
  };

  const setTheme = (newTheme: ThemeOption) => {
    setThemeState(newTheme);
    savePreferences({ theme: newTheme });
  };

  const setPosition = (newPos: PositionOption) => {
    setPositionState(newPos);
    savePreferences({ position: newPos });
  };

  const setSize = (newSize: SizeOption) => {
    setSizeState(newSize);
    savePreferences({ size: newSize });
  };

  const setDevToolsHidden = (hidden: boolean) => {
    setDevToolsHiddenState(hidden);
    savePreferences({ devToolsHidden: hidden });
  };

  const openPreferencesModal = () => setIsModalOpen(true);
  const closePreferencesModal = () => setIsModalOpen(false);

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        position,
        size,
        devToolsHidden,
        isModalOpen,
        setTheme,
        setPosition,
        setSize,
        setDevToolsHidden,
        openPreferencesModal,
        closePreferencesModal
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return context;
}
