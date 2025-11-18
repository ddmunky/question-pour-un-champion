'use client';

import { useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import type { Zone } from '@/types/game';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { settings, updateSettings } = useGameStore();
  const [localSettings, setLocalSettings] = useState(settings);

  if (!isOpen) return null;

  const handleSave = () => {
    updateSettings(localSettings);
    onClose();
  };

  const updateZone = (zoneId: number, updates: Partial<Zone>) => {
    setLocalSettings((prev) => ({
      ...prev,
      zones: prev.zones.map((z) => (z.id === zoneId ? { ...z, ...updates } : z)),
    }));
  };

  const updateTotalDuration = (duration: number) => {
    setLocalSettings((prev) => ({
      ...prev,
      totalDuration: duration,
      zones: prev.zones.map((z) => ({
        ...z,
        endTime: Math.min(z.endTime, duration),
      })),
    }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl border border-yellow-400/30 bg-gradient-to-b from-slate-900/95 via-slate-800/95 to-slate-900/95 p-8 shadow-2xl backdrop-blur-xl"
        onClick={(e) => e.stopPropagation()}
        style={{
          boxShadow: '0 20px 60px rgba(0,0,0,0.7), 0 0 40px rgba(250,204,21,0.2), inset 0 1px 0 rgba(255,255,255,0.15)',
        }}
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-3xl font-bold text-white drop-shadow-lg">Paramètres</h2>
          <button
            onClick={onClose}
            className="rounded-lg bg-white/10 px-4 py-2 text-white transition-all hover:bg-white/20 hover:scale-110 border border-white/20"
          >
            ✕
          </button>
        </div>

        <div className="space-y-6">
          {/* Durée totale */}
          <div>
            <label className="mb-2 block text-lg font-semibold text-white drop-shadow-md">
              Durée totale du chronomètre (secondes)
            </label>
            <input
              type="number"
              value={localSettings.totalDuration}
              onChange={(e) => updateTotalDuration(Number(e.target.value))}
              className="w-full rounded-xl border border-white/30 bg-white/10 px-4 py-3 text-white placeholder-white/50 backdrop-blur-sm transition-all focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-blue-400"
              min="1"
            />
          </div>

          {/* Zones */}
          <div>
            <label className="mb-3 block text-lg font-semibold text-white drop-shadow-md">
              Zones de points
            </label>
            <div className="space-y-3">
              {localSettings.zones.map((zone) => (
                <div
                  key={zone.id}
                  className="flex items-center gap-4 rounded-xl border border-white/20 bg-white/5 p-4 backdrop-blur-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-white">Zone {zone.id}</span>
                    <input
                      type="color"
                      value={zone.color}
                      onChange={(e) => updateZone(zone.id, { color: e.target.value })}
                      className="h-10 w-20 rounded-lg border-2 border-white/30 cursor-pointer"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="mb-1 block text-sm font-medium text-white/80">
                      Début (s)
                    </label>
                    <input
                      type="number"
                      value={zone.startTime}
                      onChange={(e) =>
                        updateZone(zone.id, { startTime: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-white/30 bg-white/10 px-3 py-2 text-white backdrop-blur-sm transition-all focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-blue-400"
                      min="0"
                      step="0.1"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="mb-1 block text-sm font-medium text-white/80">Fin (s)</label>
                    <input
                      type="number"
                      value={zone.endTime}
                      onChange={(e) =>
                        updateZone(zone.id, { endTime: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-white/30 bg-white/10 px-3 py-2 text-white backdrop-blur-sm transition-all focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-blue-400"
                      min={zone.startTime}
                      max={localSettings.totalDuration}
                      step="0.1"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="mb-1 block text-sm font-medium text-white/80">Points</label>
                    <input
                      type="number"
                      value={zone.points}
                      onChange={(e) =>
                        updateZone(zone.id, { points: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-white/30 bg-white/10 px-3 py-2 text-white backdrop-blur-sm transition-all focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-blue-400"
                      min="0"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mode chrono après mauvaise réponse */}
          <div>
            <label className="mb-3 block text-lg font-semibold text-white drop-shadow-md">
              Comportement après mauvaise réponse
            </label>
            <div className="flex flex-col gap-3">
              <label className="flex items-center gap-3 rounded-lg border border-white/20 bg-white/5 p-3 backdrop-blur-sm cursor-pointer transition-all hover:bg-white/10">
                <input
                  type="radio"
                  checked={localSettings.continueOnWrongAnswer}
                  onChange={() =>
                    setLocalSettings((prev) => ({
                      ...prev,
                      continueOnWrongAnswer: true,
                    }))
                  }
                  className="h-5 w-5 cursor-pointer"
                />
                <span className="text-white">Chrono continue automatiquement</span>
              </label>
              <label className="flex items-center gap-3 rounded-lg border border-white/20 bg-white/5 p-3 backdrop-blur-sm cursor-pointer transition-all hover:bg-white/10">
                <input
                  type="radio"
                  checked={!localSettings.continueOnWrongAnswer}
                  onChange={() =>
                    setLocalSettings((prev) => ({
                      ...prev,
                      continueOnWrongAnswer: false,
                    }))
                  }
                  className="h-5 w-5 cursor-pointer"
                />
                <span className="text-white">Chrono en pause (attendre reprise manuelle)</span>
              </label>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-4">
          <button
            onClick={onClose}
            className="rounded-xl bg-white/10 px-6 py-3 font-semibold text-white transition-all hover:bg-white/20 hover:scale-105 border border-white/20"
          >
            Annuler
          </button>
          <button
            onClick={handleSave}
            className="rounded-xl bg-gradient-to-b from-blue-500 to-blue-600 px-8 py-3 font-semibold text-white shadow-lg transition-all hover:from-blue-400 hover:to-blue-500 hover:scale-105 border border-white/20"
            style={{
              boxShadow: '0 4px 15px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2)',
            }}
          >
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
}

