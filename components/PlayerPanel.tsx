'use client';

import { useGameStore } from '@/store/gameStore';
import type { Player } from '@/types/game';
import { useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';

interface PlayerPanelProps {
    player: Player;
    label: string;
}

export default function PlayerPanel({ player, label }: PlayerPanelProps) {
    const { scores, playerWithHand, buzzerPressed } = useGameStore();
    const hasHand = playerWithHand === player;
    const hasBuzzed = buzzerPressed === player;
    const scoreRef = useRef<HTMLDivElement>(null);
    const prevScoreRef = useRef(scores[player]);

    useEffect(() => {
        if (scores[player] !== prevScoreRef.current && scoreRef.current) {
            scoreRef.current.classList.add('animate-score-pop');
            const timeout = setTimeout(() => {
                scoreRef.current?.classList.remove('animate-score-pop');
            }, 400);
            prevScoreRef.current = scores[player];
            return () => clearTimeout(timeout);
        }
    }, [scores, player]);

    return (
        <div className="relative flex flex-col items-center">
            {/* Halo lumineux autour du panneau si le joueur a la main */}
            {hasHand && (
                <div className="absolute inset-0 -z-10 animate-pulse rounded-3xl bg-yellow-400/30 blur-2xl" />
            )}

            {/* Panneau style pupitre TV/Wii */}
            <div
                className={`relative w-full rounded-3xl border-4 transition-all duration-300 ${
                    hasHand
                        ? 'scale-[1.02] border-yellow-400 bg-linear-to-b from-slate-900/95 via-slate-800/95 to-slate-900/95 shadow-[0_0_50px_rgba(250,204,21,0.8),inset_0_0_30px_rgba(255,255,255,0.15)] backdrop-blur-sm'
                        : 'border-slate-600/40 bg-linear-to-b from-slate-800/80 via-slate-700/80 to-slate-800/80 shadow-[inset_0_0_30px_rgba(0,0,0,0.5)] backdrop-blur-sm'
                }`}
                style={{
                    transform: hasHand
                        ? 'perspective(1000px) rotateX(2deg)'
                        : 'perspective(1000px)',
                }}
            >
                {/* Bordure interne avec gradient */}
                <div className="absolute inset-2 rounded-2xl border-2 border-white/25 bg-linear-to-b from-white/10 to-transparent" />

                {/* Contenu du panneau */}
                <div className="relative flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 lg:p-10">
                    {/* Nom du joueur */}
                    <div className="mb-2 sm:mb-3 md:mb-4 text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-white drop-shadow-lg">{label}</div>

                    {/* Score - style digital */}
                    <div
                        ref={scoreRef}
                        className={`text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-black tabular-nums transition-all duration-300 ${
                            hasHand
                                ? 'text-yellow-300 drop-shadow-[0_0_30px_rgba(250,204,21,0.8)]'
                                : 'text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.5)]'
                        }`}
                        style={{
                            fontFamily: 'system-ui, -apple-system, sans-serif',
                            textShadow: hasHand
                                ? '0 0 10px rgba(250, 204, 21, 1), 0 0 80px rgba(250, 204, 21, 0.5), 0 4px 10px rgba(0,0,0,0.5)'
                                : '0 0 5px rgba(255, 255, 255, 0.6), 0 4px 10px rgba(0,0,0,0.5)',
                        }}
                    >
                        {scores[player]}
                    </div>
                </div>

                {/* Indicateur de main - cercle lumineux à gauche */}
                {hasHand && (
                    <div className="absolute -left-4 top-1/2 -translate-y-1/2">
                        <div className="relative">
                            <div className="absolute inset-0 animate-ping rounded-full bg-yellow-400 opacity-75" />
                            {/* <div className="relative h-12 w-12 rounded-full bg-linear-to-br from-yellow-400 to-yellow-500 shadow-lg shadow-yellow-400/60" /> */}
                        </div>
                    </div>
                )}

                {/* Indicateur buzzer */}
                {hasBuzzed && (
                    <div className="absolute -top-4 sm:-top-5 md:-top-6 left-1/2 -translate-x-1/2 animate-pulse">
                        <div className="flex items-center gap-1 sm:gap-2 rounded-full bg-red-500 px-3 py-1 sm:px-4 sm:py-1.5 md:px-6 md:py-2 text-xs sm:text-sm md:text-base lg:text-lg font-bold text-white shadow-lg shadow-red-500/50">
                            <Bell className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5" />
                            BUZZÉ
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
