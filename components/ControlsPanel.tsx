'use client';

import { useSound } from '@/hooks/useSound';
import { useGameStore } from '@/store/gameStore';
import type { Player } from '@/types/game';
import {
    ArrowRight,
    Bell,
    CheckCircle2,
    FileQuestion,
    Hand,
    Pause,
    Play,
    RefreshCw,
    RotateCcw,
    Trophy,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import ResetConfirmationModal from './ResetConfirmationModal';

export default function ControlsPanel() {
    const {
        status,
        isRunning,
        currentTime,
        playerWithHand,
        buzzerPressed,
        playerNames,
        startQuestion,
        startTimer,
        stopTimer,
        resetTimer,
        pressBuzzer,
        handleCorrectAnswer,
        handleWrongAnswer,
        nextQuestion,
        resetGame,
        setPlayerWithHand,
    } = useGameStore();

    const [showResetModal, setShowResetModal] = useState(false);
    const { playSound } = useSound();

    const canAnswer = buzzerPressed !== null && status === 'question';
    const canStartQuestion = status === 'idle' || status === 'answered';

    const handleResetConfirm = () => {
        resetGame();
        setShowResetModal(false);
    };

    const handleCorrectAnswerClick = () => {
        playSound('correct', { volume: 0.8 });
        handleCorrectAnswer();
    };

    const handleWrongAnswerClick = () => {
        playSound('wrong', { volume: 0.8 });
        handleWrongAnswer();
    };

    const handleBuzzerClick = (player: Player) => {
        // Jouer le son du buzzer avant d'appeler pressBuzzer
        playSound('buzzer', { volume: 0.8 });
        pressBuzzer(player);
    };

    return (
        <div className="flex flex-col gap-4">
            {/* Contrôles principaux */}
            <div className="flex flex-wrap justify-center gap-3">
                {canStartQuestion && (
                    <button
                        onClick={() => {
                            if (playerWithHand) {
                                startQuestion(playerWithHand);
                            }
                        }}
                        disabled={!playerWithHand}
                        className="rounded-xl bg-blue-500/20 backdrop-blur-sm px-6 py-2.5 text-base font-semibold text-white transition-all hover:bg-blue-500/30 hover:scale-105 disabled:bg-black/30 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:opacity-50 border-2 border-blue-400/60"
                        style={{
                            boxShadow:
                                '0 4px 15px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
                        }}
                    >
                        <span className="flex items-center gap-2">
                            <FileQuestion className="w-5 h-5" />
                            Nouvelle question
                        </span>
                    </button>
                )}

                {status === 'question' && !buzzerPressed && (
                    <>
                        {!isRunning ? (
                            <button
                                onClick={startTimer}
                                className="rounded-xl bg-green-500/20 backdrop-blur-sm px-6 py-2.5 text-base font-semibold text-white transition-all hover:bg-green-500/30 hover:scale-105 border-2 border-green-400/60"
                                style={{
                                    boxShadow:
                                        '0 4px 15px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
                                }}
                            >
                                <span className="flex items-center gap-2">
                                    <Play className="w-5 h-5" />
                                    {currentTime > 0 ? 'Reprendre chrono' : 'Démarrer chrono'}
                                </span>
                            </button>
                        ) : (
                            <button
                                onClick={stopTimer}
                                className="rounded-xl bg-yellow-400/20 backdrop-blur-sm px-6 py-2.5 text-base font-semibold text-yellow-400 transition-all hover:bg-yellow-400/30 hover:scale-105 border-2 border-yellow-400/80"
                                style={{
                                    boxShadow:
                                        '0 4px 20px rgba(250, 204, 21, 0.6), 0 0 30px rgba(250, 204, 21, 0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
                                }}
                            >
                                <span className="flex items-center gap-2">
                                    <Pause className="w-5 h-5" />
                                    Pause chrono
                                </span>
                            </button>
                        )}
                        <button
                            onClick={resetTimer}
                            className="rounded-xl bg-orange-500/20 backdrop-blur-sm px-6 py-2.5 text-base font-semibold text-white transition-all hover:bg-orange-500/30 hover:scale-105 border-2 border-orange-400/60"
                            style={{
                                boxShadow:
                                    '0 4px 15px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)',
                            }}
                        >
                            <span className="flex items-center gap-2">
                                <RefreshCw className="w-4 h-4" />
                                Reset chrono
                            </span>
                        </button>
                    </>
                )}

                {status === 'answered' && (
                    <button
                        onClick={nextQuestion}
                        className="rounded-xl bg-cyan-500/20 backdrop-blur-sm px-6 py-2.5 text-base font-semibold text-white transition-all hover:bg-cyan-500/30 hover:scale-105 border-2 border-cyan-400/60"
                        style={{
                            boxShadow:
                                '0 4px 15px rgba(6, 182, 212, 0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
                        }}
                    >
                        <span className="flex items-center gap-2">
                            <ArrowRight className="w-5 h-5" />
                            Question suivante
                        </span>
                    </button>
                )}

                {status === 'victory' && (
                    <button
                        onClick={resetGame}
                        className="rounded-xl bg-amber-500/25 backdrop-blur-sm px-6 py-2.5 text-base font-semibold text-white transition-all hover:bg-amber-500/35 hover:scale-105 border-2 border-amber-400/70"
                        style={{
                            boxShadow:
                                '0 4px 20px rgba(245, 158, 11, 0.4), inset 0 1px 0 rgba(255,255,255,0.1)',
                        }}
                    >
                        <span className="flex items-center gap-2">
                            <Trophy className="w-5 h-5" />
                            Nouvelle partie
                        </span>
                    </button>
                )}
            </div>

            {/* Sélection du joueur avec la main */}
            {canStartQuestion && (
                <div className="flex justify-center gap-3">
                    <button
                        onClick={() => {
                            playSound('hand-select', { volume: 0.6 });
                            setPlayerWithHand('A');
                        }}
                        className={`rounded-xl px-5 py-2 text-sm font-semibold transition-all backdrop-blur-sm ${
                            playerWithHand === 'A'
                                ? 'bg-yellow-400/25 text-white scale-105 border-2 border-yellow-400/90'
                                : 'bg-black/40 text-white/70 hover:bg-black/50 hover:text-white border border-white/10'
                        }`}
                        style={
                            playerWithHand === 'A'
                                ? {
                                      boxShadow:
                                          '0 4px 20px rgba(250, 204, 21, 0.6), 0 0 30px rgba(250, 204, 21, 0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
                                  }
                                : {}
                        }
                    >
                        <span className="flex items-center gap-2">
                            <Hand className="w-4 h-4" />
                            {playerNames.A} prend la main
                        </span>
                    </button>
                    <button
                        onClick={() => {
                            playSound('hand-select', { volume: 0.6 });
                            setPlayerWithHand('B');
                        }}
                        className={`rounded-xl px-5 py-2 text-sm font-semibold transition-all backdrop-blur-sm ${
                            playerWithHand === 'B'
                                ? 'bg-yellow-400/25 text-white scale-105 border-2 border-yellow-400/90'
                                : 'bg-black/40 text-white/70 hover:bg-black/50 hover:text-white border border-white/10'
                        }`}
                        style={
                            playerWithHand === 'B'
                                ? {
                                      boxShadow:
                                          '0 4px 20px rgba(250, 204, 21, 0.6), 0 0 30px rgba(250, 204, 21, 0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
                                  }
                                : {}
                        }
                    >
                        <span className="flex items-center gap-2">
                            <Hand className="w-4 h-4" />
                            {playerNames.B} prend la main
                        </span>
                    </button>
                </div>
            )}

            {/* Boutons buzzer */}
            {status === 'question' && playerWithHand && !buzzerPressed && (
                <div className="flex justify-center gap-4">
                    <button
                        onClick={() => handleBuzzerClick('A')}
                        disabled={playerWithHand !== 'A'}
                        className={`rounded-xl backdrop-blur-sm px-8 py-3 text-lg font-bold transition-all hover:scale-105 disabled:cursor-not-allowed disabled:hover:scale-100 ${
                            playerWithHand === 'A'
                                ? 'bg-red-500/30 text-white border-2 border-red-500/80'
                                : 'bg-black/30 text-white/40 border border-red-500/20'
                        }`}
                        style={
                            playerWithHand === 'A'
                                ? {
                                      boxShadow:
                                          '0 6px 25px rgba(239, 68, 68, 0.6), 0 0 35px rgba(239, 68, 68, 0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
                                  }
                                : {
                                      boxShadow:
                                          '0 6px 20px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)',
                                  }
                        }
                    >
                        <span className="flex items-center gap-2">
                            <Bell className="w-5 h-5" />
                            BUZZER {playerNames.A}
                        </span>
                    </button>
                    <button
                        onClick={() => handleBuzzerClick('B')}
                        disabled={playerWithHand !== 'B'}
                        className={`rounded-xl backdrop-blur-sm px-8 py-3 text-lg font-bold transition-all hover:scale-105 disabled:cursor-not-allowed disabled:hover:scale-100 ${
                            playerWithHand === 'B'
                                ? 'bg-red-500/30 text-white border-2 border-red-500/80'
                                : 'bg-black/30 text-white/40 border border-red-500/20'
                        }`}
                        style={
                            playerWithHand === 'B'
                                ? {
                                      boxShadow:
                                          '0 6px 25px rgba(239, 68, 68, 0.6), 0 0 35px rgba(239, 68, 68, 0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
                                  }
                                : {
                                      boxShadow:
                                          '0 6px 20px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)',
                                  }
                        }
                    >
                        <span className="flex items-center gap-2">
                            <Bell className="w-5 h-5" />
                            BUZZER {playerNames.B}
                        </span>
                    </button>
                </div>
            )}

            {/* Boutons de réponse */}
            {canAnswer && (
                <div className="flex justify-center gap-4">
                    <button
                        onClick={handleCorrectAnswerClick}
                        className="rounded-xl bg-black/60 backdrop-blur-sm px-10 py-4 text-xl font-bold text-white transition-all hover:bg-black/70 hover:scale-105 border border-green-500/40"
                        style={{
                            boxShadow:
                                '0 6px 20px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)',
                        }}
                    >
                        <span className="flex items-center gap-2">
                            <CheckCircle2 className="w-6 h-6" />
                            Bonne réponse
                        </span>
                    </button>
                    <button
                        onClick={handleWrongAnswerClick}
                        className="rounded-xl bg-black/60 backdrop-blur-sm px-10 py-4 text-xl font-bold text-white transition-all hover:bg-black/70 hover:scale-105 border border-red-500/40"
                        style={{
                            boxShadow:
                                '0 6px 20px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)',
                        }}
                    >
                        <span className="flex items-center gap-2">
                            <XCircle className="w-6 h-6" />
                            Mauvaise réponse
                        </span>
                    </button>
                </div>
            )}

            {/* Bouton reset de la partie - toujours visible */}
            <div className="flex justify-end pt-2 border-t border-white/10">
                <button
                    onClick={() => setShowResetModal(true)}
                    className="rounded-xl bg-black/40 backdrop-blur-sm px-6 py-2.5 text-sm font-semibold text-white/80 transition-all hover:bg-red-500/20 hover:text-white hover:scale-105 border border-red-500/30"
                    style={{
                        boxShadow:
                            '0 4px 15px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)',
                    }}
                >
                    <span className="flex items-center gap-2">
                        <RotateCcw className="w-4 h-4" />
                        Réinitialiser la partie
                    </span>
                </button>
            </div>

            {/* Modal de confirmation */}
            <ResetConfirmationModal
                isOpen={showResetModal}
                onConfirm={handleResetConfirm}
                onCancel={() => setShowResetModal(false)}
            />
        </div>
    );
}
