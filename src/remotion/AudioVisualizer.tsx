import React from 'react';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useAudioData, visualizeAudio} from '@remotion/media-utils';
import type {AudioData} from '@remotion/media-utils';
import type {Theme} from './themes';

const SAMPLES = 256; // power of 2 hona zaroori hai
const USABLE = 64; // insani awaaz ke liye shuru ki bins kafi hain
const GAIN = 3.2; // visualizer kam/zyada reactive karna ho to yeh badlein

// Pichle 2 frames ka average, taake bars jhatke se na kampein
const useSpectrum = (audioData: AudioData | null): number[] | null => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!audioData) return null;

  const frames = [Math.max(0, frame - 2), Math.max(0, frame - 1), frame];
  const all = frames.map((f) =>
    visualizeAudio({fps, frame: f, audioData, numberOfSamples: SAMPLES, optimizeFor: 'speed'}),
  );
  return Array.from({length: USABLE}, (_, i) => all.reduce((s, a) => s + a[i], 0) / all.length);
};

const avg = (arr: number[], from: number, to: number) => {
  let s = 0;
  for (let i = from; i < to; i++) s += arr[i];
  return s / Math.max(1, to - from);
};

const boost = (v: number) => Math.min(1, Math.pow(Math.max(0, v) * GAIN, 0.75));

// ---------------------------------------------------------------
// 1) Mirrored Frequency Bars (Royal Emerald, Madinah Night)
// ---------------------------------------------------------------
const MirroredBars: React.FC<{
  spectrum: number[];
  color: string;
  glow: string;
  bottom: number;
  portrait: boolean;
}> = ({spectrum, color, glow, bottom, portrait}) => {
  const {width, height} = useVideoConfig();
  const unit = Math.min(width, height) / 1080;

  const perSide = portrait ? 26 : 44;
  const totalW = width * (portrait ? 0.8 : 0.62);
  const slot = totalW / (perSide * 2);
  const barW = slot * 0.5;
  const maxH = 130 * unit;
  const minH = 4 * unit;
  const cy = height - bottom - maxH / 2;
  const cx = width / 2;

  const bars = Array.from({length: perSide}).map((_, i) => {
    const idx = Math.min(USABLE - 1, Math.floor(Math.pow(i / perSide, 1.4) * USABLE));
    const taper = 1 - (i / perSide) * 0.35; // kinaron par thori kam height
    const h = Math.max(minH, boost(spectrum[idx]) * maxH * taper);
    return {i, h};
  });

  return (
    <svg
      width={width}
      height={height}
      style={{position: 'absolute', left: 0, top: 0, filter: `drop-shadow(0 0 10px ${glow})`}}
    >
      <defs>
        <linearGradient id="barFade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={color} stopOpacity={0.15} />
          <stop offset="50%" stopColor={color} stopOpacity={1} />
          <stop offset="100%" stopColor={color} stopOpacity={0.15} />
        </linearGradient>
      </defs>
      {bars.map(({i, h}) => {
        const off = slot * (i + 0.5);
        return (
          <React.Fragment key={i}>
            <rect x={cx + off - barW / 2} y={cy - h / 2} width={barW} height={h} rx={barW / 2} fill={color} opacity={0.9 - (i / perSide) * 0.5} />
            <rect x={cx - off - barW / 2} y={cy - h / 2} width={barW} height={h} rx={barW / 2} fill={color} opacity={0.9 - (i / perSide) * 0.5} />
          </React.Fragment>
        );
      })}
      {/* Patli center line */}
      <rect x={cx - totalW / 2} y={cy - 0.5} width={totalW} height={1} fill="url(#barFade)" opacity={0.6} />
    </svg>
  );
};

