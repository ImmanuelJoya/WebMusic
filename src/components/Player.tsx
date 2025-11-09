import React, { useState, useEffect, useRef } from 'react';
import type { SpotifyTrack } from '../types/spotify';

interface PlayerProps {
    currentTrack: SpotifyTrack | null;
    isPlaying: boolean;
    onPlayPause: () => void;
    onNext: () => void;
    onPrevious: () => void;
    onSeek: (position: number) => void;
    onVolumeChange: (volume: number) => void;
}

const Player: React.FC<PlayerProps> = ({
    currentTrack,
    isPlaying,
    onPlayPause,
    onNext,
    onPrevious,
    onSeek,
    onVolumeChange,
}) => {
    const [progress, setProgress] = useState(0);
    const [volume, setVolume] = useState(75);
    const [currentTime, setCurrentTime] = useState(0);
    const progressRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (currentTrack) {
            setProgress(0);
            setCurrentTime(0);
        }
    }, [currentTrack]);

    const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!progressRef.current || !currentTrack) return;

        const rect = progressRef.current.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const percentage = clickX / rect.width;
        const newPosition = percentage * currentTrack.duration_ms;

        setProgress(percentage * 100);
        onSeek(newPosition);
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVolume = parseInt(e.target.value);
        setVolume(newVolume);
        onVolumeChange(newVolume / 100);
    };

    const formatTime = (ms: number): string => {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    if (!currentTrack) {
        return (
            <div className="player-container p-8 text-center">
                <div className="w-64 h-64 bg-gray-700 rounded-xl mx-auto mb-6 flex items-center justify-center">
                    <svg className="w-16 h-16 text-gray-500" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
                    </svg>
                </div>
                <h3 className="font-display text-xl font-bold mb-2">No Track Selected</h3>
                <p className="text-gray-400">Choose a track to start listening</p>
            </div>
        );
    }

    return (
        <div className="player-container p-8">
            {/* Album Art */}
            <div className="mb-8">
                <img
                    src={currentTrack.album.images[0]?.url || 'https://via.placeholder.com/300x300/1a1a1a/f59e0b?text=No+Cover'}
                    alt={currentTrack.album.name}
                    className="w-64 h-64 rounded-xl object-cover mx-auto shadow-2xl"
                />
            </div>

            {/* Track Info */}
            <div className="text-center mb-8">
                <h3 className="font-display text-2xl font-bold mb-2">{currentTrack.name}</h3>
                <p className="text-gray-400 text-lg mb-1">
                    {currentTrack.artists.map(artist => artist.name).join(', ')}
                </p>
                <p className="text-gray-500">{currentTrack.album.name}</p>
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
                <div
                    ref={progressRef}
                    className="progress-container mb-2"
                    onClick={handleProgressClick}
                >
                    <div
                        className="progress-bar"
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <div className="flex justify-between text-sm text-gray-400 font-mono">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(currentTrack.duration_ms)}</span>
                </div>
            </div>

            {/* Player Controls */}
            <div className="flex items-center justify-center space-x-4 mb-6">
                <button
                    className="control-btn w-12 h-12 flex items-center justify-center"
                    onClick={onPrevious}
                >
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
                    </svg>
                </button>

                <button
                    className="control-btn w-16 h-16 flex items-center justify-center active"
                    onClick={onPlayPause}
                >
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                        {isPlaying ? (
                            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                        ) : (
                            <path d="M8 5v14l11-7z" />
                        )}
                    </svg>
                </button>

                <button
                    className="control-btn w-12 h-12 flex items-center justify-center"
                    onClick={onNext}
                >
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                    </svg>
                </button>
            </div>

            {/* Volume Control */}
            <div className="flex items-center space-x-3">
                <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                </svg>
                <input
                    type="range"
                    className="flex-1"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={handleVolumeChange}
                />
                <span className="text-sm text-gray-400 font-mono w-10">{volume}</span>
            </div>

            {/* External Link */}
            <div className="mt-6 text-center">
                <a
                    href={currentTrack.external_urls.spotify}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent-amber hover:text-accent-sage transition-colors text-sm"
                >
                    Open in Spotify
                </a>
            </div>
        </div>
    );
};

export default Player;