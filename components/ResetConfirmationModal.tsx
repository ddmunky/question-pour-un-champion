'use client';

import { RotateCcw, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';

interface ResetConfirmationModalProps {
    isOpen: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function ResetConfirmationModal({
    isOpen,
    onConfirm,
    onCancel,
}: ResetConfirmationModalProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    if (!isOpen || !mounted) return null;

    const modalContent = (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm overflow-y-auto">
            <div className="relative my-auto rounded-2xl bg-gradient-to-br from-slate-800/95 via-slate-900/95 to-slate-800/95 p-8 text-center shadow-2xl backdrop-blur-xl border-2 border-yellow-400/30 max-w-md w-full mx-4">
                {/* Bouton fermer */}
                <button
                    onClick={onCancel}
                    className="absolute right-4 top-4 rounded-full bg-black/40 p-2 text-white transition-all hover:bg-black/60 hover:scale-110"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Icône */}
                <div className="mb-6 flex justify-center">
                    <div className="rounded-full bg-red-500/20 p-4">
                        <RotateCcw className="w-12 h-12 text-red-400" />
                    </div>
                </div>

                {/* Titre */}
                <h2 className="mb-4 text-3xl font-bold text-white">
                    Réinitialiser la partie ?
                </h2>

                {/* Message */}
                <p className="mb-8 text-lg text-white/80">
                    Cette action va réinitialiser tous les scores et remettre la partie à zéro.
                    <br />
                    <span className="font-semibold text-yellow-400">
                        Cette action est irréversible.
                    </span>
                </p>

                {/* Boutons */}
                <div className="flex gap-4">
                    <button
                        onClick={onCancel}
                        className="flex-1 rounded-xl bg-black/50 backdrop-blur-sm px-6 py-3 text-base font-semibold text-white transition-all hover:bg-black/60 hover:scale-105 border border-white/20"
                        style={{
                            boxShadow:
                                '0 4px 15px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
                        }}
                    >
                        Annuler
                    </button>
                    <button
                        onClick={onConfirm}
                        className="flex-1 rounded-xl bg-red-500/30 backdrop-blur-sm px-6 py-3 text-base font-semibold text-white transition-all hover:bg-red-500/40 hover:scale-105 border-2 border-red-500/80"
                        style={{
                            boxShadow:
                                '0 4px 20px rgba(239, 68, 68, 0.6), 0 0 30px rgba(239, 68, 68, 0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
                        }}
                    >
                        Confirmer
                    </button>
                </div>
            </div>
        </div>
    );

    return createPortal(modalContent, document.body);
}

