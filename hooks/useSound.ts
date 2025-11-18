'use client';

import { useCallback, useRef } from 'react';

export type SoundType =
    | 'buzzer'
    | 'correct'
    | 'wrong'
    | 'timeout'
    | 'victory'
    | 'question-loop'
    | 'hand-select'
    | 'generic';

interface SoundConfig {
    volume?: number;
    loop?: boolean;
}

const SOUND_PATHS: Record<SoundType, string> = {
    buzzer: '/sounds/buzzer.mp3',
    correct: '/sounds/correct.mp3',
    wrong: '/sounds/wrong.mp3',
    timeout: '/sounds/timeout.mp3',
    victory: '/sounds/victory.mp3',
    'question-loop': '/sounds/question.mp3',
    'hand-select': '/sounds/hand-select.mp3',
    generic: '/sounds/generic.mp3',
};

export function useSound() {
    const audioRefs = useRef<Map<SoundType, HTMLAudioElement>>(new Map());

    const playSound = useCallback(
        (type: SoundType, config: SoundConfig = {}): Promise<void> => {
            const { volume = 0.7, loop = false } = config;

            // Récupérer ou créer l'élément audio
            let audio = audioRefs.current.get(type);

            if (!audio) {
                audio = new Audio(SOUND_PATHS[type]);
                audio.volume = volume;
                audioRefs.current.set(type, audio);
            }

            // Réinitialiser et jouer
            audio.currentTime = 0;
            audio.volume = volume;
            audio.loop = loop;

            // Gérer les erreurs et afficher pour le débogage
            return audio.play().catch((error) => {
                // Fichier audio non trouvé ou erreur de lecture
                console.error(`❌ Impossible de jouer le son ${type} (${SOUND_PATHS[type]}):`, error);
                if (error.name === 'NotAllowedError') {
                    console.warn('💡 Le navigateur bloque la lecture automatique. Une interaction utilisateur est requise.');
                }
                throw error; // Re-lancer l'erreur pour que l'appelant puisse la gérer
            });
        },
        []
    );

    const stopSound = useCallback((type: SoundType) => {
        const audio = audioRefs.current.get(type);
        if (audio) {
            audio.pause();
            audio.currentTime = 0;
        }
    }, []);

    const setVolume = useCallback((type: SoundType, volume: number) => {
        const audio = audioRefs.current.get(type);
        if (audio) {
            audio.volume = Math.max(0, Math.min(1, volume));
        }
    }, []);

    return { playSound, stopSound, setVolume };
}

