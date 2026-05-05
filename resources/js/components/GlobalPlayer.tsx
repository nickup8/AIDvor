import React from 'react';
import { usePlayer } from '@/Context/PlayerContext';
import { Play, Pause } from 'lucide-react';

export default function GlobalPlayer() {
    const { currentTrack, isPlaying, togglePlay, progress } = usePlayer();

    if (!currentTrack) return null;

    return (
        <div className="/* Светлая тема */ /* Темная тема */ fixed right-0 bottom-0 left-0 z-50 border-t border-slate-200 bg-slate-50/95 text-slate-900 backdrop-blur-xl transition-all duration-300 dark:border-white/5 dark:bg-card/95 dark:text-white">
            {/* Прогресс-бар */}
            <div className="h-1 w-full bg-slate-200 dark:bg-white/10">
                <div
                    className="h-full bg-brand transition-all duration-300"
                    style={{ width: `${progress}%` }}
                />
            </div>

            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
                <div className="flex min-w-0 items-center gap-4">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded bg-slate-200 dark:bg-white/10">
                        {currentTrack.cover && (
                            <img
                                src={currentTrack.cover}
                                alt=""
                                className="h-full w-full object-cover"
                            />
                        )}
                    </div>
                    <div className="min-w-0">
                        <p className="truncate font-mono text-xs font-bold">
                            {currentTrack.title}
                        </p>
                        <p className="truncate font-mono text-[10px] opacity-60">
                            {currentTrack.artist}
                        </p>
                    </div>
                </div>

                {/* Кнопка управления (Инверсия цветов) */}
                <button
                    onClick={togglePlay}
                    className="/* В светлой теме - темная кнопка, в темной - светлая */ dark:text-dark flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white transition-transform hover:scale-105 dark:bg-white"
                >
                    {isPlaying ? (
                        <Pause size={18} fill="currentColor" />
                    ) : (
                        <Play size={18} fill="currentColor" className="ml-1" />
                    )}
                </button>
            </div>
        </div>
    );
}
