'use client';

import AudioUnlocker from '@/components/AudioUnlocker';
import ConfettiEffect from '@/components/ConfettiEffect';
import ControlsPanel from '@/components/ControlsPanel';
import PlayerPanel from '@/components/PlayerPanel';
import SettingsModal from '@/components/SettingsModal';
import SoundManager from '@/components/SoundManager';
import StartModal from '@/components/StartModal';
import TimerDisplay from '@/components/TimerDisplay';
import VictoryModal from '@/components/VictoryModal';
import { useGameStore } from '@/store/gameStore';
import { useState } from 'react';

export default function Home() {
    const [settingsOpen, setSettingsOpen] = useState(false);
    const { playerNames } = useGameStore();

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
                <div className="flex items-center justify-between px-8 py-4">
                    <button
                        onClick={() => setSettingsOpen(true)}
                        className="rounded-lg bg-black/40 backdrop-blur-sm px-4 py-2 text-white transition-all hover:bg-black/50 hover:scale-105 border border-white/30 shadow-lg"
                    >
                        ⚙️
                    </button>
                </div>

                {/* Layout principal : Joueurs + Zone centrale */}
                <div className="flex flex-1 items-center justify-between gap-12 px-12 pb-32">
                    {/* Joueur A - Gauche */}
                    <div className="flex-1 max-w-[400px]">
                        <PlayerPanel player="A" label={playerNames.A} />
                    </div>

                    {/* Zone centrale : Timer + Zones de points */}
                    <div className="shrink-0">
                        <TimerDisplay />
                    </div>

                    {/* Joueur B - Droite */}
                    <div className="flex-1 max-w-[400px]">
                        <PlayerPanel player="B" label={playerNames.B} />
                    </div>
                </div>

                {/* Barre de contrôle en bas */}
                <div className="absolute bottom-0 left-0 right-0 border-t-2 border-yellow-400/30 bg-linear-to-t from-black/90 via-black/70 to-black/50 backdrop-blur-lg shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
                    <div className="px-8 py-4">
                        <ControlsPanel />
                    </div>
                </div>
            </div>

            {/* Modales */}
            <StartModal />
            <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
            <VictoryModal />

            {/* Gestionnaire de sons */}
            <SoundManager />
            <AudioUnlocker />
            <ConfettiEffect />
        </div>
    );
}
