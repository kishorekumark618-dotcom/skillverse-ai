'use client';

import React, { useState } from 'react';
import { usePreferences, ThemeOption, PositionOption, SizeOption } from '@/context/PreferencesContext';
import { X, Monitor, EyeOff, Keyboard, ShieldAlert, Check, Settings } from 'lucide-react';

export default function PreferencesModal() {
  const {
    theme,
    position,
    size,
    devToolsHidden,
    isModalOpen,
    setTheme,
    setPosition,
    setSize,
    setDevToolsHidden,
    closePreferencesModal
  } = usePreferences();

  const [recordingShortcut, setRecordingShortcut] = useState(false);
  const [shortcutKey, setShortcutKey] = useState('Ctrl + Shift + D');

  if (!isModalOpen) return null;

  const handleRecordShortcut = () => {
    setRecordingShortcut(true);
    setTimeout(() => {
      setRecordingShortcut(false);
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div 
        className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-800/80 bg-zinc-900/50">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-indigo-400" />
            <h2 className="text-base font-bold text-white">Preferences</h2>
          </div>
          <button 
            onClick={closePreferencesModal}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-zinc-800 transition-colors"
            aria-label="Close Preferences"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto divide-y divide-zinc-800/60">
          
          {/* 1. Theme Selection */}
          <div className="pt-2 first:pt-0">
            <div className="flex justify-between items-start gap-4 mb-2">
              <div>
                <label className="text-xs font-bold text-white block">Theme</label>
                <p className="text-[11px] text-slate-400 mt-0.5">Select your theme preference.</p>
              </div>
              <div className="relative">
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as ThemeOption)}
                  className="bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer min-w-[130px]"
                >
                  <option value="system">🖥️ System</option>
                  <option value="dark">🌙 Dark</option>
                  <option value="light">☀️ Light</option>
                </select>
              </div>
            </div>
          </div>

          {/* 2. Position Selection */}
          <div className="pt-5">
            <div className="flex justify-between items-start gap-4 mb-2">
              <div>
                <label className="text-xs font-bold text-white block">Position</label>
                <p className="text-[11px] text-slate-400 mt-0.5">Adjust the placement of your dev tools.</p>
              </div>
              <div>
                <select
                  value={position}
                  onChange={(e) => setPosition(e.target.value as PositionOption)}
                  className="bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer min-w-[130px]"
                >
                  <option value="bottom-right">Bottom Right</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="top-right">Top Right</option>
                  <option value="top-left">Top Left</option>
                </select>
              </div>
            </div>
          </div>

          {/* 3. Size Selection */}
          <div className="pt-5">
            <div className="flex justify-between items-start gap-4 mb-2">
              <div>
                <label className="text-xs font-bold text-white block">Size</label>
                <p className="text-[11px] text-slate-400 mt-0.5">Adjust the size of your dev tools.</p>
              </div>
              <div>
                <select
                  value={size}
                  onChange={(e) => setSize(e.target.value as SizeOption)}
                  className="bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer min-w-[130px]"
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                </select>
              </div>
            </div>
          </div>

          {/* 4. Hide Dev Tools for session */}
          <div className="pt-5 flex items-center justify-between gap-4">
            <div>
              <label className="text-xs font-bold text-white block">Hide Dev Tools for this session</label>
              <p className="text-[11px] text-slate-400 mt-0.5">Hide Dev Tools until you restart your dev server, or 1 day.</p>
            </div>
            <button
              onClick={() => setDevToolsHidden(!devToolsHidden)}
              className={`px-3 py-1.5 border rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                devToolsHidden
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                  : 'bg-zinc-900 border-zinc-700/80 text-slate-300 hover:text-white hover:bg-zinc-800'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5" />
              {devToolsHidden ? 'Hidden' : 'Hide'}
            </button>
          </div>

          {/* 5. Hide Dev Tools shortcut */}
          <div className="pt-5 flex items-center justify-between gap-4">
            <div>
              <label className="text-xs font-bold text-white block">Hide Dev Tools shortcut</label>
              <p className="text-[11px] text-slate-400 mt-0.5">Set a custom keyboard shortcut to toggle visibility.</p>
            </div>
            <button
              onClick={handleRecordShortcut}
              className={`px-3 py-1.5 border border-dashed rounded-xl text-xs font-semibold transition-colors ${
                recordingShortcut
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 animate-pulse'
                  : 'bg-zinc-900 border-zinc-700/80 text-slate-300 hover:text-white hover:bg-zinc-800'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5 inline mr-1" />
              {recordingShortcut ? 'Press Keys...' : shortcutKey}
            </button>
          </div>

          {/* 6. Disable Dev Tools for project */}
          <div className="pt-5">
            <label className="text-xs font-bold text-white block flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Disable Dev Tools for this project
            </label>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              To disable this UI completely, set <code className="bg-zinc-900 px-1.5 py-0.5 rounded text-amber-300 font-mono text-[10px]">devIndicators: false</code> in your <code className="bg-zinc-900 px-1.5 py-0.5 rounded text-slate-300 font-mono text-[10px]">next.config</code> file.
            </p>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-zinc-800/80 bg-zinc-900/40 flex justify-end">
          <button
            onClick={closePreferencesModal}
            className="px-5 py-2 bg-indigo-650 hover:bg-indigo-550 border border-indigo-500/30 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" /> Apply & Close
          </button>
        </div>

      </div>
    </div>
  );
}
