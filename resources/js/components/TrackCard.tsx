// resources/js/Components/TrackCard.tsx
import React from 'react';
import { usePlayer } from '@/Context/PlayerContext';

export default function TrackCard({ track }: { track: any }) {
    const { playTrack, currentTrack, isPlaying } = usePlayer();
    const isThisPlaying = currentTrack?.id === track.id && isPlaying;

    return (
        <div className="track-card group relative overflow-hidden rounded-sm border border-white/5 bg-white/[0.02]">
            <div className="relative aspect-square overflow-hidden">
                <img
                    src={track.cover_url}
                    alt={track.title}
                    className="track-cover h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="track-overlay absolute inset-0 flex items-center justify-center gap-3 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                        onClick={() => playTrack(track)}
                        className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-black transition-colors hover:bg-sky-400"
                    >
                        {isThisPlaying ? (
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 16 16"
                                fill="none"
                            >
                                <rect
                                    x="3"
                                    y="2"
                                    width="3"
                                    height="12"
                                    fill="currentColor"
                                />
                                <rect
                                    x="10"
                                    y="2"
                                    width="3"
                                    height="12"
                                    fill="currentColor"
                                />
                            </svg>
                        ) : (
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 16 16"
                                fill="none"
                            >
                                <path
                                    d="M4 2L14 8L4 14V2Z"
                                    fill="currentColor"
                                />
                            </svg>
                        )}
                    </button>
                </div>
            </div>
            <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        <h3 className="truncate font-mono text-sm text-white/80">
                            {track.title}
                        </h3>
                        <p className="mt-0.5 font-mono text-[10px] text-white/30">
                            {track.artist}
                        </p>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-white/20">
                        {track.duration}
                    </span>
                </div>
                <button className="w-full rounded-sm border border-white/5 bg-white/5 py-2.5 text-center font-mono text-xs text-white/50 transition-all hover:border-white hover:bg-white hover:text-black">
                    СКАЧАТЬ
                </button>
            </div>
        </div>
    );
}