// ---------------------------------------------------------------
// 2) Glowing Pulse Ring (Sufi Amber, Shorts Noir)
// ---------------------------------------------------------------
const PulseRing: React.FC<{
  spectrum: number[];
  color: string;
  cyRatio: number;
}> = ({spectrum, color, cyRatio}) => {
  const {width, height} = useVideoConfig();
  const unit = Math.min(width, height) / 1080;

  const bass = boost(avg(spectrum, 0, 6));
  const vocal = boost(avg(spectrum, 6, 36));

  const baseR = Math.min(width, height) * 0.3;
  const r = baseR * (1 + bass * 0.16);
  const r2 = baseR * 0.82 * (1 + vocal * 0.2);
  const glowPx = (14 + bass * 46) * unit;
  const cx = width / 2;
  const cy = height * cyRatio;

  return (
    <svg
      width={width}
      height={height}
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        filter: `drop-shadow(0 0 ${glowPx}px ${color}) drop-shadow(0 0 ${glowPx * 2}px ${color})`,
      }}
    >
      <circle cx={cx} cy={cy} r={r * 1.12} fill="none" stroke={color} strokeWidth={2 * unit} opacity={0.18 + bass * 0.25} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={(4 + bass * 5) * unit} opacity={0.55 + bass * 0.4} />
      <circle cx={cx} cy={cy} r={r2} fill="none" stroke={color} strokeWidth={(2 + vocal * 3) * unit} opacity={0.3 + vocal * 0.4} />
    </svg>
  );
};

// ---------------------------------------------------------------
// 3) Thin Sine Wave (Minimal Pearl)
// ---------------------------------------------------------------
const SineWave: React.FC<{spectrum: number[]; color: string; yPos: number}> = ({spectrum, color, yPos}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const unit = Math.min(width, height) / 1080;

  const level = boost(avg(spectrum, 0, 32));
  const amp = (6 + level * 46) * unit;
  const w = width * 0.7;
  const x0 = (width - w) / 2;
  const steps = 120;

  const build = (phaseOffset: number, ampMul: number) => {
    let d = '';
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const env = Math.sin(Math.PI * p); // kinaron par chapat, beech mein zyada
      const y =
        yPos +
        Math.sin(p * Math.PI * 4 + frame / 9 + phaseOffset) * amp * ampMul * env +
        Math.sin(p * Math.PI * 9 - frame / 14) * amp * 0.25 * ampMul * env;
      d += `${i === 0 ? 'M' : 'L'}${(x0 + p * w).toFixed(1)} ${y.toFixed(1)} `;
    }
    return d;
  };

  return (
    <svg
      width={width}
      height={height}
      style={{position: 'absolute', left: 0, top: 0, filter: `drop-shadow(0 0 6px ${color})`}}
    >
      <path d={build(0, 1)} fill="none" stroke={color} strokeWidth={2.2 * unit} strokeLinecap="round" opacity={0.9} />
      <path d={build(1.6, 0.6)} fill="none" stroke={color} strokeWidth={1.2 * unit} strokeLinecap="round" opacity={0.4} />
    </svg>
  );
};

// ---------------------------------------------------------------
// Main
// ---------------------------------------------------------------
export const AudioVisualizer: React.FC<{theme: Theme; src?: string}> = ({theme, src}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const unit = Math.min(width, height) / 1080;
  const portrait = height > width;
  const k = portrait ? 'portrait' : 'landscape';

  const audioData = useAudioData(src ?? staticFile('naat.mp4'));
  const spectrum = useSpectrum(audioData);
  if (!spectrum) return null;

  const fade = interpolate(frame, [0, 30], [0, 1], {extrapolateRight: 'clamp'});

  // Footer ke thora upar
  const barsBottom = theme.layout.footerBottom[k] + theme.layout.footerSize[k] + 36 * unit;

  let content: React.ReactNode = null;
  switch (theme.id) {
    case 'YT-RoyalEmerald':
      content = (
        <MirroredBars spectrum={spectrum} color="#E6C25A" glow="rgba(212,175,55,0.7)" bottom={barsBottom} portrait={portrait} />
      );
      break;
    case 'FB-MadinahNight':
      content = (
        <MirroredBars spectrum={spectrum} color="#D5DEF2" glow="rgba(160,185,240,0.7)" bottom={barsBottom} portrait={portrait} />
      );
      break;
    case 'TT-SufiAmber':
      content = <PulseRing spectrum={spectrum} color="#FFC857" cyRatio={0.45} />;
      break;
    case 'YT-ShortsNoir':
      content = <PulseRing spectrum={spectrum} color="#E0B84C" cyRatio={0.45} />;
      break;
    case 'IG-MinimalPearl':
      // Glass card ke neeche
      content = <SineWave spectrum={spectrum} color="#D9A88F" yPos={height - theme.layout.footerBottom[k] - 150 * unit} />;
      break;
  }

  return <AbsoluteFill style={{opacity: fade, pointerEvents: 'none'}}>{content}</AbsoluteFill>;
};