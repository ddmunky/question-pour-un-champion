'use client';

import { useGameStore } from '@/store/gameStore';
import { useSound } from '@/hooks/useSound';
import { useEffect, useRef } from 'react';

export default function SoundManager() {
    const { playSound, stopSound } = useSound();
    const {
        status,
        isRunning,
        buzzerPressed,
        winner,
        currentTime,
        settings,
    } = useGameStore();

    // Références pour éviter de jouer plusieurs fois le même son
    const buzzerPlayedRef = useRef(false);
    const timeoutPlayedRef = useRef(false);
    const questionLoopPlayingRef = useRef(false);
    const previousStatusRef = useRef(status);
    const previousWinnerRef = useRef(winner);
    const previousIsRunningRef = useRef(isRunning);
    const previousTimeRef = useRef(currentTime);

    // Son de buzzer - maintenant géré directement dans ControlsPanel lors du clic
    // On garde cette logique en backup au cas où
    useEffect(() => {
        if (buzzerPressed && !buzzerPlayedRef.current) {
            // Le son est déjà joué dans ControlsPanel, mais on peut le jouer ici aussi en backup
            buzzerPlayedRef.current = true;
        } else if (!buzzerPressed) {
            buzzerPlayedRef.current = false;
        }
    }, [buzzerPressed]);

    // Son de temps écoulé (timeout)
    useEffect(() => {
        // Calculer la durée totale à partir de la dernière zone
        const lastZone = settings.zones[settings.zones.length - 1];
        const totalDuration = lastZone ? lastZone.endTime : settings.totalDuration;
        const timeElapsed = currentTime >= totalDuration;
        const wasRunning = previousIsRunningRef.current;
        const previousTime = previousTimeRef.current;
        
        // Détecter si on vient juste d'atteindre le timeout
        // (le temps précédent était < totalDuration et maintenant >= totalDuration)
        const justReachedTimeout = 
            previousTime < totalDuration && 
            currentTime >= totalDuration && 
            wasRunning && 
            !isRunning && 
            !timeoutPlayedRef.current &&
            (status === 'question' || (status === 'answered' && previousStatusRef.current === 'question'));
        
        if (justReachedTimeout) {
            // Le timer vient de se terminer
            playSound('timeout', { volume: 0.8 });
            timeoutPlayedRef.current = true;
        } else if (isRunning || currentTime < totalDuration) {
            // Réinitialiser si le timer redémarre ou si on n'est plus au timeout
            timeoutPlayedRef.current = false;
        }
        
        previousIsRunningRef.current = isRunning;
        previousTimeRef.current = currentTime;
        previousStatusRef.current = status;
    }, [currentTime, isRunning, settings.totalDuration, settings.zones, status, playSound]);

    // Son de déroulé de question (en boucle pendant que le timer est actif)
    useEffect(() => {
        if (isRunning && status === 'question' && !buzzerPressed && !questionLoopPlayingRef.current) {
            // Démarrer le son en boucle
            playSound('question-loop', { volume: 0.4, loop: true });
            questionLoopPlayingRef.current = true;
        } else if ((!isRunning || buzzerPressed || status !== 'question') && questionLoopPlayingRef.current) {
            // Arrêter le son si le timer s'arrête, si le buzzer est pressé, ou si on quitte la question
            stopSound('question-loop');
            questionLoopPlayingRef.current = false;
        }
    }, [isRunning, status, buzzerPressed, playSound, stopSound]);

    // Son de victoire
    useEffect(() => {
        if (winner && previousWinnerRef.current !== winner) {
            playSound('victory', { volume: 0.9 });
            previousWinnerRef.current = winner;
        }
    }, [winner, playSound]);



    return null; // Ce composant ne rend rien
}

