'use client';

import { useEffect } from 'react';

/**
 * Composant pour débloquer l'audio après une première interaction utilisateur
 * Les navigateurs modernes bloquent la lecture automatique des sons
 */
export default function AudioUnlocker() {
    useEffect(() => {
        // Créer un contexte audio vide pour "débloquer" l'audio
        const unlockAudio = () => {
            const audio = new Audio();
            audio.volume = 0.01;
            audio.play()
                .then(() => {
                    audio.pause();
                    audio.currentTime = 0;
                    console.log('✅ Audio débloqué');
                })
                .catch((error) => {
                    console.warn('⚠️ Audio non débloqué:', error);
                });
        };

        // Débloquer au premier clic/touch
        const events = ['click', 'touchstart', 'keydown'];
        const handlers = events.map((event) => {
            const handler = () => {
                unlockAudio();
                // Retirer les listeners après le premier déblocage
                events.forEach((e) => {
                    document.removeEventListener(e, handlers[events.indexOf(e)]);
                });
            };
            document.addEventListener(event, handler, { once: true });
            return handler;
        });

        return () => {
            events.forEach((event, index) => {
                document.removeEventListener(event, handlers[index]);
            });
        };
    }, []);

    return null;
}

