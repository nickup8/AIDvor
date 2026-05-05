// resources/js/Context/PlayerContext.tsx
import React, {
    createContext,
    useState,
    useRef,
    useEffect,
    useContext,
} from 'react';

interface Track {
    id: number;
    title: string;
    artist: string;
    audio_url: string;
    cover_url: string;
    duration: string;
}

const PlayerContext = createContext<any>(null);

export const PlayerProvider = ({ children }: { children: React.ReactNode }) => {
    const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // Функция для запуска трека
    const playTrack = (track: Track) => {
        if (currentTrack?.id === track.id) {
            togglePlay();
        } else {
            setCurrentTrack(track);
            setIsPlaying(true);
            if (audioRef.current) {
                audioRef.current.src = track.audio_url;
                audioRef.current.play();
            }
        }
    };

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    // Обновление прогресса
    const onTimeUpdate = () => {
        if (audioRef.current) {
            const pct =
                (audioRef.current.currentTime / audioRef.current.duration) *
                100;
            setProgress(pct);
        }
    };

    return (
        <PlayerContext.Provider
            value={{ currentTrack, isPlaying, progress, playTrack, togglePlay }}
        >
            {children}
            <audio
                ref={audioRef}
                onTimeUpdate={onTimeUpdate}
                onEnded={() => setIsPlaying(false)}
            />
        </PlayerContext.Provider>
    );
};

export const usePlayer = () => useContext(PlayerContext);
