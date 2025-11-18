import type { GameSettings, GameState, Player, Zone } from '@/types/game';
import { create } from 'zustand';

const STORAGE_KEY = 'qpuc-game-state';

// Fonction pour charger l'état depuis localStorage
const loadState = (): Partial<GameState> | null => {
    if (typeof window === 'undefined') return null;
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (error) {
        console.error('Erreur lors du chargement de l\'état:', error);
    }
    return null;
};

// Fonction pour sauvegarder l'état dans localStorage
// Cette fonction sera définie après la création du store
let saveStateFn: ((state: Partial<GameState>) => void) | null = null;

// Charger l'état sauvegardé
const savedState = loadState();

const defaultZones: Zone[] = [
    { id: 1, startTime: 0, endTime: 20, points: 4, color: '#F4A340' }, // orange vif - Zone 4 pts
    { id: 2, startTime: 20, endTime: 35, points: 3, color: '#F9C552' }, // jaune/orange - Zone 3 pts
    { id: 3, startTime: 35, endTime: 45, points: 2, color: '#4FA4F7' }, // bleu moyen - Zone 2 pts
    { id: 4, startTime: 45, endTime: 55, points: 1, color: '#81C7FF' }, // bleu clair - Zone 1 pt
];

const defaultSettings: GameSettings = {
    totalDuration: 55, // Correspond à la fin de la dernière zone
    zones: defaultZones,
    continueOnWrongAnswer: false,
    startingPlayer: null,
};

interface GameStore extends GameState {
    // Actions
    startQuestion: (startingPlayer: Player) => void;
    startTimer: () => void;
    stopTimer: () => void;
    resetTimer: () => void;
    tick: () => void;
    pressBuzzer: (player: Player) => void;
    handleCorrectAnswer: () => void;
    handleWrongAnswer: () => void;
    nextQuestion: () => void;
    resetGame: () => void;
    updateSettings: (settings: Partial<GameSettings>) => void;
    setPlayerWithHand: (player: Player | null) => void;
    setPlayerNames: (names: { A: string; B: string }) => void;
    startGame: () => void;
}

const initialState: Partial<GameState> = {
    status: 'idle',
    currentTime: 0,
    isRunning: false,
    activeZone: null,
    previousZone: null,
    playerWithHand: null,
    initialPlayerWithHand: null,
    scores: { A: 0, B: 0 },
    buzzerPressed: null,
    settings: defaultSettings,
    winner: null,
    zoneOrientations: {},
    playerNames: { A: 'Joueur A', B: 'Joueur B' },
    gameStarted: false,
};

// Fusionner avec l'état sauvegardé si disponible
const mergedInitialState: GameState = savedState
    ? ({
          ...initialState,
          ...savedState,
          isRunning: false, // Toujours false après refresh
          buzzerPressed: null, // Réinitialiser le buzzer
      } as GameState)
    : (initialState as GameState);

