import React from 'react';
import type { SpotifyTrack } from '../types/spotify';

interface TrackListProps {
    tracks: SpotifyTrack[];
    currentTrack: SpotifyTrack | null;
    onTrackSelect: (track: SpotifyTrack) => void;
    title?: string;
    loading?: boolean;
}

const TrackList: React.FC<TrackListProps> = ({
    tracks,
    currentTrack,
    onTrackSelect,
    title = 'Tracks',
    loading = false,
}) => {
    if (loading) {
        return (
            <div className="music-card p-6">
                <h3 className="font-display text-xl font-bold gradient-text mb-4">{title}</h3>
                <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gray-700 rounded animate-pulse"></div>
                            <div className="flex-1">
                                <div className="h-4 bg-gray-700 rounded w-3/4 mb-2 animate-pulse"></div>
                                <div className="h-3 bg-gray-700 rounded w-1/2 animate-pulse"></div>
                            </div>
                            <div className="h-3 bg-gray-700 rounded w-12 animate-pulse"></div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (tracks.length === 0) {
        return (
            <div className="music-card p-6 text-center">
                <h3 className="font-display text-xl font-bold gradient-text mb-4">{title}</h3>
                <p className="text-gray-400">No tracks found</p>
            </div>
        );
    }

    return (
        <div className="music-card p-6">
            <h3 className="font-display text-xl font-bold gradient-text mb-4">{title}</h3>
            <div className="space-y-2">
                {tracks.map((track) => (
                    <div
                        key={track.id}
                        className={`track-item p-4 flex items-center ${currentTrack?.id === track.id ? 'playing' : ''
                            }`}
                        onClick={() => onTrackSelect(track)}
                    >
                        {/* Track Number or Play Icon */}
                        <div className="w-8 text-center mr-4">
                            {currentTrack?.id === track.id ? (
                                <svg className="w-5 h-5 text-accent-amber" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                            ) : (
                                <span className="text-gray-400 text-sm font-mono">{tracks.indexOf(track) + 1}</span>
                            )}
                        </div>

                        {/* Album Art */}
                        <img
                            src={track.album.images[2]?.url || track.album.images[1]?.url || track.album.images[0]?.url || 'https://via.placeholder.com/40x40/1a1a1a/f59e0b?text=A'}
                            alt={track.album.name}
                            className="w-12 h-12 rounded object-cover mr-4"
                        />

                        {/* Track Info */}
                        <div className="flex-1 min-w-0">
                            <div className="font-semibold truncate">{track.name}</div>
                            <div className="text-sm text-gray-400 truncate">
                                {track.artists.map(artist => artist.name).join(', ')}
                            </div>
                        </div>

                        {/* Duration */}
                        <div className="text-sm text-gray-400 font-mono ml-4">
                            {formatDuration(track.duration_ms)}
                        </div>

                        {/* External Link */}
                        <a
                            href={track.external_urls.spotify}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-4 text-gray-400 hover:text-accent-amber transition-colors"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.94-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                            </svg>
                        </a>
                    </div>
                ))}
            </div>
        </div>
    );
};

function formatDuration(milliseconds: number): string {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

export default TrackList;