'use client';

import AudioUnlocker from '@/components/AudioUnlocker';
import ConfettiEffect from '@/components/ConfettiEffect';
import ControlsPanel from '@/components/ControlsPanel';
import PlayerPanel from '@/components/PlayerPanel';
import ResetConfirmationModal from '@/components/ResetConfirmationModal';
import SettingsModal from '@/components/SettingsModal';
import SoundManager from '@/components/SoundManager';
import StartModal from '@/components/StartModal';
import TimerDisplay from '@/components/TimerDisplay';
import VictoryModal from '@/components/VictoryModal';
import { useGameStore } from '@/store/gameStore';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';

export default function Home() {
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [showResetModal, setShowResetModal] = useState(false);
    const { playerNames, resetGame } = useGameStore();

    const handleResetConfirm = () => {
        resetGame();
        setShowResetModal(false);
    };

    return (
        <div className="relative h-screen w-screen overflow-hidden">
            {/* Background image avec overlay */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: 'url(/bg.jpg)' }}
            />
            {/* Overlay sombre pour la lisibilité */}
            <div className="absolute inset-0 bg-linear-to-b from-black/70 via-black/60 to-black/75" />
            {/* Effets de scène - lumières TV */}
            <div className="absolute inset-0">
                <div className="absolute left-0 top-1/4 h-96 w-96 rounded-full bg-yellow-400/10 blur-3xl" />
                <div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-yellow-400/10 blur-3xl" />
                <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-white/5 blur-3xl" />
            </div>

            {/* Contenu principal */}
            <div className="relative z-10 flex h-full flex-col">
                {/* En-tête discret */}
                <div className="flex items-center justify-between px-4 py-2 sm:px-6 sm:py-3 md:px-8 md:py-4">
                    <button
                        onClick={() => setSettingsOpen(true)}
                        className="rounded-lg bg-black/40 backdrop-blur-sm px-3 py-1.5 sm:px-4 sm:py-2 text-white transition-all hover:bg-black/50 hover:scale-105 border border-white/30 shadow-lg text-sm sm:text-base"
                    >
                        ⚙️
                    </button>
                    <button
                        onClick={() => setShowResetModal(true)}
                        className="rounded-xl bg-black/40 backdrop-blur-sm px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold text-white/80 transition-all hover:bg-red-500/20 hover:text-white hover:scale-105 border border-red-500/30"
                        style={{
                            boxShadow:
                                '0 4px 15px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)',
                        }}
                    >
                        <span className="flex items-center gap-1 sm:gap-2">
                            <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4" />
                            <span className="hidden sm:inline">Réinitialiser</span>
                            <span className="sm:hidden">Reset</span>
                        </span>
                    </button>
                </div>

                {/* Layout principal : Joueurs + Zone centrale */}
                <div className="flex flex-1 flex-col lg:flex-row items-center justify-center gap-4 sm:gap-6 md:gap-8 lg:gap-12 xl:gap-20 2xl:gap-64 px-4 sm:px-6 md:px-8 lg:px-12 xl:px-24 2xl:px-40 pb-20 sm:pb-24 md:pb-28 lg:pb-32">
                    {/* Joueur A */}
                    <div className="w-full lg:w-auto min-w-[380px] sm:max-w-[320px] md:max-w-[360px] lg:flex-1 lg:max-w-[420px] order-1 lg:order-1">
                        <PlayerPanel player="A" label={playerNames.A} />
                    </div>

                    {/* Zone centrale : Timer + Zones de points */}
                    <div className="shrink-0 order-2 lg:order-2 w-full lg:w-auto max-w-[280px] sm:max-w-[320px] md:max-w-[360px] lg:max-w-none">
                        <TimerDisplay />
                    </div>

                    {/* Joueur B */}
                    <div className="w-full lg:w-auto min-w-[380px] sm:max-w-[320px] md:max-w-[360px] lg:flex-1 lg:max-w-[420px] order-3 lg:order-3">
                        <PlayerPanel player="B" label={playerNames.B} />
                    </div>
                </div>

                {/* Barre de contrôle en bas */}
                <div className="fixed sm:absolute bottom-0 left-0 right-0 border-t-2 border-yellow-400/30 bg-linear-to-t from-black/90 via-black/70 to-black/50 backdrop-blur-lg shadow-[0_-10px_30px_rgba(0,0,0,0.5)] z-20">
                    <div className="px-2 py-2 sm:px-4 sm:py-3 md:px-8 md:py-4 max-h-[40vh] sm:max-h-none overflow-y-auto">
                        <ControlsPanel />
                    </div>
                </div>
            </div>

            {/* Modales */}
            <StartModal />
            <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
            <VictoryModal />
            <ResetConfirmationModal
                isOpen={showResetModal}
                onConfirm={handleResetConfirm}
                onCancel={() => setShowResetModal(false)}
            />

            {/* Gestionnaire de sons */}
            <SoundManager />
            <AudioUnlocker />
            <ConfettiEffect />
        </div>
    );
}
