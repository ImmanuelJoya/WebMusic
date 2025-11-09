import React, { useState, useEffect } from 'react';
import SpotifyService from '../services/spotify';
import type { SpotifyTrack } from '../types/spotify';

interface SearchBarProps {
    spotifyService: SpotifyService;
    onSearchResults: (tracks: SpotifyTrack[]) => void;
    onClear: () => void;
}

const SearchBar: React.FC<SearchBarProps> = ({
    spotifyService,
    onSearchResults,
    onClear,
}) => {
    const [query, setQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        if (query.length < 2) {
            onClear();
            return;
        }

        const timeoutId = setTimeout(() => {
            performSearch();
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [query]);

    const performSearch = async () => {
        setIsSearching(true);
        try {
            const results = await spotifyService.searchTracks(query, 10);
            onSearchResults(results);
        } catch (error) {
            console.error('Search error:', error);
            onSearchResults([]);
        } finally {
            setIsSearching(false);
        }
    };

    return (
        <div className="relative">
            <div className="relative">
                <input
                    type="text"
                    placeholder="Search for tracks, artists, albums..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full bg-secondary-dark border border-accent-amber/20 rounded-full px-6 py-3 pl-12 text-text-primary placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-accent-amber focus:border-transparent"
                />

                {/* Search Icon */}
                <svg
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                </svg>

                {/* Clear Button */}
                {query && (
                    <button
                        onClick={() => setQuery('')}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-text-primary transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                )}

                {/* Loading Spinner */}
                {isSearching && (
                    <div className="absolute right-12 top-1/2 transform -translate-y-1/2">
                        <div className="loading-spinner w-4 h-4"></div>
                    </div>
                )}
            </div>

            {/* Search Suggestions (could be expanded) */}
            {query && query.length >= 2 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-secondary-dark border border-accent-amber/20 rounded-lg shadow-lg z-50">
                    <div className="p-4 text-sm text-gray-400">
                        {isSearching ? 'Searching...' : `Results for "${query}"`}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SearchBar;