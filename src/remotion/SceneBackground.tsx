import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import raw from './data/naat_lyrics.json';
import {extras} from './data/translations';
import type {SceneId} from './data/translations';
import type {Theme} from './themes';
import type {Segment} from './types';

// ---------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------
type SceneProps = {frame: number; width: number; height: number; u: number};

const wrap = (v: number, m: number) => ((v % m) + m) % m;
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const pt = (r: number, deg: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a)];
};

// Star polygon {n/k}
const starPath = (n: number, k: number, r: number, offsetDeg = 0): string => {
  const g = gcd(n, k);
  const steps = n / g;
  let d = '';
  for (let s = 0; s < g; s++) {
    for (let i = 0; i < steps; i++) {
      const idx = (s + i * k) % n;
      const [x, y] = pt(r, offsetDeg + (360 / n) * idx);
      d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)} `;
    }
    d += 'Z ';
  }
  return d;
};

const dome = (cx: number, base: number, r: number) =>
  `M${cx - r} ${base} C${cx - r} ${base - r * 1.3} ${cx - r * 0.4} ${base - r * 1.55} ${cx} ${
    base - r * 1.6
  } C${cx + r * 0.4} ${base - r * 1.55} ${cx + r} ${base - r * 1.3} ${cx + r} ${base} Z`;

// ---------------------------------------------------------------
// Ooper uthte hue zarray (noor / embers / sparks)
// ---------------------------------------------------------------
const Rising: React.FC<
  SceneProps & {
    seed: string;
    count: number;
    colors: string[];
    min: number;
    max: number;
    speed: number;
    sway: number;
    glow: number;
    opacity: number;
  }
> = ({frame, width, height, u, seed, count, colors, min, max, speed, sway, glow, opacity}) => (
  <>
    {Array.from({length: count}).map((_, i) => {
      const size = (min + random(`${seed}s${i}`) * (max - min)) * u;
      const mul = 0.6 + random(`${seed}v${i}`) * 0.8;
      const bx = random(`${seed}x${i}`) * width;
      const by = random(`${seed}y${i}`) * height;
      const ph = random(`${seed}p${i}`) * Math.PI * 2;
      const color = colors[Math.floor(random(`${seed}c${i}`) * colors.length)];
      const y = wrap(by - frame * speed * mul * u, height);
      const x = bx + Math.sin(frame / 60 + ph) * sway * u;
      const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(frame / 22 + ph));
      const edge = Math.min(1, y / (height * 0.1), (height - y) / (height * 0.1));
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            width: size,
            height: size,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${color} 0%, ${color} 40%, transparent 100%)`,
            boxShadow: `0 0 ${size * glow}px ${color}`,
            opacity: Math.max(0, tw * opacity * edge),
          }}
        />
      );
    })}
  </>
);

// ---------------------------------------------------------------
// Twinkling sitare (sirf aasman ke hisse mein, chand se door)
// ---------------------------------------------------------------
const Stars: React.FC<
  SceneProps & {seed: string; count: number; yMax: number; avoid?: {x: number; y: number; r: number}}
> = ({frame, width, height, u, seed, count, yMax, avoid}) => (
  <>
    {Array.from({length: count}).map((_, i) => {
      const size = (1 + random(`${seed}s${i}`) * 2.2) * u;
      const x = random(`${seed}x${i}`) * width;
      const y = random(`${seed}y${i}`) * height * yMax;
      const ph = random(`${seed}p${i}`) * Math.PI * 2;
      const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(frame / 35 + ph));
      const hidden = avoid ? Math.hypot(x - avoid.x, y - avoid.y) < avoid.r : false;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            width: size,
            height: size,
            borderRadius: '50%',
            background: '#ffffff',
            boxShadow: `0 0 ${size * 3}px #cfe0ff`,
            opacity: hidden ? 0 : tw * 0.85,
          }}
        />
      );
    })}
  </>
);

