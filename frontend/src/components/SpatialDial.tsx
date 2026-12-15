import React, { useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useSpatial } from '../context/SpatialContext';
import { COLORS, FONT_FAMILY } from '../theme';
import { soundEngine } from '../utils/soundEngine';

interface SpatialDialProps {
  title?: string;
  subtitle?: string;
  min?: number;
  max?: number;
}

const polarToXY = (cx: number, cy: number, r: number, angleDeg: number) => {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
};

const describeArc = (cx: number, cy: number, r: number, startAngle: number, endAngle: number) => {
  const start = polarToXY(cx, cy, r, endAngle);
  const end = polarToXY(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
};

const SpatialDial: React.FC<SpatialDialProps> = ({
  title = 'Neural Calibration',
  subtitle = 'Target intensity',
  min = 16,
  max = 30,
}) => {
  const { dialValue, setDialValue, dialPowerOn, setDialPowerOn, showToast } = useSpatial();
  const [dragging, setDragging] = useState(false);
  const ringRef = useRef<any>(null);

  const clamped = Math.max(min, Math.min(max, dialValue));
  const ratio = (clamped - min) / (max - min);
  const startAngle = -135;
  const endAngle = 135;
  const currentAngle = startAngle + ratio * (endAngle - startAngle);

  const cx = 130;
  const cy = 130;
  const r = 104;

  const trackPath = describeArc(cx, cy, r, startAngle, endAngle);
  const valPath = ratio > 0.01 ? describeArc(cx, cy, r, startAngle, currentAngle) : '';
  const knobPos = polarToXY(cx, cy, r, currentAngle);

  const ticks = Array.from({ length: 31 }, (_, idx) => {
    const tRatio = idx / 30;
    const ang = startAngle + tRatio * (endAngle - startAngle);
    const isMajor = idx % 5 === 0;
    const p1 = polarToXY(cx, cy, r - 20, ang);
    const p2 = polarToXY(cx, cy, r - (isMajor ? 31 : 26), ang);
    const lit = dialPowerOn && tRatio <= ratio + 0.005;
    return { p1, p2, lit, idx };
  });

  const updateFromPointer = (clientX: number, clientY: number) => {
    if (!ringRef.current) return;
    const rect = ringRef.current.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg > 180) deg -= 360;
    if (deg < -135) deg = deg < -170 ? 135 : -135;
    if (deg > 135) deg = 135;
    const nextRatio = (deg - startAngle) / (endAngle - startAngle);
    const nextVal = Math.round(min + nextRatio * (max - min));
    setDialValue(nextVal);
    if (!dialPowerOn) setDialPowerOn(true);
  };

  const statusText = !dialPowerOn ? 'Standby' : clamped >= 23 ? 'Overdrive' : 'Balanced';
  const statusColor = !dialPowerOn ? '#8995B2' : clamped >= 23 ? '#FF9F43' : COLORS.mint;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>
            {title} · {clamped}°
          </Text>
          <View style={styles.statusChip}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={styles.statusTxt}>{statusText}</Text>
          </View>
        </View>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            soundEngine.playButton();
            const next = clamped >= 24 ? 19 : 24;
            setDialPowerOn(true);
            setDialValue(next);
            showToast(`Calibration preset set to ${next}°`);
          }}
          style={styles.gearBtn}>
          <Text style={styles.gearTxt}>⚙</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.ringWrap}>
        {Platform.OS === 'web' ? (
          <div
            ref={ringRef}
            onPointerDown={(e: any) => {
              setDragging(true);
              e.currentTarget.setPointerCapture(e.pointerId);
              updateFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e: any) => {
              if (!dragging) return;
              updateFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={(e: any) => {
              if (!dragging) return;
              setDragging(false);
              try {
                e.currentTarget.releasePointerCapture(e.pointerId);
              } catch {}
              showToast(`Calibration set to ${dialValue}°`);
            }}
            style={{
              width: 224,
              height: 224,
              position: 'relative',
              cursor: 'grab',
              touchAction: 'none',
              userSelect: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <svg width={224} height={224} viewBox="0 0 260 260">
              <defs>
                <linearGradient id="havenDialGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#e3fbb0" />
                  <stop offset="45%" stopColor="#8ef0d6" />
                  <stop offset="100%" stopColor="#3cc4b4" />
                </linearGradient>
              </defs>

              <path
                d={trackPath}
                stroke="rgba(40,42,38,0.48)"
                strokeWidth={22}
                strokeLinecap="round"
                fill="none"
              />

              {ticks.map((t) => (
                <line
                  key={t.idx}
                  x1={t.p1.x}
                  y1={t.p1.y}
                  x2={t.p2.x}
                  y2={t.p2.y}
                  stroke={t.lit ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.22)'}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              ))}

              {dialPowerOn && valPath ? (
                <path
                  d={valPath}
                  stroke="url(#havenDialGrad)"
                  strokeWidth={22}
                  strokeLinecap="round"
                  fill="none"
                />
              ) : null}

              {dialPowerOn && (
                <circle
                  cx={knobPos.x}
                  cy={knobPos.y}
                  r={10}
                  fill="#FFFFFF"
                  stroke="rgba(20,38,34,0.25)"
                  strokeWidth={2}
                />
              )}
            </svg>

            {/* Center power button */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                soundEngine.playButton();
                const next = !dialPowerOn;
                setDialPowerOn(next);
                showToast(next ? `Calibration active · ${clamped}°` : 'Calibration paused');
              }}
              style={[styles.centerPower, dialPowerOn && styles.centerPowerOn]}>
              <Text style={[styles.powerGlyph, dialPowerOn && { color: COLORS.mint }]}>⏻</Text>
            </TouchableOpacity>
          </div>
        ) : (
          <View style={styles.nativeDialRow}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => setDialValue(Math.max(min, clamped - 1))}>
              <Text style={styles.stepTxt}>−</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.centerPower, dialPowerOn && styles.centerPowerOn]}
              onPress={() => setDialPowerOn(!dialPowerOn)}>
              <Text style={[styles.powerGlyph, dialPowerOn && { color: COLORS.mint }]}>⏻</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => setDialValue(Math.min(max, clamped + 1))}>
              <Text style={styles.stepTxt}>+</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.bigVal}>{clamped}°</Text>
        <Text style={styles.subLbl}>{subtitle}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.3,
    ...(FONT_FAMILY ? { fontFamily: FONT_FAMILY } : {}),
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusTxt: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 11,
    fontWeight: '600',
  },
  gearBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gearTxt: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  ringWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  centerPower: {
    position: Platform.OS === 'web' ? 'absolute' : 'relative',
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(26, 28, 24, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerPowerOn: {
    borderColor: COLORS.mint,
    shadowColor: COLORS.mint,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
  },
  powerGlyph: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 20,
    fontWeight: '700',
  },
  nativeDialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    paddingVertical: 20,
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTxt: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
  },
  bigVal: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '700',
    letterSpacing: -1,
    ...(FONT_FAMILY ? { fontFamily: FONT_FAMILY } : {}),
  },
  subLbl: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
});

export default SpatialDial;
