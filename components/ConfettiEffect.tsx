'use client';

import { useGameStore } from '@/store/gameStore';
import confetti from 'canvas-confetti';
import { useEffect, useRef } from 'react';

export default function ConfettiEffect() {
    const { winner } = useGameStore();
    const confettiTriggered = useRef(false);

    useEffect(() => {
        if (winner && !confettiTriggered.current) {
            confettiTriggered.current = true;

            // Configuration pour un effet de confettis spectaculaire
            const duration = 5000; // 5 secondes
            const animationEnd = Date.now() + duration;
            const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

            function randomInRange(min: number, max: number) {
                return Math.random() * (max - min) + min;
            }

            const interval = setInterval(() => {
                const timeLeft = animationEnd - Date.now();

                if (timeLeft <= 0) {
                    clearInterval(interval);
                    return;
                }

                const particleCount = 50 * (timeLeft / duration);

                // Confettis depuis le haut (centre)
                confetti({
                    ...defaults,
                    particleCount,
                    origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
                });
                confetti({
                    ...defaults,
                    particleCount,
                    origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
                });

                // Confettis depuis les côtés
                confetti({
                    ...defaults,
                    particleCount: particleCount * 0.5,
                    origin: { x: 0, y: randomInRange(0.3, 0.7) },
                    angle: randomInRange(45, 135),
                });
                confetti({
                    ...defaults,
                    particleCount: particleCount * 0.5,
                    origin: { x: 1, y: randomInRange(0.3, 0.7) },
                    angle: randomInRange(45, 135),
                });
            }, 250);

            // Explosion initiale au centre
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#FFD700', '#FFA500', '#FF6347', '#FF1493', '#00CED1', '#32CD32'],
            });

            // Explosions depuis les coins
            setTimeout(() => {
                confetti({
                    particleCount: 50,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0 },
                    colors: ['#FFD700', '#FFA500', '#FF6347'],
                });
                confetti({
                    particleCount: 50,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1 },
                    colors: ['#FF1493', '#00CED1', '#32CD32'],
                });
            }, 250);
        } else if (!winner) {
            // Réinitialiser quand il n'y a plus de vainqueur
            confettiTriggered.current = false;
        }
    }, [winner]);

    return null;
}

