export type Player = 'A' | 'B';

export type GameStatus = 'idle' | 'question' | 'answered' | 'victory';

export interface Zone {
    id: number;
    startTime: number; // en secondes
    endTime: number; // en secondes
    points: number;
    color: string;
}

export interface GameSettings {
    totalDuration: number; // durée totale du chrono en secondes
    zones: Zone[];
    continueOnWrongAnswer: boolean; // si true, le chrono continue après mauvaise réponse
    startingPlayer: Player | null;
}

export interface GameState {
    status: GameStatus;
    currentTime: number; // temps écoulé en secondes
    isRunning: boolean;
    activeZone: number | null;
    previousZone: number | null; // pour détecter les changements de zone
    playerWithHand: Player | null;
    initialPlayerWithHand: Player | null; // joueur qui avait la main au début de la question
    scores: {
        A: number;
        B: number;
    };
    buzzerPressed: Player | null;
    settings: GameSettings;
    winner: Player | null;
    zoneOrientations: Record<number, Player>; // orientation fixe de chaque zone (après mauvaise réponse)
    playerNames: {
        A: string;
        B: string;
    };
    gameStarted: boolean; // indique si la partie a été démarrée
}
