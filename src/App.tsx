import React, { useState, useEffect, useRef } from 'react';
import SpotifyService from './services/spotify';
import type { SpotifyTrack } from './types/spotify';
import Player from './components/Player';
import TrackList from './components/TrackList';
import SearchBar from './components/SearchBar';
import PlaylistManager from './components/PlaylistManager';

const TOKEN = 'BQDnJymc5NA1o437Uhm8WjuI6E5Ga3UphuXPNXPSwtKC2grmItv4Bw8pNrPd40ty2r7VjKrvQTZLaQ5UCFK5dpcX8P3SDKZzOI7uHnWPj4ZxFw_ok-2t5G0T_TCxz36DV_bgy_tJYcqXTFufQIe-4rUsHBZ1AlOghsTHVPdrqjmBULf4EZ7I4Tr9olS01WxUQtUxocB-QashYqEMndg4d1TWu__P3fHMHbZt_JSjOtewgh25pN5gf-zacI1m7iRenla4Sw3hZ9vVA-1IcZyEBs7qfhUMbRYbjezLQ6KFxGo9xsEdn2ZoKIGobWYGe1NFOh4T';

function App() {
  const [spotifyService] = useState(new SpotifyService(TOKEN));
  const [currentTrack, setCurrentTrack] = useState<SpotifyTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [topTracks, setTopTracks] = useState<SpotifyTrack[]>([]);
  const [searchResults, setSearchResults] = useState<SpotifyTrack[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      setLoading(true);
      
      // Get current user
      const currentUser = await spotifyService.getCurrentUser();
      setUser(currentUser);

      // Get top tracks
      const tracks = await spotifyService.getTopTracks(20);
      setTopTracks(tracks);

      // Set first track as current
      if (tracks.length > 0) {
        setCurrentTrack(tracks[0]);
      }

    } catch (error) {
      console.error('Error initializing app:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlayPause = () => {
    if (!currentTrack) return;

    if (currentTrack.preview_url) {
      if (!audioRef.current) {
        audioRef.current = new Audio(currentTrack.preview_url);
        audioRef.current.volume = 0.5;
      }

      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(console.error);
      }
    }

    setIsPlaying(!isPlaying);
  };

  const handleTrackSelect = (track: SpotifyTrack) => {
    setCurrentTrack(track);
    setIsPlaying(false);
    
    // Reset audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  };

  const handleSearchResults = (tracks: SpotifyTrack[]) => {
    setSearchResults(tracks);
    setShowSearch(tracks.length > 0);
  };

  const handleClearSearch = () => {
    setSearchResults([]);
    setShowSearch(false);
  };

  const handleSeek = (position: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = position / 1000;
    }
  };

  const handleVolumeChange = (volume: number) => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  };

  const handleNext = () => {
    if (!currentTrack) return;
    
    const currentTracks = showSearch ? searchResults : topTracks;
    const currentIndex = currentTracks.findIndex(track => track.id === currentTrack.id);
    const nextIndex = (currentIndex + 1) % currentTracks.length;
    
    handleTrackSelect(currentTracks[nextIndex]);
  };

  const handlePrevious = () => {
    if (!currentTrack) return;
    
    const currentTracks = showSearch ? searchResults : topTracks;
    const currentIndex = currentTracks.findIndex(track => track.id === currentTrack.id);
    const prevIndex = currentIndex === 0 ? currentTracks.length - 1 : currentIndex - 1;
    
    handleTrackSelect(currentTracks[prevIndex]);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-primary-dark flex items-center justify-center">
        <div className="text-center">
          <div className="loading-spinner w-12 h-12 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading your music...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-dark">
      {/* Header */}
      <header className="glass-nav px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="font-display text-2xl font-bold gradient-text">React Music</h1>
            {user && (
              <div className="text-sm text-gray-400">
                Welcome, {user.display_name}
              </div>
            )}
          </div>
          
          <SearchBar
            spotifyService={spotifyService}
            onSearchResults={handleSearchResults}
            onClear={handleClearSearch}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="px-6 py-8">
        <div className="max-w-7xl mx-auto">
          
          {/* Welcome Section */}
          {!showSearch && topTracks.length > 0 && (
            <div className="mb-12 fade-in">
              <h2 className="font-display text-4xl font-bold gradient-text mb-4">
                Your Top Tracks
              </h2>
              <p className="text-gray-400 mb-8">
                Based on your listening history on Spotify
              </p>
            </div>
          )}

          {/* Search Results Section */}
          {showSearch && searchResults.length > 0 && (
            <div className="mb-12 fade-in">
              <h2 className="font-display text-4xl font-bold gradient-text mb-4">
                Search Results
              </h2>
              <p className="text-gray-400 mb-8">
                Found {searchResults.length} tracks
              </p>
            </div>
          )}

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Player Section */}
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <Player
                  currentTrack={currentTrack}
                  isPlaying={isPlaying}
                  onPlayPause={handlePlayPause}
                  onNext={handleNext}
                  onPrevious={handlePrevious}
                  onSeek={handleSeek}
                  onVolumeChange={handleVolumeChange}
                />
              </div>
            </div>

            {/* Track Lists Section */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Top Tracks */}
              {!showSearch && topTracks.length > 0 && (
                <TrackList
                  tracks={topTracks}
                  currentTrack={currentTrack}
                  onTrackSelect={handleTrackSelect}
                  title="Your Top 20 Tracks"
                />
              )}

              {/* Search Results */}
              {showSearch && searchResults.length > 0 && (
                <TrackList
                  tracks={searchResults}
                  currentTrack={currentTrack}
                  onTrackSelect={handleTrackSelect}
                  title="Search Results"
                />
              )}

              {/* Quick Actions */}
              <div className="music-card p-6">
                <h3 className="font-display text-xl font-bold gradient-text mb-4">
                  Quick Actions
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => {
                      if (currentTrack) {
                        window.open(currentTrack.external_urls.spotify, '_blank');
                      }
                    }}
                    className="bg-secondary-dark border border-accent-amber/30 rounded-lg p-4 hover:border-accent-amber transition-colors text-center"
                  >
                    <svg className="w-6 h-6 mx-auto mb-2 text-accent-amber" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.94-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                    </svg>
                    <span className="text-sm font-semibold">Open in Spotify</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      if (topTracks.length > 0) {
                        const randomTrack = topTracks[Math.floor(Math.random() * topTracks.length)];
                        handleTrackSelect(randomTrack);
                      }
                    }}
                    className="bg-secondary-dark border border-accent-amber/30 rounded-lg p-4 hover:border-accent-amber transition-colors text-center"
                  >
                    <svg className="w-6 h-6 mx-auto mb-2 text-accent-amber" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M14 12l-4-4v8z"/>
                    </svg>
                    <span className="text-sm font-semibold">Random Track</span>
                  </button>
                </div>
              </div>

              {/* Playlist Manager */}
              <PlaylistManager
                spotifyService={spotifyService}
                currentTrack={currentTrack}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 py-8 px-6 mt-20">
        <div className="max-w-7xl mx-auto text-center">
          <div className="font-display text-xl font-bold gradient-text mb-2">
            React Music App
          </div>
          <p className="text-gray-400 text-sm mb-4">
            Minimal music streaming with Spotify integration
          </p>
          <div className="text-xs text-gray-500">
            Built with React, TypeScript, and Tailwind CSS
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;