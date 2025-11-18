'use client';

import { useGameStore } from '@/store/gameStore';
import { X } from 'lucide-react';
import { useState } from 'react';

export default function VictoryModal() {
    const { winner, scores, playerNames } = useGameStore();
    const [isVisible, setIsVisible] = useState(true);

    if (!winner || !isVisible) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
            <div className="relative rounded-2xl bg-linear-to-br from-yellow-400 via-yellow-500 to-orange-500 p-6 sm:p-8 md:p-10 lg:p-12 text-center shadow-2xl max-w-full w-full sm:max-w-md md:max-w-lg">
                {/* Bouton de fermeture */}
                <button
                    onClick={() => setIsVisible(false)}
                    className="absolute right-2 top-2 sm:right-4 sm:top-4 rounded-full bg-white/20 p-1.5 sm:p-2 text-white transition-all hover:bg-white/30 hover:scale-110"
                    aria-label="Fermer"
                >
                    <X className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" />
                </button>

                <div className="mb-4 sm:mb-5 md:mb-6 text-5xl sm:text-6xl md:text-7xl lg:text-8xl">🏆</div>
                <h1 className="mb-3 sm:mb-4 text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white">VICTOIRE !</h1>
                <h2 className="mb-6 sm:mb-7 md:mb-8 text-xl sm:text-2xl md:text-3xl lg:text-4xl font-semibold text-white px-2">
                    {playerNames[winner]} remporte la partie !
                </h2>
                <div className="mb-6 sm:mb-7 md:mb-8 text-lg sm:text-xl md:text-2xl text-white">
                    Score final : {scores[winner]} - {scores[winner === 'A' ? 'B' : 'A']}
                </div>
                <button
                    onClick={() => setIsVisible(false)}
                    className="rounded-xl bg-white/20 backdrop-blur-sm px-6 py-2.5 sm:px-7 sm:py-3 md:px-8 md:py-3 text-sm sm:text-base md:text-lg font-semibold text-white transition-all hover:bg-white/30 hover:scale-105 border-2 border-white/50"
                >
                    Fermer
                </button>
            </div>
        </div>
    );
}
