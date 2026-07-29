'use client';

import React from 'react';
import { usePreferences } from '@/context/PreferencesContext';
import { Settings, Sparkles, Terminal } from 'lucide-react';

export default function DevToolsWidget() {
  const { position, size, devToolsHidden, openPreferencesModal } = usePreferences();

  if (devToolsHidden) return null;

  // Position classes mapping
  const positionClasses = {
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'top-right': 'top-20 right-6',
    'top-left': 'top-20 left-6',
  }[position] || 'bottom-6 right-6';

  // Size classes mapping
  const sizeClasses = {
    'small': 'scale-90',
    'medium': 'scale-100',
    'large': 'scale-110',
  }[size] || 'scale-100';

  return (
    <div className={`fixed ${positionClasses} z-40 transition-all duration-300 origin-bottom-right ${sizeClasses}`}>
      <button
        onClick={openPreferencesModal}
        className="group flex items-center gap-2 p-3 bg-zinc-950/90 hover:bg-zinc-900 border border-zinc-700/80 rounded-2xl shadow-xl backdrop-blur-md text-white transition-all duration-300 hover:border-indigo-500/50 hover:scale-105"
        title="Open Preferences"
      >
        <div className="p-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 group-hover:bg-indigo-500/20 transition-colors">
          <Settings className="w-4 h-4 text-indigo-400 group-hover:rotate-45 transition-transform duration-300" />
        </div>
        <span className="text-xs font-bold text-slate-200 group-hover:text-white pr-1 hidden sm:inline">
          Preferences
        </span>
      </button>
    </div>
  );
}
