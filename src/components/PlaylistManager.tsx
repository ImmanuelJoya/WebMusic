import React, { useState, useEffect } from 'react';
import SpotifyService from '../services/spotify';
import type { SpotifyPlaylist, SpotifyTrack } from '../types/spotify';

interface PlaylistManagerProps {
    spotifyService: SpotifyService;
    currentTrack: SpotifyTrack | null;
}

const PlaylistManager: React.FC<PlaylistManagerProps> = ({
    spotifyService,
    currentTrack,
}) => {
    const [playlists, setPlaylists] = useState<SpotifyPlaylist[]>([]);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newPlaylistName, setNewPlaylistName] = useState('');
    const [newPlaylistDescription, setNewPlaylistDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [selectedPlaylist, setSelectedPlaylist] = useState<string | null>(null);

    useEffect(() => {
        loadPlaylists();
    }, []);

    const loadPlaylists = async () => {
        setLoading(true);
        try {
            const userPlaylists = await spotifyService.getUserPlaylists();
            setPlaylists(userPlaylists);
        } catch (error) {
            console.error('Error loading playlists:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreatePlaylist = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPlaylistName.trim()) return;

        try {
            const newPlaylist = await spotifyService.createPlaylist(
                newPlaylistName,
                newPlaylistDescription
            );

            if (newPlaylist) {
                setPlaylists([newPlaylist, ...playlists]);
                setNewPlaylistName('');
                setNewPlaylistDescription('');
                setShowCreateForm(false);
                showNotification('Playlist created successfully!');
            }
        } catch (error) {
            console.error('Error creating playlist:', error);
            showNotification('Failed to create playlist');
        }
    };

    const handleAddToPlaylist = async (playlistId: string) => {
        if (!currentTrack) return;

        try {
            const success = await spotifyService.addTracksToPlaylist(playlistId, [
                currentTrack.uri,
            ]);

            if (success) {
                showNotification(`Added to playlist!`);
                setSelectedPlaylist(null);
            } else {
                showNotification('Failed to add track to playlist');
            }
        } catch (error) {
            console.error('Error adding to playlist:', error);
            showNotification('Failed to add track to playlist');
        }
    };

    const showNotification = (message: string) => {
        const notification = document.createElement('div');
        notification.className =
            'fixed top-24 right-6 bg-accent-amber text-primary-dark px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300';
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);

        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    };

    return (
        <div className="music-card p-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-display text-xl font-bold gradient-text">My Playlists</h3>
                <button
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    className="bg-accent-amber text-primary-dark px-4 py-2 rounded-full font-semibold hover:bg-accent-sage transition-colors"
                >
                    {showCreateForm ? 'Cancel' : 'New Playlist'}
                </button>
            </div>

            {/* Create Playlist Form */}
            {showCreateForm && (
                <form onSubmit={handleCreatePlaylist} className="mb-6 p-4 bg-secondary-dark/50 rounded-lg">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold mb-2">Playlist Name</label>
                            <input
                                type="text"
                                value={newPlaylistName}
                                onChange={(e) => setNewPlaylistName(e.target.value)}
                                className="w-full bg-primary-dark border border-accent-amber/30 rounded-lg px-4 py-2 text-text-primary placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-accent-amber"
                                placeholder="My Awesome Playlist"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-2">Description</label>
                            <textarea
                                value={newPlaylistDescription}
                                onChange={(e) => setNewPlaylistDescription(e.target.value)}
                                className="w-full bg-primary-dark border border-accent-amber/30 rounded-lg px-4 py-2 text-text-primary placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-accent-amber h-20 resize-none"
                                placeholder="Playlist description..."
                            />
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-accent-amber text-primary-dark py-2 rounded-lg font-semibold hover:bg-accent-sage transition-colors"
                        >
                            Create Playlist
                        </button>
                    </div>
                </form>
            )}

            {/* Add to Playlist Section */}
            {currentTrack && (
                <div className="mb-6 p-4 bg-accent-amber/10 rounded-lg border border-accent-amber/20">
                    <h4 className="font-semibold mb-3">Add Current Track to Playlist</h4>
                    <p className="text-sm text-gray-400 mb-3 truncate">
                        {currentTrack.name} by {currentTrack.artists.map(artist => artist.name).join(', ')}
                    </p>

                    {playlists.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {playlists.slice(0, 5).map((playlist) => (
                                <button
                                    key={playlist.id}
                                    onClick={() => handleAddToPlaylist(playlist.id)}
                                    className="bg-secondary-dark border border-accent-amber/30 px-3 py-2 rounded-lg text-sm hover:border-accent-amber transition-colors"
                                >
                                    {playlist.name}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-400">No playlists available. Create one above!</p>
                    )}
                </div>
            )}

            {/* Playlists List */}
            {loading ? (
                <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="flex items-center space-x-4">
                            <div className="w-16 h-16 bg-gray-700 rounded animate-pulse"></div>
                            <div className="flex-1">
                                <div className="h-4 bg-gray-700 rounded w-3/4 mb-2 animate-pulse"></div>
                                <div className="h-3 bg-gray-700 rounded w-1/2 animate-pulse"></div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : playlists.length > 0 ? (
                <div className="space-y-3">
                    {playlists.map((playlist) => (
                        <div
                            key={playlist.id}
                            className="flex items-center space-x-4 p-3 rounded-lg hover:bg-secondary-dark/50 transition-colors cursor-pointer"
                            onClick={() => window.open(playlist.external_urls.spotify, '_blank')}
                        >
                            <div className="w-16 h-16 bg-gradient-to-br from-accent-amber to-accent-sage rounded-lg flex items-center justify-center">
                                <svg className="w-8 h-8 text-primary-dark" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18c-.31-.11-.65-.18-1-.18-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3V8h3V6h-5z" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <h4 className="font-semibold truncate">{playlist.name}</h4>
                                <p className="text-sm text-gray-400 truncate">{playlist.description || 'No description'}</p>
                            </div>
                            <div className="text-xs text-gray-500">
                                {playlist.public ? 'Public' : 'Private'}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-8 text-gray-400">
                    <p>No playlists found</p>
                    <p className="text-sm mt-1">Create your first playlist to get started!</p>
                </div>
            )}
        </div>
    );
};

export default PlaylistManager;