import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';

interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  coverUrl: string;
  audioUrl: string;
  source: 'internal' | 'sdcard';
  primaryColor?: string;
  secondaryColor?: string;
}

interface MusicPlayerState {
  currentSong: Song | null;
  playlist: Song[];
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isLooping: boolean;
  isShuffling: boolean;
  darkMode: boolean;
  dominantColor: string;
  accentColor: string;
  sleepTimer: number | null; // time remaining in seconds, null if off
}

interface MusicPlayerContextType extends MusicPlayerState {
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  nextSong: () => void;
  previousSong: () => void;
  selectSong: (song: Song) => void;
  toggleLoop: () => void;
  toggleShuffle: () => void;
  toggleDarkMode: () => void;
  setVolume: (volume: number) => void;
  seekTo: (time: number) => void;
  extractColors: (imageUrl: string) => void;
  setSleepTimer: (minutes: number | null) => void;
}

const MusicPlayerContext = createContext<MusicPlayerContextType | undefined>(undefined);

// Mock song data with Material U colors and working audio URLs
const mockSongs: Song[] = [
  {
    id: '1',
    title: 'Summer Vibes',
    artist: 'Ocean Waves',
    album: 'Coastal Dreams',
    duration: 372, // 6:12
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop&crop=center',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    source: 'internal',
    primaryColor: '#6750A4',
    secondaryColor: '#E8DEF8'
  },
  {
    id: '2',
    title: 'Midnight Jazz',
    artist: 'Blue Note Collective',
    album: 'City Lights',
    duration: 430, // 7:10
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=400&fit=crop&crop=center',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    source: 'sdcard',
    primaryColor: '#1976D2',
    secondaryColor: '#BBDEFB'
  },
  {
    id: '3',
    title: 'Electronic Dreams',
    artist: 'Synth Masters',
    album: 'Digital Horizon',
    duration: 345, // 5:45
    coverUrl: 'https://images.unsplash.com/photo-1571974599782-87624638275d?w=400&h=400&fit=crop&crop=center',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    source: 'internal',
    primaryColor: '#FF6B35',
    secondaryColor: '#FFE0D6'
  },
  {
    id: '4',
    title: 'Acoustic Soul',
    artist: 'Folk Harmony',
    album: 'Unplugged Sessions',
    duration: 305, // 5:05
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop&crop=center',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    source: 'sdcard',
    primaryColor: '#4CAF50',
    secondaryColor: '#E8F5E8'
  },
  {
    id: '5',
    title: 'Urban Beats',
    artist: 'Street Symphony',
    album: 'City Pulse',
    duration: 350, // 5:50
    coverUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop&crop=center',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    source: 'internal',
    primaryColor: '#E91E63',
    secondaryColor: '#FCE4EC'
  }
];

// Helper to load state
const loadState = () => {
  try {
    const saved = localStorage.getItem('musicPlayerState');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load state', e);
  }
  return null;
};

