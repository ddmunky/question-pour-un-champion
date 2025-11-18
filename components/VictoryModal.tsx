'use client';

import { useGameStore } from '@/store/gameStore';

export default function VictoryModal() {
    const { winner, scores, playerNames } = useGameStore();

    if (!winner) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
            <div className="rounded-2xl bg-linear-to-br from-yellow-400 via-yellow-500 to-orange-500 p-12 text-center shadow-2xl">
                <div className="mb-6 text-8xl">🏆</div>
                <h1 className="mb-4 text-6xl font-bold text-white">VICTOIRE !</h1>
                <h2 className="mb-8 text-4xl font-semibold text-white">
                    {playerNames[winner]} remporte la partie !
                </h2>
                <div className="text-2xl text-white">
                    Score final : {scores[winner]} - {scores[winner === 'A' ? 'B' : 'A']}
                </div>
            </div>
        </div>
    );
}
