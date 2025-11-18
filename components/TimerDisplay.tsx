'use client';

import { useGameStore } from '@/store/gameStore';
import { useEffect } from 'react';

export default function TimerDisplay() {
    const { currentTime, isRunning, activeZone, settings, tick, initialPlayerWithHand, zoneOrientations } = useGameStore();

    useEffect(() => {
        if (!isRunning) return;

        let animationFrameId: number;
        let lastTime = performance.now();

        const animate = (timestamp: number) => {
            const delta = timestamp - lastTime;
            
            // Tick toutes les ~50ms pour une animation plus fluide
            if (delta >= 50) {
                tick();
                lastTime = timestamp;
            }
            
            animationFrameId = requestAnimationFrame(animate);
        };

        animationFrameId = requestAnimationFrame(animate);

        return () => {
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isRunning]);

    // Zones empilées verticalement (4 en haut, 1 en bas) - style Wii
    const zonesReversed = [...settings.zones].reverse();

    // Fonction pour calculer la hauteur en fonction des points (responsive)
    const getHeightForPoints = (points: number): number => {
        // Mobile: 4 points = 120px, 3 = 100px, 2 = 80px, 1 = 70px
        // Desktop: 4 points = 240px, 3 = 200px, 2 = 160px, 1 = 140px
        if (typeof window !== 'undefined' && window.innerWidth < 768) {
            const heightMap: Record<number, number> = {
                4: 120,
                3: 100,
                2: 80,
                1: 70,
            };
            return heightMap[points] || 80;
        }
        const heightMap: Record<number, number> = {
            4: 240,
            3: 200,
            2: 160,
            1: 140,
        };
        return heightMap[points] || 160;
    };

    // Fonction pour calculer la largeur (responsive)
    const getWidth = (): string => {
        if (typeof window !== 'undefined' && window.innerWidth < 768) {
            return '280px';
        }
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            return '320px';
        }
        return '360px';
    };

    // Fonction pour calculer le pourcentage de vidage pour une zone
    const getFillPercentage = (zone: typeof settings.zones[0]): number => {
        if (currentTime < zone.startTime) return 0; // Zone pas encore commencée
        if (currentTime >= zone.endTime) return 100; // Zone terminée

        const zoneDuration = zone.endTime - zone.startTime;
        const elapsedInZone = currentTime - zone.startTime;
        const percentage = (elapsedInZone / zoneDuration) * 100;
        return Math.min(100, Math.max(0, percentage));
    };

    // Fonction pour déterminer l'orientation d'un bloc selon qui avait la main au début
    const getBlockOrientation = (zoneId: number, pointsValue: number): 'A' | 'B' | null => {
        // Si la zone a une orientation fixe (après mauvaise réponse), l'utiliser
        if (zoneOrientations[zoneId]) {
            return zoneOrientations[zoneId];
        }
        
        // Sinon, utiliser le joueur qui avait la main au début de la question
        if (!initialPlayerWithHand) return null;
        
        const isEven = pointsValue % 2 === 0;
        // Blocs pairs (4, 2) → vers celui qui avait la main au début
        // Blocs impairs (3, 1) → vers l'autre
        if (isEven) {
            return initialPlayerWithHand;
        } else {
            return initialPlayerWithHand === 'A' ? 'B' : 'A';
        }
    };

    // Fonction pour obtenir les styles de transformation selon l'orientation
    const getOrientationStyles = (zoneId: number, pointsValue: number) => {
        const orientation = getBlockOrientation(zoneId, pointsValue);
        if (!orientation) {
            return {
                transform: 'translateX(0)',
            };
        }

        // Translation horizontale uniquement (pas de rotation)
        // A = gauche (-), B = droite (+)
        // Réduire la translation sur mobile
        const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
        const translateX = orientation === 'A' ? (isMobile ? -20 : -40) : (isMobile ? 20 : 40);

        return {
            transform: `translateX(${translateX}px)`,
        };
    };

    return (
        <div className="flex flex-col items-center">
            {/* Zones de points verticales - style Wii */}
            <div className="relative flex flex-col-reverse gap-2">
                {zonesReversed.map((zone) => {
                    const isActive = zone.id === activeZone;
                    const isPast = currentTime >= zone.endTime;
                    const isFuture = currentTime < zone.startTime;
                    const zoneHeight = getHeightForPoints(zone.points);
                    const fillPercentage = getFillPercentage(zone);
                    const orientationStyles = getOrientationStyles(zone.id, zone.points);

                    return (
                        <div
                            key={zone.id}
                            className={`relative flex items-center justify-center rounded-xl border-4 transition-all duration-300 overflow-hidden ${
                                isActive
                                    ? 'scale-[1.05] border-white shadow-[0_0_40px_rgba(255,255,255,0.9)] z-10 animate-glow'
                                    : isPast
                                    ? 'opacity-85 border-gray-400/70'
                                    : isFuture
                                    ? 'opacity-90 border-gray-500/70'
                                    : 'opacity-95 border-gray-300/70'
                            }`}
                            style={{
                                backgroundColor: isActive
                                    ? zone.color
                                    : `${zone.color}${isPast ? 'D9' : 'F2'}`,
                                width: getWidth(),
                                height: `${zoneHeight}px`,
                                boxShadow: isActive
                                    ? `inset 0 0 30px rgba(255,255,255,0.3), 0 4px 15px rgba(0,0,0,0.4)`
                                    : 'inset 0 0 15px rgba(0,0,0,0.3), 0 2px 8px rgba(0,0,0,0.2)',
                                ...orientationStyles,
                                transition: 'transform 250ms ease-out, opacity 300ms, box-shadow 300ms',
                            }}
                        >
                            {/* Animation de vidage - rideau qui descend */}
                            {!isFuture && (
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        background: `linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.75) 30%, rgba(0,0,0,0.65) 60%, rgba(0,0,0,0.4) 90%, transparent 100%)`,
                                        height: `${fillPercentage}%`,
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        willChange: 'height',
                                    }}
                                />
                            )}

                            {/* Overlay sombre pour zones passées */}
                            {isPast && (
                                <div className="absolute inset-0 bg-black/40 rounded-xl" />
                            )}

                            {/* Points au centre */}
                            <div className="relative z-10 text-center">
                                <div className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black text-white drop-shadow-lg">
                                    {zone.points}
                                </div>
                                <div className="text-xs sm:text-sm md:text-base font-semibold text-white/90 uppercase tracking-wider">
                                    points
                                </div>
                            </div>

                            {/* Indicateur actif - bordure animée */}
                            {isActive && (
                                <div className="absolute inset-0 animate-ping rounded-xl border-4 border-white opacity-30 z-20" />
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
