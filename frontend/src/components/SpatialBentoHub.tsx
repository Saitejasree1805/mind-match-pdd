import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useSpatial } from '../context/SpatialContext';
import { COLORS, FONT_FAMILY, RADIUS, SPATIAL_ASSETS } from '../theme';
import { soundEngine } from '../utils/soundEngine';
import MonolithPanel from './MonolithPanel';
import SpatialDial from './SpatialDial';

interface SpatialBentoHubProps {
  onLaunchDaily: () => void;
  onOpenWorlds: () => void;
}

const fmtTime = (secs: number) => {
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

const SpatialBentoHub: React.FC<SpatialBentoHubProps> = ({ onLaunchDaily, onOpenWorlds }) => {
  const { width } = useWindowDimensions();
  const isWide = width >= 860;
  const {
    brightness,
    setBrightness,
    lightsOn,
    setLightsOn,
    ambientPlaying,
    setAmbientPlaying,
    trackIndex,
    trackTime,
    setTrackTime,
    nextTrack,
    prevTrack,
    runMorningScene,
    showToast,
  } = useSpatial();

  const [cameraExpanded, setCameraExpanded] = useState(false);
  const [clockText, setClockText] = useState('09:41:07');
  const [focusScanOn, setFocusScanOn] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [draggingBright, setDraggingBright] = useState(false);
  const sliderRef = useRef<any>(null);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
      setClockText(`${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`);
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!focusScanOn) return;
    const id = setInterval(() => {
      setScanProgress((p) => {
        if (p + 4 >= 100) {
          setFocusScanOn(false);
          showToast('Neural sweep complete · Ready to train');
          return 0;
        }
        return p + 4;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [focusScanOn, showToast]);

  const track = SPATIAL_ASSETS.tracks[trackIndex] || SPATIAL_ASSETS.tracks[0];
  const trackPct = Math.min(100, Math.round((trackTime / track.duration) * 100));

  const updateBrightnessFromPointer = (clientX: number) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const ratio = Math.max(0.01, Math.min(1, (clientX - rect.left) / rect.width));
    if (!lightsOn) setLightsOn(true);
    setBrightness(Math.round(ratio * 100));
  };

  const visualFillPct = Math.max(18, lightsOn ? brightness : 18);

  return (
    <View style={[styles.bentoRoot, isWide && styles.bentoRootWide]}>
      {/* LEFT COLUMN: Live Camera + Morning Scene + Companion Scan + Ceiling Lights + Brightness */}
      <View style={[styles.leftCol, isWide && { flex: 1.06 }]}>
        {/* 6.1 Live Camera / Sector Feed */}
        <TouchableOpacity
          activeOpacity={0.92}
          onPress={() => {
            soundEngine.playButton();
            setCameraExpanded((e) => !e);
          }}
          style={[styles.cameraCard, cameraExpanded && styles.cameraCardExpanded]}>
          {Platform.OS === 'web' ? (
            <video
              src={SPATIAL_ASSETS.roomVideo}
              poster={SPATIAL_ASSETS.roomStill}
              autoPlay
              loop
              muted
              playsInline
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: 'scale(1.35)',
                transformOrigin: '62% 45%',
                filter: 'contrast(1.06)',
              }}
            />
          ) : (
            <Image
              source={{ uri: SPATIAL_ASSETS.roomStill }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
            />
          )}
          {/* Top & Bottom subtle vignette */}
          <View pointerEvents="none" style={styles.camVignette} />
          {/* Live chip + REC clock */}
          <View style={styles.camTopRow}>
            <View style={styles.liveChip}>
              <View style={styles.liveDot} />
              <Text style={styles.liveTxt}>Live</Text>
            </View>
            <Text style={styles.recTxt}>REC · {clockText}</Text>
          </View>
          <View style={styles.camBottomRow}>
            <View>
              <Text style={styles.camTitle}>Living Studio</Text>
              <Text style={styles.camSub}>Live cognitive feed · Tap to {cameraExpanded ? 'dock' : 'expand'}</Text>
            </View>
            <TouchableOpacity
              style={styles.camAction}
              onPress={(e) => {
                e.stopPropagation?.();
                soundEngine.playButton();
                onOpenWorlds();
              }}>
              <Text style={styles.camActionTxt}>Worlds →</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>

        {/* Middle Bento Sub-Grid */}
        <View style={styles.midGrid}>
          {/* Left Stack: Morning Scene Pill + Companion Sync Card */}
          <View style={styles.midLeftStack}>
            {/* 6.3 Morning Scene Pill */}
            <MonolithPanel style={styles.scenePill}>
              <View style={styles.sceneRow}>
                <View style={styles.sceneLeft}>
                  <View style={styles.sunBadge}>
                    <Text style={styles.sunGlyph}>☀</Text>
                  </View>
                  <View>
                    <Text style={styles.sceneTitle}>Morning</Text>
                    <Text style={styles.sceneSub}>Focus scene</Text>
                  </View>
                </View>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => {
                    soundEngine.playButton();
                    runMorningScene();
                    onLaunchDaily();
                  }}
                  style={styles.playCircle}>
                  <Text style={styles.playTriangle}>▶</Text>
                </TouchableOpacity>
              </View>
            </MonolithPanel>

            {/* 6.4 Neural Sweep / Companion Card */}
            <MonolithPanel style={styles.vacuumCard}>
              <View style={styles.vacTop}>
                <View style={styles.vacIcons}>
                  <View style={styles.vacCircle}>
                    <Text style={{ fontSize: 15 }}>🛸</Text>
                  </View>
                  <View style={[styles.vacCircle, { opacity: 0.7 }]}>
                    <Text style={{ fontSize: 13 }}>🏠</Text>
                  </View>
                </View>
                <Text style={styles.vacStatus}>
                  {focusScanOn ? `${scanProgress}%` : 'Ready'}
                </Text>
              </View>
              {focusScanOn && (
                <View style={styles.vacBarTrack}>
                  <View style={[styles.vacBarFill, { width: `${scanProgress}%` }]} />
                </View>
              )}
              <View style={styles.vacBottom}>
                <View>
                  <Text style={styles.vacTitle}>Echo Companion</Text>
                  <Text style={styles.vacSub}>
                    {focusScanOn ? `Calibrating · ${scanProgress}% done` : 'Docked · Memory assist'}
                  </Text>
                </View>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => {
                    soundEngine.playButton();
                    const next = !focusScanOn;
                    setFocusScanOn(next);
                    if (!next) setScanProgress(0);
                    showToast(next ? 'Echo calibration sweep started' : 'Echo docked');
                  }}
                  style={[styles.toggleTrack, focusScanOn && styles.toggleTrackOn]}>
                  <View style={[styles.toggleThumb, focusScanOn && styles.toggleThumbOn]} />
                </TouchableOpacity>
              </View>
            </MonolithPanel>
          </View>

          {/* Right Stack: Mint-Gradient Ceiling Lights + Brightness Slider */}
          <View style={styles.midRightStack}>
            {/* 6.5 Ceiling Lights (Mint-Gradient Card when On) */}
            <MonolithPanel mintActive={lightsOn} style={styles.lightsCard}>
              <View style={styles.lightsTop}>
                <View style={[styles.bulbCircle, !lightsOn && styles.bulbCircleOff]}>
                  <Text style={{ fontSize: 17 }}>💡</Text>
                </View>
                <Text style={[styles.lightsState, !lightsOn && { color: '#FFFFFF' }]}>
                  {lightsOn ? 'On' : 'Off'}
                </Text>
              </View>
              <View style={styles.lightsBottom}>
                <View>
                  <Text style={[styles.lightsTitle, !lightsOn && { color: '#FFFFFF' }]}>
                    Ceiling lights
                  </Text>
                  <Text style={[styles.lightsSub, !lightsOn && { color: COLORS.textSecondary }]}>
                    {lightsOn ? `On · ${brightness}%` : 'Off · Room dimmed'}
                  </Text>
                </View>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => {
                    soundEngine.playButton();
                    const next = !lightsOn;
                    setLightsOn(next);
                    showToast(next ? `Studio lights on (${brightness}%)` : 'Studio lights off');
                  }}
                  style={[
                    styles.toggleTrack,
                    lightsOn ? styles.toggleDarkTrack : styles.toggleTrackOff,
                  ]}>
                  <View style={[styles.toggleThumb, lightsOn && styles.toggleThumbOn]} />
                </TouchableOpacity>
              </View>
            </MonolithPanel>

            {/* 6.6 Brightness Slider (Dims the real room behind the glass!) */}
            <View style={[styles.brightWrap, !lightsOn && { opacity: 0.5 }]}>
              {Platform.OS === 'web' ? (
                <div
                  ref={sliderRef}
                  onPointerDown={(e: any) => {
                    setDraggingBright(true);
                    e.currentTarget.setPointerCapture(e.pointerId);
                    updateBrightnessFromPointer(e.clientX);
                  }}
                  onPointerMove={(e: any) => {
                    if (!draggingBright) return;
                    updateBrightnessFromPointer(e.clientX);
                  }}
                  onPointerUp={(e: any) => {
                    if (!draggingBright) return;
                    setDraggingBright(false);
                    try {
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    } catch {}
                    showToast(`Room brightness ${brightness}%`);
                  }}
                  style={{
                    position: 'relative',
                    height: 60,
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.18)',
                    overflow: 'hidden',
                    cursor: 'ew-resize',
                    userSelect: 'none',
                    touchAction: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 18px',
                  }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: `${visualFillPct}%`,
                      background: 'linear-gradient(135deg, #e3fbb0 0%, #8ef0d6 45%, #3cc4b4 100%)',
                      borderRadius: 999,
                      transition: draggingBright ? 'none' : 'width 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  />
                  <span style={{ position: 'relative', zIndex: 1, fontSize: 16, color: '#142622' }}>
                    ☀
                  </span>
                  <span
                    style={{
                      position: 'relative',
                      zIndex: 1,
                      fontSize: 14,
                      fontWeight: 700,
                      color: visualFillPct > 84 ? '#142622' : '#FFFFFF',
                    }}>
                    {lightsOn ? `${brightness}%` : 'Off'}
                  </span>
                </div>
              ) : (
                <TouchableOpacity
                  style={styles.nativeBright}
                  onPress={() => {
                    const next = brightness >= 90 ? 35 : brightness + 20;
                    setLightsOn(true);
                    setBrightness(next);
                  }}>
                  <Text style={styles.nativeBrightTxt}>☀ Room Brightness · {brightness}%</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* RIGHT COLUMN: Mint Thermostat/Calibration Dial + Ambient Music Player */}
      <View style={[styles.rightCol, isWide && { flex: 0.94 }]}>
        <MonolithPanel style={styles.dialPanel}>
          <SpatialDial title="Focus Dial" subtitle="Target cognitive load" min={16} max={30} />
        </MonolithPanel>

        {/* 6.7 Music Player */}
        <MonolithPanel style={styles.musicPanel}>
          <View style={styles.musicRow}>
            <Image source={{ uri: track.art }} style={styles.albumArt} resizeMode="cover" />
            <View style={styles.musicMeta}>
              <View style={styles.musicTopRow}>
                <View style={styles.nowPlayingChip}>
                  <View style={styles.noteBadge}>
                    <Text style={{ fontSize: 10, color: COLORS.darkInk, fontWeight: '800' }}>♪</Text>
                  </View>
                  <Text style={styles.nowPlayingTxt}>
                    {ambientPlaying ? 'Now Playing' : 'Paused'}
                  </Text>
                  {ambientPlaying && (
                    <View style={styles.eqRow}>
                      <View style={styles.eqBar} />
                      <View style={[styles.eqBar, { height: 10 }]} />
                      <View style={[styles.eqBar, { height: 6 }]} />
                    </View>
                  )}
                </View>
                <Text style={styles.timeTxt}>
                  {fmtTime(trackTime)} / {fmtTime(track.duration)}
                </Text>
              </View>

              <Text style={styles.trackTitle} numberOfLines={1}>
                {track.title}
              </Text>
              <Text style={styles.trackArtist} numberOfLines={1}>
                {track.artist}
              </Text>

              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => setTrackTime((trackTime + 25) % track.duration)}
                style={styles.musicBarTrack}>
                <View style={[styles.musicBarFill, { width: `${trackPct}%` }]} />
              </TouchableOpacity>

              <View style={styles.musicControls}>
                <TouchableOpacity
                  style={styles.ctrlBtn}
                  onPress={() => {
                    soundEngine.playButton();
                    prevTrack();
                  }}>
                  <Text style={styles.ctrlTxt}>⏮</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.playPauseBtn}
                  onPress={() => {
                    soundEngine.playButton();
                    setAmbientPlaying(!ambientPlaying);
                  }}>
                  <Text style={styles.playPauseTxt}>{ambientPlaying ? '⏸' : '▶'}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.ctrlBtn}
                  onPress={() => {
                    soundEngine.playButton();
                    nextTrack();
                  }}>
                  <Text style={styles.ctrlTxt}>⏭</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </MonolithPanel>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bentoRoot: {
    gap: 16,
    marginBottom: 16,
  },
  bentoRootWide: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  leftCol: {
    gap: 16,
  },
  rightCol: {
    gap: 16,
  },
  cameraCard: {
    height: 232,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    backgroundColor: 'rgba(24, 28, 22, 0.7)',
    justifyContent: 'space-between',
    padding: 16,
  },
  cameraCardExpanded: {
    height: 360,
  },
  camVignette: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(14, 18, 14, 0.24)',
  },
  camTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
  },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(28, 32, 26, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.mint,
  },
  liveTxt: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  recTxt: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 11,
    fontWeight: '600',
  },
  camBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    zIndex: 2,
  },
  camTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    ...(FONT_FAMILY ? { fontFamily: FONT_FAMILY } : {}),
  },
  camSub: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    fontWeight: '500',
  },
  camAction: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  camActionTxt: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  midGrid: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  midLeftStack: {
    flex: 1,
    minWidth: 220,
    gap: 14,
  },
  midRightStack: {
    flex: 1,
    minWidth: 220,
    gap: 14,
  },
  scenePill: {
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  sceneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sceneLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sunBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sunGlyph: {
    fontSize: 18,
    color: COLORS.darkInk,
  },
  sceneTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  sceneSub: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '500',
  },
  playCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playTriangle: {
    color: '#FFFFFF',
    fontSize: 12,
    marginLeft: 2,
  },
  vacuumCard: {
    flex: 1,
    minHeight: 170,
    justifyContent: 'space-between',
  },
  vacTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  vacIcons: {
    flexDirection: 'row',
    gap: 8,
  },
  vacCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vacStatus: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  vacBarTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
    marginVertical: 8,
  },
  vacBarFill: {
    height: '100%',
    backgroundColor: COLORS.mint,
  },
  vacBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  vacTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  vacSub: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  lightsCard: {
    flex: 1,
    minHeight: 168,
    justifyContent: 'space-between',
  },
  lightsTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bulbCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(20, 38, 34, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulbCircleOff: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  lightsState: {
    color: COLORS.darkInk,
    fontSize: 13,
    fontWeight: '700',
  },
  lightsBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  lightsTitle: {
    color: COLORS.darkInk,
    fontSize: 16,
    fontWeight: '700',
  },
  lightsSub: {
    color: 'rgba(20, 38, 34, 0.72)',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  toggleTrack: {
    width: 46,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 3,
    justifyContent: 'center',
  },
  toggleTrackOn: {
    backgroundColor: COLORS.mint,
  },
  toggleTrackOff: {
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  toggleDarkTrack: {
    backgroundColor: 'rgba(20, 38, 34, 0.25)',
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  toggleThumbOn: {
    alignSelf: 'flex-end',
  },
  brightWrap: {
    borderRadius: 999,
  },
  nativeBright: {
    height: 54,
    borderRadius: 999,
    backgroundColor: COLORS.mint,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  nativeBrightTxt: {
    color: COLORS.darkInk,
    fontSize: 14,
    fontWeight: '700',
  },
  dialPanel: {
    flex: 1,
    minHeight: 330,
  },
  musicPanel: {
    padding: 14,
  },
  musicRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  albumArt: {
    width: 112,
    height: 112,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  musicMeta: {
    flex: 1,
    gap: 5,
  },
  musicTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nowPlayingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  noteBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nowPlayingTxt: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  eqRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    height: 12,
  },
  eqBar: {
    width: 2.5,
    height: 7,
    borderRadius: 2,
    backgroundColor: COLORS.mint,
  },
  timeTxt: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  trackTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    ...(FONT_FAMILY ? { fontFamily: FONT_FAMILY } : {}),
  },
  trackArtist: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  musicBarTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.16)',
    overflow: 'hidden',
    marginTop: 4,
  },
  musicBarFill: {
    height: '100%',
    backgroundColor: COLORS.mint,
  },
  musicControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  ctrlBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctrlTxt: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  playPauseBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playPauseTxt: {
    color: '#1b1d19',
    fontSize: 14,
    fontWeight: '700',
  },
});

export default SpatialBentoHub;