export function MusicPlayerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<MusicPlayerState>(() => {
    const savedState = loadState();
    const initialSong = savedState?.currentSongId
        ? mockSongs.find(s => s.id === savedState.currentSongId) || mockSongs[0]
        : mockSongs[0];

    return {
      currentSong: initialSong,
      playlist: mockSongs,
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      volume: savedState?.volume ?? 0.7,
      isLooping: savedState?.isLooping ?? false,
      isShuffling: savedState?.isShuffling ?? false,
      darkMode: savedState?.darkMode ?? false,
      dominantColor: initialSong.primaryColor || '#6750A4',
      accentColor: initialSong.secondaryColor || '#E8DEF8',
      sleepTimer: null
    };
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Helper to play next song logic inside effect
  const playNextSong = useCallback(() => {
      setState(prev => {
        const currentIndex = prev.playlist.findIndex(s => s.id === prev.currentSong?.id);
        let nextIndex;
        if (prev.isShuffling) {
          nextIndex = Math.floor(Math.random() * prev.playlist.length);
        } else {
          nextIndex = (currentIndex + 1) % prev.playlist.length;
        }

        const nextSong = prev.playlist[nextIndex];
        return {
          ...prev,
          currentSong: nextSong,
          currentTime: 0,
          dominantColor: nextSong.primaryColor || '#6750A4',
          accentColor: nextSong.secondaryColor || '#E8DEF8'
        };
      });
  }, []);

  // Initialize Audio
  useEffect(() => {
    audioRef.current = new Audio();
    audioRef.current.volume = state.volume;

    const audio = audioRef.current;

    const handleTimeUpdate = () => {
      setState(prev => ({ ...prev, currentTime: audio.currentTime }));
    };

    const handleLoadedMetadata = () => {
      setState(prev => ({ ...prev, duration: audio.duration }));
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.pause();
    };
  }, []); // Only run once on mount

  // Sleep Timer Logic
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (state.sleepTimer !== null && state.sleepTimer > 0) {
      interval = setInterval(() => {
        setState(prev => {
          if (prev.sleepTimer === null || prev.sleepTimer <= 0) return prev;
          const newTime = prev.sleepTimer - 1;
          if (newTime <= 0) {
            // Timer finished
            return { ...prev, sleepTimer: null, isPlaying: false };
          }
          return { ...prev, sleepTimer: newTime };
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [state.sleepTimer]);

  // Refactoring audio event listeners to be responsive to state changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
       if (state.isLooping) {
         audio.currentTime = 0;
         audio.play().catch(console.error);
       } else {
         playNextSong();
       }
    };

    audio.addEventListener('ended', handleEnded);
    return () => audio.removeEventListener('ended', handleEnded);
  }, [state.isLooping, playNextSong]);

  // Save state on changes
  useEffect(() => {
      const stateToSave = {
          currentSongId: state.currentSong?.id,
          volume: state.volume,
          isLooping: state.isLooping,
          isShuffling: state.isShuffling,
          darkMode: state.darkMode
      };
      localStorage.setItem('musicPlayerState', JSON.stringify(stateToSave));
  }, [state.currentSong, state.volume, state.isLooping, state.isShuffling, state.darkMode]);

  // Handle Song Change and Source Update
  useEffect(() => {
    if (audioRef.current && state.currentSong) {
      // Only update source if it's different to avoid reloading
      const currentSrc = audioRef.current.src;
      // audioRef.current.src returns absolute url, mockSongs has https url, so it should match
      if (currentSrc !== state.currentSong.audioUrl) {
          audioRef.current.src = state.currentSong.audioUrl;
          if (state.isPlaying) {
              audioRef.current.play().catch(e => {
                  console.error("Play error:", e);
                  setState(prev => ({ ...prev, isPlaying: false }));
              });
          }
      }
    }
  }, [state.currentSong]);

  // Handle Play/Pause
  useEffect(() => {
    if (audioRef.current) {
      if (state.isPlaying) {
        audioRef.current.play().catch(e => {
             console.error("Play error:", e);
             // If autoplay policy blocks, we might need to revert state
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [state.isPlaying]);

  // Handle Volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = state.volume;
    }
  }, [state.volume]);

  const extractColors = (imageUrl: string) => {
    // In a real app, this would use a color extraction library
    // For now, we'll use the predefined colors from the song data
    const song = state.currentSong;
    if (song?.primaryColor && song?.secondaryColor) {
      setState(prev => ({
        ...prev,
        dominantColor: song.primaryColor!,
        accentColor: song.secondaryColor!
      }));
    }
  };

  const play = () => {
    setState(prev => ({ ...prev, isPlaying: true }));
  };

  const pause = () => {
    setState(prev => ({ ...prev, isPlaying: false }));
  };

  const togglePlay = () => {
    setState(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
  };

  const nextSong = () => {
    playNextSong();
  };

  const previousSong = () => {
    setState(prev => {
      const currentIndex = prev.playlist.findIndex(s => s.id === prev.currentSong?.id);
      const prevIndex = currentIndex <= 0 ? prev.playlist.length - 1 : currentIndex - 1;
      const prevSong = prev.playlist[prevIndex];
      return {
        ...prev,
        currentSong: prevSong,
        currentTime: 0,
        dominantColor: prevSong.primaryColor || '#6750A4',
        accentColor: prevSong.secondaryColor || '#E8DEF8'
      };
    });
  };

  const selectSong = (song: Song) => {
    setState(prev => ({
      ...prev,
      currentSong: song,
      currentTime: 0,
      isPlaying: true,
      dominantColor: song.primaryColor || '#6750A4',
      accentColor: song.secondaryColor || '#E8DEF8'
    }));
  };

  const toggleLoop = () => {
    setState(prev => ({ ...prev, isLooping: !prev.isLooping }));
  };

  const toggleShuffle = () => {
    setState(prev => ({ ...prev, isShuffling: !prev.isShuffling }));
  };

  const toggleDarkMode = () => {
    setState(prev => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const setVolume = (volume: number) => {
    setState(prev => ({ ...prev, volume }));
  };

  const seekTo = (time: number) => {
    if (audioRef.current) {
        audioRef.current.currentTime = time;
        setState(prev => ({ ...prev, currentTime: time }));
    }
  };

  const setSleepTimer = (minutes: number | null) => {
    if (minutes === null) {
      setState(prev => ({ ...prev, sleepTimer: null }));
    } else {
      setState(prev => ({ ...prev, sleepTimer: minutes * 60 }));
    }
  };

  useEffect(() => {
    if (state.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.darkMode]);

  const contextValue: MusicPlayerContextType = {
    ...state,
    play,
    pause,
    togglePlay,
    nextSong,
    previousSong,
    selectSong,
    toggleLoop,
    toggleShuffle,
    toggleDarkMode,
    setVolume,
    seekTo,
    extractColors,
    setSleepTimer
  };

  return (
    <MusicPlayerContext.Provider value={contextValue}>
      {children}
    </MusicPlayerContext.Provider>
  );
}

export function useMusicPlayer() {
  const context = useContext(MusicPlayerContext);
  if (context === undefined) {
    throw new Error('useMusicPlayer must be used within a MusicPlayerProvider');
  }
  return context;
}