// ---------------------------------------------------------------
// 1) salaam-light: sunehri aasmani roshni + noor
// ---------------------------------------------------------------
const SalaamLight: React.FC<SceneProps> = (p) => {
  const {frame, width, height, u} = p;
  const sway = Math.sin(frame / 140) * 3;
  const pulse = 0.85 + 0.15 * Math.sin(frame / 50);
  const beamAngles = [-28, -10, 8, 26];
  const orb = 520 * u;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% -8%, #fff6d2 0%, #f1c862 16%, #9a6420 40%, #2e1c0a 72%, #0b0704 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          background: `repeating-conic-gradient(from ${-30 + sway}deg at 50% -4%, rgba(255,240,180,0.34) 0deg 2.5deg, transparent 2.5deg 8deg)`,
          WebkitMaskImage: 'radial-gradient(ellipse at 50% -4%, #000 0%, transparent 75%)',
          maskImage: 'radial-gradient(ellipse at 50% -4%, #000 0%, transparent 75%)',
          opacity: pulse,
        }}
      />
      {beamAngles.map((a, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: -height * 0.1,
            left: width / 2 - (150 * u) / 2,
            width: 150 * u,
            height: height * 1.5,
            transformOrigin: '50% 0%',
            transform: `rotate(${a + Math.sin(frame / 110 + i * 1.6) * 4}deg)`,
            background: 'linear-gradient(to bottom, rgba(255,236,170,0.55), transparent 80%)',
            filter: `blur(${30 * u}px)`,
            mixBlendMode: 'screen',
            opacity: 0.35 * pulse,
          }}
        />
      ))}
      <div
        style={{
          position: 'absolute',
          left: width / 2 - orb / 2,
          top: -orb * 0.55,
          width: orb,
          height: orb,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,252,225,0.95) 0%, rgba(255,226,140,0.45) 40%, transparent 70%)',
          opacity: pulse,
        }}
      />
      <AbsoluteFill
        style={{background: 'radial-gradient(ellipse at 50% 112%, rgba(255,190,90,0.4) 0%, transparent 55%)'}}
      />
      <Rising
        {...p}
        seed="sl"
        count={90}
        colors={['#fff8dc', '#ffe08a', '#ffd27a']}
        min={2}
        max={7}
        speed={0.7}
        sway={30}
        glow={3.5}
        opacity={0.9}
      />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------
