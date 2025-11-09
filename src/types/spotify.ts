export interface SpotifyTrack {
    id: string;
    name: string;
    artists: SpotifyArtist[];
    album: SpotifyAlbum;
    duration_ms: number;
    preview_url: string | null;
    uri: string;
    external_urls: {
        spotify: string;
    };
}

export interface SpotifyArtist {
    id: string;
    name: string;
    external_urls: {
        spotify: string;
    };
}

export interface SpotifyAlbum {
    id: string;
    name: string;
    images: SpotifyImage[];
    external_urls: {
        spotify: string;
    };
}

export interface SpotifyImage {
    url: string;
    height: number;
    width: number;
}

export interface SpotifyPlaylist {
    id: string;
    name: string;
    description: string;
    public: boolean;
    external_urls: {
        spotify: string;
    };
}

export interface SpotifyUser {
    id: string;
    display_name: string;
    external_urls: {
        spotify: string;
    };
}

export interface SpotifyApiError {
    error: {
        status: number;
        message: string;
    };
}