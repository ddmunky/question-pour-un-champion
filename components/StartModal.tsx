'use client';

import { useSound } from '@/hooks/useSound';
import { useGameStore } from '@/store/gameStore';
import type { GameState } from '@/types/game';
import { Play } from 'lucide-react';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';

export default function StartModal() {
    const store = useGameStore();
    const gameStarted = (store as unknown as GameState).gameStarted;
    const playerNames = (store as unknown as GameState).playerNames;
    const setPlayerNames = (
        store as unknown as { setPlayerNames: (names: { A: string; B: string }) => void }
    ).setPlayerNames;
    const startGame = (store as unknown as { startGame: () => void }).startGame;
    const { playSound } = useSound();
    const [localNames, setLocalNames] = useState({ A: playerNames.A, B: playerNames.B });
    const mounted = typeof window !== 'undefined';

    if (gameStarted || !mounted) return null;

    const handleStart = () => {
        if (localNames.A.trim() && localNames.B.trim()) {
            setPlayerNames(localNames);
            startGame();
            // Jouer le générique
            playSound('generic', { volume: 0.2 }).catch(() => {
                // Ignorer les erreurs d'autoplay
            });
        }
    };

    const modalContent = (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/90 backdrop-blur-sm overflow-y-auto p-4">
            <div className="relative my-auto rounded-2xl bg-linear-to-br from-slate-800/95 via-slate-900/95 to-slate-800/95 p-6 sm:p-7 md:p-8 text-center shadow-2xl backdrop-blur-xl border-2 border-yellow-400/30 max-w-lg w-full">
                {/* Logo */}
                <div className="mb-4 sm:mb-5 md:mb-6 flex justify-center">
                    <div className="relative w-32 sm:w-36 md:w-40 overflow-hidden rounded-2xl border-2 border-yellow-400/50 shadow-2xl">
                        <Image
                            src="/bg.jpg"
                            alt="Questions pour un Champion"
                            width={160}
                            height={160}
                            className="h-auto w-full object-contain"
                        />
                    </div>
                </div>

                {/* Titre */}
                <h2 className="mb-4 sm:mb-5 md:mb-6 text-2xl sm:text-3xl md:text-4xl font-bold text-white">Démarrer une nouvelle partie</h2>

                {/* Champs de saisie pour les noms */}
                <div className="mb-6 sm:mb-7 md:mb-8 space-y-3 sm:space-y-4">
                    <div>
                        <label className="mb-1.5 sm:mb-2 block text-left text-xs sm:text-sm font-semibold text-white/80">
                            Joueur A
                        </label>
                        <input
                            type="text"
                            value={localNames.A}
                            onChange={(e) => setLocalNames({ ...localNames, A: e.target.value })}
                            placeholder="Nom du joueur A"
                            className="w-full rounded-xl bg-black/50 backdrop-blur-sm px-3 py-2 sm:px-4 sm:py-2.5 md:px-4 md:py-3 text-sm sm:text-base text-white placeholder:text-white/40 transition-all focus:bg-black/60 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 border border-white/20"
                            autoFocus
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 sm:mb-2 block text-left text-xs sm:text-sm font-semibold text-white/80">
                            Joueur B
                        </label>
                        <input
                            type="text"
                            value={localNames.B}
                            onChange={(e) => setLocalNames({ ...localNames, B: e.target.value })}
                            placeholder="Nom du joueur B"
                            className="w-full rounded-xl bg-black/50 backdrop-blur-sm px-3 py-2 sm:px-4 sm:py-2.5 md:px-4 md:py-3 text-sm sm:text-base text-white placeholder:text-white/40 transition-all focus:bg-black/60 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 border border-white/20"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    handleStart();
                                }
                            }}
                        />
                    </div>
                </div>

                {/* Bouton de démarrage */}
                <button
                    onClick={handleStart}
                    disabled={!localNames.A.trim() || !localNames.B.trim()}
                    className="w-full rounded-xl bg-yellow-500/30 backdrop-blur-sm px-4 py-3 sm:px-5 sm:py-3.5 md:px-6 md:py-4 text-sm sm:text-base md:text-lg font-bold text-white transition-all hover:bg-yellow-500/40 hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 border-2 border-yellow-400/80"
                    style={{
                        boxShadow:
                            '0 4px 20px rgba(250, 204, 21, 0.6), 0 0 30px rgba(250, 204, 21, 0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
                    }}
                >
                    <span className="flex items-center justify-center gap-2">
                        <Play className="w-4 h-4 sm:w-5 sm:h-5" />
                        Démarrer la partie
                    </span>
                </button>
            </div>
        </div>
    );

    if (!mounted) return null;

    return createPortal(modalContent, document.body);
}
