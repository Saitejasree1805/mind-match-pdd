import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { SPATIAL_ASSETS } from '../theme';

export type SpatialRailId = 'home' | 'lighting' | 'climate' | 'security' | 'settings';

interface SpatialContextType {
  brightness: number;
  setBrightness: (v: number) => void;
  lightsOn: boolean;
  setLightsOn: (v: boolean) => void;
  dialValue: number;
  setDialValue: (v: number) => void;
  dialPowerOn: boolean;
  setDialPowerOn: (v: boolean) => void;
  ambientPlaying: boolean;
  setAmbientPlaying: (v: boolean) => void;
  trackIndex: number;
  trackTime: number;
  setTrackTime: (t: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  activeRail: SpatialRailId;
  setActiveRail: (id: SpatialRailId) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  runMorningScene: () => void;
}

const SpatialContext = createContext<SpatialContextType | undefined>(undefined);

export const SpatialProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [brightness, setBrightnessState] = useState(72);
  const [lightsOn, setLightsOn] = useState(true);
  const [dialValue, setDialValue] = useState(22);
  const [dialPowerOn, setDialPowerOn] = useState(true);
  const [ambientPlaying, setAmbientPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [trackTime, setTrackTime] = useState(72);
  const [activeRail, setActiveRail] = useState<SpatialRailId>('lighting');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2400);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const setBrightness = useCallback((v: number) => {
    setBrightnessState(Math.max(1, Math.min(100, Math.round(v))));
  }, []);

  const nextTrack = useCallback(() => {
    setTrackIndex((i) => (i + 1) % SPATIAL_ASSETS.tracks.length);
    setTrackTime(0);
  }, []);

  const prevTrack = useCallback(() => {
    setTrackTime((t) => {
      if (t > 5) return 0;
      setTrackIndex((i) => (i - 1 + SPATIAL_ASSETS.tracks.length) % SPATIAL_ASSETS.tracks.length);
      return 0;
    });
  }, []);

  useEffect(() => {
    if (!ambientPlaying) return;
    const id = setInterval(() => {
      setTrackTime((t) => {
        const dur = SPATIAL_ASSETS.tracks[trackIndex]?.duration || 200;
        if (t + 1 >= dur) {
          setTrackIndex((i) => (i + 1) % SPATIAL_ASSETS.tracks.length);
          return 0;
        }
        return t + 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [ambientPlaying, trackIndex]);

  const runMorningScene = useCallback(() => {
    setLightsOn(true);
    setBrightnessState(86);
    setDialPowerOn(true);
    setDialValue(22);
    setAmbientPlaying(true);
    showToast('Morning calibration · lights 86%, 22°, focus audio on');
  }, [showToast]);

  return (
    <SpatialContext.Provider
      value={{
        brightness,
        setBrightness,
        lightsOn,
        setLightsOn,
        dialValue,
        setDialValue,
        dialPowerOn,
        setDialPowerOn,
        ambientPlaying,
        setAmbientPlaying,
        trackIndex,
        trackTime,
        setTrackTime,
        nextTrack,
        prevTrack,
        activeRail,
        setActiveRail,
        toastMessage,
        showToast,
        runMorningScene,
      }}>
      {children}
    </SpatialContext.Provider>
  );
};

export const useSpatial = () => {
  const ctx = useContext(SpatialContext);
  if (!ctx) throw new Error('useSpatial must be used inside SpatialProvider');
  return ctx;
};
