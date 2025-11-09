import type { SpotifyTrack, SpotifyPlaylist, SpotifyUser, SpotifyApiError } from '../types/spotify';

class SpotifyService {
    private token: string;
    private baseUrl: string = 'https://api.spotify.com/v1';

    constructor(token: string) {
        this.token = token;
    }

    private async fetchWebApi(endpoint: string, method: string = 'GET', body?: any): Promise<any> {
        const res = await fetch(`${this.baseUrl}/${endpoint}`, {
            headers: {
                'Authorization': `Bearer ${this.token}`,
                'Content-Type': 'application/json',
            },
            method,
            body: body ? JSON.stringify(body) : undefined,
        });

        if (!res.ok) {
            const error: SpotifyApiError = await res.json();
            throw new Error(`Spotify API Error: ${error.error.message}`);
        }

        return await res.json();
    }

    async getTopTracks(limit: number = 20, timeRange: string = 'medium_term'): Promise<SpotifyTrack[]> {
        try {
            const data = await this.fetchWebApi(
                `me/top/tracks?time_range=${timeRange}&limit=${limit}`,
                'GET'
            );
            return data.items as SpotifyTrack[];
        } catch (error) {
            console.error('Error fetching top tracks:', error);
            return [];
        }
    }

    async getTopArtists(limit: number = 20, timeRange: string = 'medium_term'): Promise<any[]> {
        try {
            const data = await this.fetchWebApi(
                `me/top/artists?time_range=${timeRange}&limit=${limit}`,
                'GET'
            );
            return data.items;
        } catch (error) {
            console.error('Error fetching top artists:', error);
            return [];
        }
    }

    async getCurrentUser(): Promise<SpotifyUser | null> {
        try {
            return await this.fetchWebApi('me', 'GET');
        } catch (error) {
            console.error('Error fetching current user:', error);
            return null;
        }
    }

    async createPlaylist(name: string, description: string, isPublic: boolean = false): Promise<SpotifyPlaylist | null> {
        try {
            const user = await this.getCurrentUser();
            if (!user) return null;

            const playlist = await this.fetchWebApi(
                `users/${user.id}/playlists`,
                'POST',
                {
                    name,
                    description,
                    public: isPublic,
                }
            );

            return playlist;
        } catch (error) {
            console.error('Error creating playlist:', error);
            return null;
        }
    }

    async addTracksToPlaylist(playlistId: string, trackUris: string[]): Promise<boolean> {
        try {
            await this.fetchWebApi(
                `playlists/${playlistId}/tracks`,
                'POST',
                {
                    uris: trackUris,
                }
            );
            return true;
        } catch (error) {
            console.error('Error adding tracks to playlist:', error);
            return false;
        }
    }

    async searchTracks(query: string, limit: number = 10): Promise<SpotifyTrack[]> {
        try {
            const data = await this.fetchWebApi(
                `search?q=${encodeURIComponent(query)}&type=track&limit=${limit}`,
                'GET'
            );
            return data.tracks.items as SpotifyTrack[];
        } catch (error) {
            console.error('Error searching tracks:', error);
            return [];
        }
    }

    async getTrack(trackId: string): Promise<SpotifyTrack | null> {
        try {
            return await this.fetchWebApi(`tracks/${trackId}`, 'GET');
        } catch (error) {
            console.error('Error fetching track:', error);
            return null;
        }
    }

    async getRecommendations(trackIds: string[], limit: number = 10): Promise<SpotifyTrack[]> {
        try {
            const seedTracks = trackIds.slice(0, 5).join(',');
            const data = await this.fetchWebApi(
                `recommendations?seed_tracks=${seedTracks}&limit=${limit}`,
                'GET'
            );
            return data.tracks as SpotifyTrack[];
        } catch (error) {
            console.error('Error fetching recommendations:', error);
            return [];
        }
    }

    async getRecentlyPlayed(limit: number = 20): Promise<SpotifyTrack[]> {
        try {
            const data = await this.fetchWebApi(
                `me/player/recently-played?limit=${limit}`,
                'GET'
            );
            return data.items.map((item: any) => item.track) as SpotifyTrack[];
        } catch (error) {
            console.error('Error fetching recently played:', error);
            return [];
        }
    }

    async getUserPlaylists(limit: number = 20): Promise<SpotifyPlaylist[]> {
        try {
            const data = await this.fetchWebApi(
                `me/playlists?limit=${limit}`,
                'GET'
            );
            return data.items as SpotifyPlaylist[];
        } catch (error) {
            console.error('Error fetching user playlists:', error);
            return [];
        }
    }

    async getPlaylistTracks(playlistId: string): Promise<SpotifyTrack[]> {
        try {
            const data = await this.fetchWebApi(
                `playlists/${playlistId}/tracks`,
                'GET'
            );
            return data.items.map((item: any) => item.track) as SpotifyTrack[];
        } catch (error) {
            console.error('Error fetching playlist tracks:', error);
            return [];
        }
    }

    getTrackUrl(trackId: string): string {
        return `https://open.spotify.com/track/${trackId}`;
    }

    getArtistUrl(artistId: string): string {
        return `https://open.spotify.com/artist/${artistId}`;
    }

    getPlaylistUrl(playlistId: string): string {
        return `https://open.spotify.com/playlist/${playlistId}`;
    }

    formatDuration(milliseconds: number): string {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    getBestImage(images: any[], size: 'small' | 'medium' | 'large' = 'medium'): string {
        if (!images || images.length === 0) {
            return 'https://via.placeholder.com/300x300/1a1a1a/f59e0b?text=No+Image';
        }

        const sortedImages = images.sort((a, b) => b.width - a.width);

        switch (size) {
            case 'small':
                return sortedImages.find(img => img.width <= 150)?.url || sortedImages[sortedImages.length - 1].url;
            case 'medium':
                return sortedImages.find(img => img.width <= 300)?.url || sortedImages[Math.floor(sortedImages.length / 2)]?.url;
            case 'large':
                return sortedImages[0].url;
            default:
                return sortedImages[0].url;
        }
    }
}

export default SpotifyService;