// 2) moonlight-lake: chand + mist + masjid + paani ka aks
// ---------------------------------------------------------------
const MoonlightLake: React.FC<SceneProps> = (p) => {
  const {frame, width: W, height: H, u} = p;
  const portrait = H > W;
  const hz = H * 0.62; // horizon
  const mcx = W / 2;
  const mcy = (portrait ? H * 0.195 : H * 0.24) + Math.sin(frame / 80) * 4 * u;
  const mr = 129 * u;
  const glowPulse = 0.85 + 0.15 * Math.sin(frame / 55);
  const k = portrait ? W / 1080 : (H / 1080) * 1.5;
  const skyT = `translate(${W / 2 - 540 * k} ${hz}) scale(${k})`;

  const mist = [
    {cx: W * 0.28, cy: H * 0.28, rx: W * 0.3, amp: 46, speed: 170, ph: 0, op: 0.34},
    {cx: W * 0.75, cy: H * 0.33, rx: W * 0.28, amp: 40, speed: 140, ph: 2, op: 0.3},
    {cx: W * 0.44, cy: H * 0.4, rx: W * 0.35, amp: 52, speed: 210, ph: 4, op: 0.18},
  ];

  const waterH = H - hz;
  const nStrips = Math.max(6, Math.min(28, Math.floor((waterH - 24 * u) / (24 * u))));
  const strips = Array.from({length: nStrips}, (_, i) => {
    const q = i / Math.max(1, nStrips - 1);
    const w = (70 + 90 * Math.abs(Math.sin(frame / 17 + i * 0.9))) * (1 - q * 0.35) * u;
    const o = (0.55 - q * 0.5) * (0.6 + 0.4 * Math.sin(frame / 11 + i * 1.3));
    return {y: hz + 16 * u + i * 24 * u, w, o: Math.max(0, o)};
  });

  const nRip = Math.max(4, Math.min(12, Math.floor((waterH - 90 * u) / (50 * u))));
  const ripples = Array.from({length: nRip}, (_, i) => {
    const y = hz + 90 * u + i * 50 * u;
    const len = (200 + random(`mlrl${i}`) * 260) * u;
    const x1 = 40 * u + random(`mlrx${i}`) * (W - len - 80 * u) + Math.sin(frame / 50 + i) * 18 * u;
    const o = 0.14 + 0.16 * (0.5 + 0.5 * Math.sin(frame / 30 + i * 2));
    return {y, x1, x2: x1 + len, o};
  });

  const turb = `0.004 ${(0.05 + 0.006 * Math.sin(frame / 45)).toFixed(4)}`;

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, #041016 0%, #082029 35%, #0c2833 61.5%, #06202a 62%, #04141c 100%)',
        }}
      />
      <Stars {...p} seed="mls" count={90} yMax={0.58} avoid={{x: mcx, y: mcy, r: 150 * u}} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <radialGradient id="mlGlow">
            <stop offset="0" stopColor="#fffae1" stopOpacity="0.5" />
            <stop offset="0.3" stopColor="#cfe6ee" stopOpacity="0.2" />
            <stop offset="1" stopColor="#cfe6ee" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="mlMoon" cx="42%" cy="40%" r="70%">
            <stop offset="0" stopColor="#fffaea" />
            <stop offset="1" stopColor="#f0e3b8" />
          </radialGradient>
          <linearGradient id="mlWater" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a2a35" />
            <stop offset="1" stopColor="#03101a" />
          </linearGradient>
          <linearGradient id="mlDepth" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#03101a" stopOpacity="0" />
            <stop offset="1" stopColor="#03101a" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="mlCol" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff2c8" stopOpacity="0.5" />
            <stop offset="1" stopColor="#fff2c8" stopOpacity="0" />
          </linearGradient>
          <filter id="mlBlur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <filter id="mlMist" x="-30%" y="-100%" width="160%" height="300%">
            <feGaussianBlur stdDeviation="20" />
          </filter>
          <filter id="mlRipple" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency={turb} numOctaves={2} seed={3} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={16} xChannelSelector="R" yChannelSelector="G" result="d" />
            <feGaussianBlur in="d" stdDeviation="3" />
          </filter>
          {/* Masjid silhouette: zameen ki lakeer y=0, oopar ki taraf negative */}
          <g id="mlSky" fill="#020a10">
            <rect x="150" y="-50" width="780" height="52" />
            <path d="M420 -50 C420 -135 480 -177 540 -180 C600 -177 660 -135 660 -50Z" />
            <rect x="538" y="-237" width="4" height="60" />
            <circle cx="540" cy="-243" r="8" />
            <path d="M255 -50 C255 -90 285 -108 315 -111 C345 -108 375 -90 375 -50Z" />
            <path d="M705 -50 C705 -90 735 -108 765 -111 C795 -108 825 -90 825 -50Z" />
            <rect x="88" y="-285" width="32" height="290" />
            <path d="M82 -285 L104 -365 L126 -285Z" />
            <rect x="78" y="-195" width="52" height="12" />
            <rect x="960" y="-285" width="32" height="290" />
            <path d="M954 -285 L976 -365 L998 -285Z" />
            <rect x="950" y="-195" width="52" height="12" />
            <rect x="206" y="-155" width="18" height="160" />
            <path d="M203 -155 L215 -205 L227 -155Z" />
            <rect x="856" y="-155" width="18" height="160" />
            <path d="M853 -155 L865 -205 L877 -155Z" />
          </g>
        </defs>

        <ellipse cx={mcx} cy={mcy} rx={520 * u} ry={520 * u} fill="url(#mlGlow)" opacity={glowPulse} />
        <circle cx={mcx} cy={mcy} r={mr} fill="url(#mlMoon)" />
        <circle cx={mcx - 36 * u} cy={mcy - 27 * u} r={21 * u} fill="#e8dcb8" opacity="0.5" />
        <circle cx={mcx + 48 * u} cy={mcy + 39 * u} r={30 * u} fill="#e8dcb8" opacity="0.45" />
        <circle cx={mcx + 18 * u} cy={mcy - 54 * u} r={13.5 * u} fill="#e8dcb8" opacity="0.4" />

        <g filter="url(#mlMist)">
          {mist.map((m, i) => (
            <ellipse
              key={i}
              cx={m.cx + Math.sin(frame / m.speed + m.ph) * m.amp * u}
              cy={m.cy}
              rx={m.rx}
              ry={36 * u}
              fill="#9fc3cc"
              opacity={m.op}
            />
          ))}
        </g>

        <rect x="0" y={hz} width={W} height={H - hz} fill="url(#mlWater)" />
        <g transform={`translate(0 ${hz * 2}) scale(1 -1)`} opacity="0.42" filter="url(#mlRipple)">
          <g transform={skyT}>
            <use href="#mlSky" />
          </g>
        </g>
        <rect x="0" y={hz} width={W} height={H - hz} fill="url(#mlDepth)" />

        <path
          d={`M${mcx - 70 * u} ${hz + 6} L${mcx + 70 * u} ${hz + 6} L${mcx + 45 * u} ${H} L${mcx - 45 * u} ${H}Z`}
          fill="url(#mlCol)"
          filter="url(#mlBlur)"
        />
        {strips.map((s, i) => (
          <rect key={i} x={mcx - s.w / 2} y={s.y} width={s.w} height={7 * u} rx={3.5 * u} fill="#fff4d0" opacity={s.o} />
        ))}
        <g stroke="#8fc4cf" strokeWidth={2 * u} strokeLinecap="round">
          {ripples.map((r, i) => (
            <line key={i} x1={r.x1} y1={r.y} x2={r.x2} y2={r.y} opacity={r.o} />
          ))}
        </g>

        <g transform={skyT}>
          <use href="#mlSky" />
        </g>
        <rect x="0" y={hz} width={W} height={58 * u} fill="#020a10" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------