export const useGameStore = create<GameStore>((set, get) => {
    // Définir la fonction de sauvegarde maintenant que le store est créé
    saveStateFn = (partialState: Partial<GameState>) => {
        if (typeof window === 'undefined') return;
        try {
            // Récupérer l'état complet actuel et le fusionner avec les changements
            const currentState = get();
            const fullState: Partial<GameState> = {
                ...currentState,
                ...partialState,
                isRunning: false, // Ne pas sauvegarder isRunning car le timer ne peut pas continuer après refresh
                buzzerPressed: null, // Réinitialiser le buzzer après refresh
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(fullState));
        } catch (error) {
            console.error('Erreur lors de la sauvegarde de l\'état:', error);
        }
    };

    return {
        // État initial (avec données sauvegardées si disponibles)
        status: mergedInitialState.status || 'idle',
        currentTime: mergedInitialState.currentTime || 0,
        isRunning: mergedInitialState.isRunning || false,
        activeZone: mergedInitialState.activeZone || null,
        previousZone: mergedInitialState.previousZone || null,
        playerWithHand: mergedInitialState.playerWithHand || null,
        initialPlayerWithHand: mergedInitialState.initialPlayerWithHand || null,
        scores: mergedInitialState.scores || { A: 0, B: 0 },
        buzzerPressed: mergedInitialState.buzzerPressed || null,
        settings: mergedInitialState.settings || defaultSettings,
        winner: mergedInitialState.winner || null,
        zoneOrientations: mergedInitialState.zoneOrientations || {},
        playerNames: mergedInitialState.playerNames || { A: 'Joueur A', B: 'Joueur B' },
        gameStarted: mergedInitialState.gameStarted || false,

    // Actions
    startQuestion: (startingPlayer: Player) => {
        const state = get();
        // Utiliser initialPlayerWithHand s'il est déjà défini, sinon utiliser startingPlayer
        const initialPlayer = state.initialPlayerWithHand || startingPlayer;

        // Déterminer qui possède la première zone (zone 4 points) pour définir la main initiale
        const firstZone = state.settings.zones[0]; // Zone 4 points
        const isEven = firstZone.points % 2 === 0;
        // Blocs pairs (4, 2) → vers celui qui avait la main au début
        // Blocs impairs (3, 1) → vers l'autre
        const firstZoneOwner = isEven ? initialPlayer : initialPlayer === 'A' ? 'B' : 'A';

        const newState = {
            status: 'question',
            currentTime: 0,
            isRunning: false,
            activeZone: null,
            previousZone: null,
            playerWithHand: firstZoneOwner, // La main va au propriétaire de la première zone
            buzzerPressed: null,
            zoneOrientations: {}, // Réinitialiser les orientations fixes
        };
        set(newState as Partial<GameStore>);
        if (saveStateFn) saveStateFn(newState as Partial<GameState>);
    },

    startTimer: () => {
        const state = get();
        if (state.status === 'question' && !state.isRunning && !state.buzzerPressed) {
            // Calculer la zone active au démarrage
            const activeZone = state.settings.zones.find(
                (zone) => state.currentTime >= zone.startTime && state.currentTime < zone.endTime
            );
            const newActiveZoneId = activeZone?.id || null;

            // Déterminer qui possède la zone active pour définir la main
            let zoneOwner = state.playerWithHand;
            if (activeZone) {
                const gameState = state as unknown as GameState;
                const zoneOrientations: Record<number, Player> = gameState.zoneOrientations || {};
                const initialPlayer = gameState.initialPlayerWithHand;

                if (newActiveZoneId && newActiveZoneId in zoneOrientations) {
                    zoneOwner = zoneOrientations[newActiveZoneId];
                } else if (initialPlayer) {
                    const isEven = activeZone.points % 2 === 0;
                    zoneOwner = isEven ? initialPlayer : initialPlayer === 'A' ? 'B' : 'A';
                }
            }

            set({
                isRunning: true,
                activeZone: newActiveZoneId,
                previousZone: newActiveZoneId,
                playerWithHand: zoneOwner,
            } as Partial<GameStore>);
        }
    },

    stopTimer: () => {
        set({ isRunning: false });
    },

    resetTimer: () => {
        set({ currentTime: 0, activeZone: null, previousZone: null } as Partial<GameStore>);
    },

    tick: () => {
        const state = get();
        if (!state.isRunning || state.buzzerPressed) return;

        const newTime = state.currentTime + 0.1;
        const { zones } = state.settings;
        
        // Calculer la durée totale à partir de la dernière zone
        const lastZone = zones[zones.length - 1];
        const totalDuration = lastZone ? lastZone.endTime : state.settings.totalDuration;

        if (newTime >= totalDuration) {
            set({
                currentTime: totalDuration,
                isRunning: false,
                activeZone: null,
                previousZone: null,
                status: 'answered', // Permet de passer à la question suivante après timeout
            } as Partial<GameStore>);
            return;
        }

        // Trouver la zone active
        const activeZone = zones.find(
            (zone) => newTime >= zone.startTime && newTime < zone.endTime
        );
        const newActiveZoneId = activeZone?.id || null;

        // Déterminer qui possède la zone active pour changer la main automatiquement
        let newPlayerWithHand = state.playerWithHand;
        if (activeZone && newActiveZoneId !== null && newActiveZoneId !== state.activeZone) {
            // On vient de changer de zone, déterminer qui possède cette zone
            const gameState = state as unknown as GameState;
            const zoneOrientations: Record<number, Player> = gameState.zoneOrientations || {};
            const initialPlayer = gameState.initialPlayerWithHand;

            // Si la zone a une orientation fixe (après mauvaise réponse), l'utiliser
            let zoneOwner: Player | null = null;
            if (newActiveZoneId in zoneOrientations) {
                zoneOwner = zoneOrientations[newActiveZoneId];
            } else if (initialPlayer) {
                // Sinon, calculer selon la logique normale
                const isEven = activeZone.points % 2 === 0;
                // Blocs pairs (4, 2) → vers celui qui avait la main au début
                // Blocs impairs (3, 1) → vers l'autre
                zoneOwner = isEven ? initialPlayer : initialPlayer === 'A' ? 'B' : 'A';
            }

            if (zoneOwner) {
                newPlayerWithHand = zoneOwner;
            }
        }

        const newState = {
            currentTime: newTime,
            activeZone: newActiveZoneId,
            previousZone: state.activeZone,
            playerWithHand: newPlayerWithHand,
        };
        set(newState as Partial<GameStore>);
        // Sauvegarder périodiquement (toutes les secondes pour éviter trop d'écritures)
        if (Math.floor(newTime * 10) % 10 === 0 && saveStateFn) {
            saveStateFn(newState as Partial<GameState>);
        }
    },

    pressBuzzer: (player: Player) => {
        const state = get();
        if (
            state.playerWithHand === player &&
            !state.buzzerPressed &&
            state.status === 'question'
        ) {
            set({
                buzzerPressed: player,
                isRunning: false,
            });
        }
    },

    handleCorrectAnswer: () => {
        const state = get();
        if (!state.buzzerPressed) return;

        // Si aucune zone active, calculer en fonction du temps actuel
        let zone = state.activeZone
            ? state.settings.zones.find((z) => z.id === state.activeZone)
            : null;

        if (!zone) {
            // Calculer la zone en fonction du temps actuel
            zone = state.settings.zones.find(
                (z) => state.currentTime >= z.startTime && state.currentTime < z.endTime
            );
        }

        // Si toujours aucune zone, utiliser la première zone (0 point si temps = 0)
        const points = zone ? zone.points : 0;

        const newScores = { ...state.scores };
        newScores[state.buzzerPressed] += points;

        // Vérifier la victoire
        const winner = newScores[state.buzzerPressed] >= 12 ? state.buzzerPressed : null;

        const newState = {
            scores: newScores,
            status: winner ? 'victory' : 'answered',
            winner,
            buzzerPressed: null,
        };
        set(newState as Partial<GameStore>);
        if (saveStateFn) saveStateFn(newState as Partial<GameState>);
    },

    handleWrongAnswer: () => {
        const state = get();
        if (!state.buzzerPressed || !state.activeZone) return;

        const otherPlayer: Player = state.buzzerPressed === 'A' ? 'B' : 'A';
        const shouldContinue = state.settings.continueOnWrongAnswer;

        // Inverser l'orientation uniquement du bloc en cours
        // Accès à zoneOrientations via l'état (propriété définie dans GameState)
        const gameState: GameState = state as unknown as GameState;
        const currentOrientations: Record<number, Player> = gameState.zoneOrientations || {};
        const newZoneOrientations: Record<number, Player> = {
            ...currentOrientations,
        };
        newZoneOrientations[state.activeZone] = otherPlayer;

        const newState = {
            playerWithHand: otherPlayer,
            buzzerPressed: null,
            isRunning: shouldContinue,
            zoneOrientations: newZoneOrientations,
        };
        set(newState as Partial<GameStore>);
        if (saveStateFn) saveStateFn(newState as Partial<GameState>);
    },

    nextQuestion: () => {
        const newState = {
            status: 'idle',
            currentTime: 0,
            isRunning: false,
            activeZone: null,
            previousZone: null,
            playerWithHand: null,
            initialPlayerWithHand: null,
            buzzerPressed: null,
            zoneOrientations: {},
        };
        set(newState as Partial<GameStore>);
        if (saveStateFn) saveStateFn(newState as Partial<GameState>);
    },

    resetGame: () => {
        const newState = {
            status: 'idle',
            currentTime: 0,
            isRunning: false,
            activeZone: null,
            previousZone: null,
            playerWithHand: null,
            initialPlayerWithHand: null,
            scores: { A: 0, B: 0 },
            buzzerPressed: null,
            winner: null,
            zoneOrientations: {},
            gameStarted: false,
        };
        set(newState as Partial<GameStore>);
        // Supprimer les données sauvegardées lors du reset
        if (typeof window !== 'undefined') {
            localStorage.removeItem(STORAGE_KEY);
        }
    },

    setPlayerNames: (names: { A: string; B: string }) => {
        const newState = { playerNames: names };
        set(newState as Partial<GameStore>);
        if (saveStateFn) saveStateFn(newState as Partial<GameState>);
    },

    startGame: () => {
        const newState = { gameStarted: true };
        set(newState as Partial<GameStore>);
        if (saveStateFn) saveStateFn(newState as Partial<GameState>);
    },

    updateSettings: (newSettings: Partial<GameSettings>) => {
        set((state) => ({
            settings: { ...state.settings, ...newSettings },
        }));
    },

    setPlayerWithHand: (player: Player | null) => {
        const newState = {
            playerWithHand: player,
            initialPlayerWithHand: player, // Définir l'orientation initiale des blocs dès la sélection
        };
        set(newState as Partial<GameStore>);
        if (saveStateFn) saveStateFn(newState as Partial<GameState>);
    },
    };
});