// 3) madinah-journey: Masjid-e-Nabawi + shooting stars + kabootar
// ---------------------------------------------------------------
const minaret = (cx: number, h: number) => (
  <g key={cx}>
    <rect x={cx - 9} y={-h} width={18} height={h + 2} />
    <rect x={cx - 15} y={-h + 55} width={30} height={7} />
    <rect x={cx - 13} y={-h + 12} width={26} height={5} />
    <path d={`M${cx - 11} ${-h} L${cx} ${-h - 36} L${cx + 11} ${-h} Z`} />
    <circle cx={cx} cy={-h - 40} r={4} />
  </g>
);

const Dove: React.FC<{x: number; y: number; s: number; flap: number; dir: 1 | -1}> = ({x, y, s, flap, dir}) => (
  <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`} fill="#f4f7ff" opacity="0.95">
    <ellipse cx="0" cy="6" rx="22" ry="8" />
    <circle cx="22" cy="2" r="6" />
    <path d="M27 1 L36 4 L27 6Z" fill="#e7d9b0" />
    <path d="M-18 6 L-46 0 L-46 14Z" />
    <path d="M-4 3 C10 -30 40 -44 66 -34 C44 -24 22 -10 6 5Z" transform={`rotate(${-flap} -2 3)`} />
    <path d="M-6 4 C6 -22 30 -34 52 -28 C34 -18 16 -8 4 6Z" transform={`rotate(${-flap * 0.7} -2 4)`} opacity="0.75" />
  </g>
);

const ShootingStar: React.FC<{frame: number; width: number; height: number; u: number; offset: number; seed: string}> = ({
  frame,
  width,
  height,
  u,
  offset,
  seed,
}) => {
  const CYCLE = 210;
  const DUR = 38;
  const f = frame + offset;
  const cycle = Math.floor(f / CYCLE);
  const local = f % CYCLE;
  if (local > DUR) return null;
  const q = local / DUR;
  const sx = width * (0.1 + 0.5 * random(`${seed}x${cycle}`));
  const sy = height * (0.04 + 0.2 * random(`${seed}y${cycle}`));
  const ang = 28;
  const travel = width * 0.4 * q;
  const x = sx + travel * Math.cos((ang * Math.PI) / 180);
  const y = sy + travel * Math.sin((ang * Math.PI) / 180);
  const tail = 300 * u;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - tail,
        top: y,
        width: tail,
        height: 3 * u,
        borderRadius: 4,
        transformOrigin: '100% 50%',
        transform: `rotate(${ang}deg)`,
        background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.95))',
        boxShadow: '0 0 12px rgba(220,230,255,0.9)',
        opacity: Math.sin(Math.PI * q),
      }}
    />
  );
};

const MadinahJourney: React.FC<SceneProps> = (p) => {
  const {frame, width: W, height: H, u} = p;
  const portrait = H > W;
  const base = H * 0.86;
  const k = portrait ? (W / 1200) * 1.15 : (H / 1080) * 1.45;
  const skyT = `translate(${W / 2 - 600 * k} ${base}) scale(${k})`;

  const doves = [
    {y: 0.2, s: 0.62, v: 1.5, ph: 0, dir: 1 as const, b: 0.1},
    {y: 0.27, s: 0.46, v: 1.2, ph: 1.4, dir: 1 as const, b: 0.45},
    {y: 0.15, s: 0.4, v: 1.8, ph: 2.6, dir: 1 as const, b: 0.75},
    {y: 0.32, s: 0.5, v: 1.35, ph: 0.8, dir: 1 as const, b: 0.3},
    {y: 0.23, s: 0.34, v: 1.0, ph: 3.4, dir: 1 as const, b: 0.9},
  ];
  const span = W + 400 * u;

  const windows = [
    [110, 90],
    [110, 150],
    [110, 210],
    [1090, 90],
    [1090, 150],
    [1090, 210],
    [250, 70],
    [250, 130],
    [950, 70],
    [950, 130],
  ];

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, #050c24 0%, #10285a 38%, #2a4a7a 62%, #d89a62 86%, #f3c586 100%)',
        }}
      />
      <Stars {...p} seed="mjs" count={70} yMax={0.5} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: W,
          height: H,
          background: 'radial-gradient(ellipse at 50% 90%, rgba(255,200,130,0.55) 0%, transparent 55%)',
        }}
      />
      <ShootingStar frame={frame} width={W} height={H} u={u} offset={0} seed="mj1" />
      <ShootingStar frame={frame} width={W} height={H} u={u} offset={105} seed="mj2" />

      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <linearGradient id="mjDome" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3aa57a" />
            <stop offset="0.6" stopColor="#12503c" />
            <stop offset="1" stopColor="#082a20" />
          </linearGradient>
          <radialGradient id="mjHalo">
            <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.6" />
            <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
          </radialGradient>
          <filter id="mjGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        <g transform={skyT}>
          <ellipse cx="600" cy="-130" rx="360" ry="260" fill="url(#mjHalo)" />
          <g fill="#071018">
            <rect x="0" y="-60" width="1200" height="120" />
            <rect x="230" y="-100" width="740" height="44" />
            <rect x="515" y="-116" width="170" height="18" />
            <path d={dome(400, -100, 45)} />
            <path d={dome(800, -100, 45)} />
            <path d={dome(320, -100, 30)} />
            <path d={dome(880, -100, 30)} />
            {minaret(110, 330)}
            {minaret(1090, 330)}
            {minaret(250, 260)}
            {minaret(950, 260)}
          </g>
          {/* Gumbad-e-Khizra */}
          <path d={dome(600, -116, 88)} fill="url(#mjDome)" />
          <path d={dome(600, -116, 88)} fill="none" stroke="#bfe9d2" strokeWidth="2" opacity="0.5" />
          <rect x="598" y="-262" width="4" height="40" fill="#f1d58a" />
          <circle cx="600" cy="-268" r="6" fill="#f1d58a" />
          {/* roshan khirkiyan */}
          <g fill="#ffd58a" filter="url(#mjGlow)" opacity="0.95">
            {windows.map(([cx, d], i) => (
              <rect key={i} x={cx - 3} y={-340 + d} width={6} height={16} rx={3} />
            ))}
          </g>
        </g>
        <rect x="0" y={base} width={W} height={H - base} fill="#050b12" />
      </svg>

      {/* Udte hue safed kabootar */}
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{position: 'absolute', left: 0, top: 0, filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.6))'}}
      >
        {doves.map((d, i) => {
          const x = wrap(d.b * span + frame * d.v * u, span) - 200 * u;
          const bob = Math.sin(frame / 38 + d.ph) * 14 * u;
          const flap = Math.sin(frame / 3.6 + d.ph) * 26 + 6;
          return <Dove key={i} x={x} y={H * d.y + bob} s={d.s * u * 1.4} flap={flap} dir={d.dir} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------
// 4) qiyamat-awe: gehra twilight + sacred geometry + embers
// ---------------------------------------------------------------
const QiyamatAwe: React.FC<SceneProps> = (p) => {
  const {frame, width: W, height: H, u} = p;
  const cx = W / 2;
  const cy = H * 0.42;
  const size = Math.min(W, H) * 0.95;
  const pulse = 0.85 + 0.15 * Math.sin(frame / 40);
  const rotA = frame * 0.16;
  const rotB = -frame * 0.25;
  const flashCycle = 170;
  const fl = frame % flashCycle;
  const flash = fl < 7 ? 0.1 * Math.sin((Math.PI * fl) / 7) : 0;
  const clouds = [
    {x: W * 0.25, y: H * 0.22, rx: W * 0.42, ry: 70 * u, a: 60, s: 180, ph: 0},
    {x: W * 0.75, y: H * 0.34, rx: W * 0.4, ry: 80 * u, a: 70, s: 150, ph: 2},
    {x: W * 0.5, y: H * 0.52, rx: W * 0.5, ry: 90 * u, a: 50, s: 210, ph: 4},
  ];
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, #0a0418 0%, #2a0c3a 28%, #6a1a3c 56%, #b8402e 78%, #f08a3a 100%)',
        }}
      />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <filter id="qaBlur" x="-30%" y="-100%" width="160%" height="300%">
            <feGaussianBlur stdDeviation="26" />
          </filter>
        </defs>
        <g filter="url(#qaBlur)">
          {clouds.map((c, i) => (
            <ellipse
              key={i}
              cx={c.x + Math.sin(frame / c.s + c.ph) * c.a * u}
              cy={c.y}
              rx={c.rx}
              ry={c.ry}
              fill="#12061e"
              opacity="0.7"
            />
          ))}
        </g>
      </svg>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: W,
          height: H,
          background: 'radial-gradient(ellipse at 50% 100%, rgba(255,140,60,0.55) 0%, transparent 55%)',
          opacity: pulse,
        }}
      />
      <div style={{position: 'absolute', left: cx - size / 2, top: cy - size / 2, opacity: 0.3 * pulse}}>
        <svg width={size} height={size} viewBox="-500 -500 1000 1000" style={{filter: 'drop-shadow(0 0 10px #E0B84C)'}}>
          <g fill="none" stroke="#E0B84C" strokeWidth={2.2} strokeLinejoin="round">
            <circle r={485} opacity={0.9} />
            <circle r={462} opacity={0.5} />
            <g transform={`rotate(${rotA})`}>
              <path d={starPath(12, 5, 440)} opacity={0.9} />
              <path d={starPath(12, 3, 350)} opacity={0.6} />
              {Array.from({length: 24}).map((_, i) => {
                const [x, y] = pt(473, i * 15);
                return <circle key={i} cx={x} cy={y} r={4} fill="#E0B84C" stroke="none" />;
              })}
            </g>
            <g transform={`rotate(${rotB})`}>
              <path d={starPath(6, 2, 260)} opacity={0.85} />
              <circle r={190} opacity={0.6} />
              <path d={starPath(8, 3, 150)} opacity={0.8} />
            </g>
          </g>
        </svg>
      </div>
      {/* Door pahariyon ki silhouette */}
      <svg
        width={W}
        height={H * 0.22}
        viewBox="0 0 1200 220"
        preserveAspectRatio="none"
        style={{position: 'absolute', left: 0, bottom: 0}}
      >
        <path d="M0 220 V120 L120 70 L230 110 L360 40 L480 105 L600 60 L730 120 L860 50 L990 110 L1100 75 L1200 115 V220Z" fill="#12050f" opacity="0.85" />
        <path d="M0 220 V160 L150 120 L280 150 L420 105 L560 145 L700 110 L850 150 L1000 115 L1120 145 L1200 130 V220Z" fill="#070209" />
      </svg>
      <Rising
        {...p}
        seed="qa"
        count={110}
        colors={['#ffd27a', '#ff9d3b', '#ff5a1f']}
        min={2}
        max={9}
        speed={1.3}
        sway={34}
        glow={4}
        opacity={0.95}
      />
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------
// 5) kaaba-sanctuary: sunehri outline wala Kaaba + orbital light rings
// ---------------------------------------------------------------
const KaabaSanctuary: React.FC<SceneProps> = (p) => {
  const {frame, width: W, height: H, u} = p;
  const portrait = H > W;
  const s = Math.min(W, H) * 0.3;
  const fw = s * 0.9; // samne ka rukh
  const sw = s * 0.5; // side ka rukh
  const tilt = sw * 0.22;
  const totalW = fw + sw;
  const x0 = W / 2 - totalW / 2;
  const y0 = portrait ? H * 0.2 : H * 0.13;
  const ground = y0 + s;
  const ringCy = ground - s * 0.06;
  const pulse = 0.85 + 0.15 * Math.sin(frame / 45);
  const gold = '#E8C15A';

  const rings = [
    {rx: s * 1.0, speed: 0.012, n: 10},
    {rx: s * 1.35, speed: -0.009, n: 14},
    {rx: s * 1.75, speed: 0.006, n: 18},
  ];
  const dots = rings.flatMap((r, ri) =>
    Array.from({length: r.n}, (_, i) => {
      const a = (i / r.n) * Math.PI * 2 + frame * r.speed;
      const ry = r.rx * 0.22;
      return {x: W / 2 + Math.cos(a) * r.rx, y: ringCy + Math.sin(a) * ry, front: Math.sin(a) > 0, ri, i, depth: 0.5 + 0.5 * Math.sin(a)};
    }),
  );

  const front = `${x0},${y0} ${x0 + fw},${y0} ${x0 + fw},${y0 + s} ${x0},${y0 + s}`;
  const side = `${x0 + fw},${y0} ${x0 + fw + sw},${y0 - tilt} ${x0 + fw + sw},${y0 + s - tilt} ${x0 + fw},${y0 + s}`;
  const bandY = s * 0.17;
  const bandH = s * 0.1;
  const bandFront = `${x0},${y0 + bandY} ${x0 + fw},${y0 + bandY} ${x0 + fw},${y0 + bandY + bandH} ${x0},${y0 + bandY + bandH}`;
  const bandSide = `${x0 + fw},${y0 + bandY} ${x0 + fw + sw},${y0 + bandY - tilt} ${x0 + fw + sw},${y0 + bandY + bandH - tilt} ${x0 + fw},${y0 + bandY + bandH}`;

  const ringArc = (rx: number, sweep: 0 | 1) =>
    `M${W / 2 - rx} ${ringCy} A${rx} ${rx * 0.22} 0 0 ${sweep} ${W / 2 + rx} ${ringCy}`;

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{background: 'linear-gradient(180deg, #02050d 0%, #06122a 45%, #0a1b33 70%, #04080f 100%)'}}
      />
      <Stars {...p} seed="kbs" count={80} yMax={0.6} />
      <div
        style={{
          position: 'absolute',
          left: W / 2 - s * 2,
          top: y0 + s / 2 - s * 1.6,
          width: s * 4,
          height: s * 3.2,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,214,120,0.38) 0%, transparent 65%)',
          opacity: pulse,
        }}
      />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <linearGradient id="kbBand" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8a6a22" />
            <stop offset="0.5" stopColor="#f3d27a" />
            <stop offset="1" stopColor="#8a6a22" />
          </linearGradient>
          <linearGradient id="kbFace" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0d0d10" />
            <stop offset="1" stopColor="#020203" />
          </linearGradient>
          <radialGradient id="kbFloor">
            <stop offset="0" stopColor="#ffd88a" stopOpacity="0.5" />
            <stop offset="1" stopColor="#ffd88a" stopOpacity="0" />
          </radialGradient>
          <filter id="kbGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>

        {/* Zameen par mataf ki roshni */}
        <ellipse cx={W / 2} cy={ringCy + s * 0.05} rx={s * 2.1} ry={s * 0.5} fill="url(#kbFloor)" opacity={pulse} />

        {/* Rings ka peechla hissa */}
        <g fill="none" stroke={gold} strokeWidth={1.6 * u}>
          {rings.map((r, i) => (
            <path key={i} d={ringArc(r.rx, 1)} opacity={0.28} />
          ))}
        </g>
        {dots
          .filter((d) => !d.front)
          .map((d) => (
            <circle key={`b${d.ri}-${d.i}`} cx={d.x} cy={d.y} r={(3 + d.ri) * u * d.depth * 1.4} fill="#fff1c0" opacity={0.5} />
          ))}

        {/* Kaaba */}
        <g filter="url(#kbGlow)" opacity="0.8">
          <polygon points={front} fill="none" stroke={gold} strokeWidth={5 * u} />
          <polygon points={side} fill="none" stroke={gold} strokeWidth={5 * u} />
        </g>
        <polygon points={front} fill="url(#kbFace)" />
        <polygon points={side} fill="#050507" />
        <polygon points={bandFront} fill="url(#kbBand)" opacity="0.9" />
        <polygon points={bandSide} fill="url(#kbBand)" opacity="0.7" />
        <line
          x1={x0 + fw * 0.04}
          y1={y0 + bandY + bandH / 2}
          x2={x0 + fw * 0.96}
          y2={y0 + bandY + bandH / 2}
          stroke="#5a4210"
          strokeWidth={2 * u}
          strokeDasharray={`${6 * u} ${5 * u}`}
          opacity="0.8"
        />
        <rect x={x0 + fw * 0.62} y={y0 + s * 0.42} width={fw * 0.17} height={s * 0.3} rx={3 * u} fill="url(#kbBand)" opacity="0.9" />
        <polygon points={front} fill="none" stroke={gold} strokeWidth={2.5 * u} />
        <polygon points={side} fill="none" stroke={gold} strokeWidth={2.5 * u} />

        {/* Rings ka agla hissa (Kaaba ke samne se guzarta hua) */}
        <g fill="none" stroke={gold} strokeWidth={1.8 * u}>
          {rings.map((r, i) => (
            <path key={i} d={ringArc(r.rx, 0)} opacity={0.55} />
          ))}
        </g>
        <g style={{filter: 'drop-shadow(0 0 8px #ffd27a)'}}>
          {dots
            .filter((d) => d.front)
            .map((d) => (
              <circle key={`f${d.ri}-${d.i}`} cx={d.x} cy={d.y} r={(3 + d.ri) * u * d.depth * 1.5} fill="#fff6d8" opacity={0.95} />
            ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------
// Scene registry
// ---------------------------------------------------------------
const SCENES: Record<SceneId, React.FC<SceneProps>> = {
  'salaam-light': SalaamLight,
  'moonlight-lake': MoonlightLake,
  'madinah-journey': MadinahJourney,
  'qiyamat-awe': QiyamatAwe,
  'kaaba-sanctuary': KaabaSanctuary,
};

// ---------------------------------------------------------------
// Timeline: har sher ke scene se continuous spans banao
// ---------------------------------------------------------------
type Span = {scene: SceneId; fromSec: number; toSec: number};

const DEFAULT_SCENE: SceneId = 'moonlight-lake';

const buildSpans = (): Span[] => {
  const segs = ((raw as unknown as Segment[]) ?? []).filter(
    (s) => typeof s.text === 'string' && s.text.trim().length > 0,
  );
  if (segs.length === 0) return [{scene: DEFAULT_SCENE, fromSec: 0, toSec: Infinity}];

  // Jis sher ka scene nahi diya, wo pichla scene hi rakhta hai
  const firstDefined = segs.map((s) => extras[s.id]?.scene).find(Boolean) ?? DEFAULT_SCENE;
  let current: SceneId = firstDefined;
  const spans: Span[] = [];
  segs.forEach((s, i) => {
    current = extras[s.id]?.scene ?? current;
    const fromSec = i === 0 ? 0 : Math.max(0, s.start - 0.25);
    const last = spans[spans.length - 1];
    if (last && last.scene === current) return;
    if (last) last.toSec = fromSec;
    spans.push({scene: current, fromSec, toSec: Infinity});
  });
  return spans;
};

// ---------------------------------------------------------------
// Main: scenes ke darmiyan 1 second ka cross-fade + halka camera pan/zoom
// ---------------------------------------------------------------
export const SceneBackground: React.FC<{theme: Theme}> = ({theme}) => {
  const frame = useCurrentFrame();
  const {width, height, fps, durationInFrames} = useVideoConfig();
  const u = Math.min(width, height) / 1080;

  const spans = useMemo(buildSpans, []);
  const half = fps / 2; // 1 second ka cross-fade = aadha pehle, aadha baad

  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: theme.palette.bgDeep}}>
      {spans.map((sp, idx) => {
        const from = Math.round(sp.fromSec * fps);
        const to = sp.toSec === Infinity ? Infinity : Math.round(sp.toSec * fps);
        const isFirst = idx === 0;
        const isLast = to === Infinity;

        // Dikhne ki window (purana scene tab tak neeche rehta hai jab tak naya poora na aa jaye)
        if (!isFirst && frame < from - half) return null;
        if (!isLast && frame > to + half) return null;

        const opacity = isFirst
          ? interpolate(frame, [0, Math.round(fps * 0.8)], [0, 1], clamp)
          : interpolate(frame, [from - half, from + half], [0, 1], clamp);

        // Camera: apni window ke andar dheere se zoom + pan
        const zStart = isFirst ? 0 : from - half;
        const zEnd = isLast ? durationInFrames : to + half;
        const prog = interpolate(frame, [zStart, Math.max(zStart + 1, zEnd)], [0, 1], clamp);
        const dir = idx % 2 === 0 ? 1 : -1;
        const scale = interpolate(prog, [0, 1], [1.05, 1.13]);
        const tx = interpolate(prog, [0, 1], [-14 * dir * u, 14 * dir * u]);
        const ty = interpolate(prog, [0, 1], [8 * u, -8 * u]);

        const SceneComp = SCENES[sp.scene];
        return (
          <AbsoluteFill
            key={`${idx}-${sp.scene}`}
            style={{
              opacity,
              transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
              transformOrigin: '50% 50%',
            }}
          >
            <SceneComp frame={frame} width={width} height={height} u={u} />
          </AbsoluteFill>
        );
      })}

      {/* Text ki saaf parhai ke liye halka scrim + vignette */}
      <AbsoluteFill
        style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0.28) 0%, transparent 60%)'}}
      />
      <AbsoluteFill style={{background: theme.gradients.vignette}} />
    </AbsoluteFill>
  );
};