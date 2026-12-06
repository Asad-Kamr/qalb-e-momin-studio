import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Theme} from './themes';

// ---------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------
const wrap = (v: number, m: number) => ((v % m) + m) % m;
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

// Point on circle (0 degree = seedha upar)
const pt = (r: number, deg: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a)];
};

// Star polygon {n/k}: jaise {8/3} Islamic 8-pointed star, {8/2} do squares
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

const KIND_SPEED = {dust: 1, stars: 1, pearls: 1, embers: 2.5, sparks: 2.5} as const;

// ---------------------------------------------------------------
// 1) Islamic 8-pointed Geometric Mandala
// ---------------------------------------------------------------
const Mandala: React.FC<{size: number; color: string; frame: number}> = ({size, color, frame}) => {
  const rotA = frame * 0.06;
  const rotB = -frame * 0.09;
  const spokes = Array.from({length: 16});
  return (
    <svg
      width={size}
      height={size}
      viewBox="-500 -500 1000 1000"
      style={{filter: `drop-shadow(0 0 8px ${color})`}}
    >
      <g fill="none" stroke={color} strokeWidth={1.6} strokeLinejoin="round">
        <circle r={485} />
        <circle r={470} />
        <g transform={`rotate(${rotA})`}>
          <path d={starPath(8, 3, 440)} />
          <path d={starPath(8, 2, 400)} />
          <path d={starPath(8, 3, 300)} />
          {spokes.map((_, i) => {
            const [x1, y1] = pt(300, i * 22.5);
            const [x2, y2] = pt(440, i * 22.5);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
          })}
          {Array.from({length: 8}).map((_, i) => {
            const [x, y] = pt(440, i * 45);
            return <circle key={i} cx={x} cy={y} r={7} />;
          })}
        </g>
        <g transform={`rotate(${rotB})`}>
          <path d={starPath(8, 2, 230)} />
          <path d={starPath(8, 3, 180)} />
          <circle r={120} />
          <circle r={60} />
        </g>
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------
// 2) Masjid-e-Nabawi style silhouette (Gumbad-e-Khizra + Minarey)
// ---------------------------------------------------------------
const dome = (cx: number, base: number, r: number) =>
  `M${cx - r} ${base} C${cx - r} ${base - r * 1.3} ${cx - r * 0.4} ${base - r * 1.55} ${cx} ${
    base - r * 1.6
  } C${cx + r * 0.4} ${base - r * 1.55} ${cx + r} ${base - r * 1.3} ${cx + r} ${base} Z`;

const Minaret: React.FC<{cx: number; h: number}> = ({cx, h}) => {
  const top = 240 - h;
  return (
    <g>
      <rect x={cx - 9} y={top} width={18} height={h} />
      <rect x={cx - 15} y={top + 55} width={30} height={7} />
      <rect x={cx - 13} y={top + 12} width={26} height={5} />
      <path d={`M${cx - 11} ${top} L${cx} ${top - 34} L${cx + 11} ${top} Z`} />
      <circle cx={cx} cy={top - 38} r={4} />
    </g>
  );
};

const Mosque: React.FC<{
  id: string;
  color: string;
  opacity: number;
  width: number;
  glow: string;
}> = ({id, color, opacity, width, glow}) => (
  <svg
    viewBox="0 0 1200 300"
    width={width}
    height={width * 0.25}
    style={{
      position: 'absolute',
      left: 0,
      bottom: 0,
      opacity,
      filter: `drop-shadow(0 0 14px ${glow})`,
    }}
  >
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={color} stopOpacity={0.6} />
        <stop offset="100%" stopColor={color} stopOpacity={0.12} />
      </linearGradient>
    </defs>
    <g fill={`url(#${id})`}>
      {/* Imarat */}
      <rect x={0} y={240} width={1200} height={60} />
      <rect x={230} y={205} width={740} height={40} />
      <rect x={515} y={190} width={170} height={16} />
      {/* Gumbad-e-Khizra */}
      <path d={dome(600, 192, 85)} />
      <rect x={598} y={36} width={4} height={30} />
      <circle cx={600} cy={34} r={5} />
      {/* Chhote gumbad */}
      <path d={dome(400, 206, 45)} />
      <path d={dome(800, 206, 45)} />
      <path d={dome(320, 206, 30)} />
      <path d={dome(880, 206, 30)} />
      {/* Minarey */}
      <Minaret cx={110} h={190} />
      <Minaret cx={1090} h={190} />
      <Minaret cx={250} h={150} />
      <Minaret cx={950} h={150} />
    </g>
  </svg>
);

// ---------------------------------------------------------------
// 3) Hilal (Crescent) + Shooting Star
// ---------------------------------------------------------------
const Crescent: React.FC<{size: number; frame: number; portrait: boolean; width: number; height: number}> = ({
  size,
  frame,
  portrait,
  width,
  height,
}) => {
  const floatY = Math.sin(frame / 70) * 6;
  const left = portrait ? width * 0.58 : width * 0.78;
  const top = (portrait ? height * 0.07 : height * 0.1) + floatY;
  const pulse = 0.85 + 0.15 * Math.sin(frame / 50);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: left - size * 0.6,
          top: top - size * 0.6,
          width: size * 2.2,
          height: size * 2.2,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(190,210,255,0.28) 0%, transparent 65%)',
          opacity: pulse,
        }}
      />
      <svg
        width={size}
        height={size}
        viewBox="0 0 200 200"
        style={{
          position: 'absolute',
          left,
          top,
          filter: 'drop-shadow(0 0 18px rgba(200,220,255,0.9))',
        }}
      >
        <defs>
          <mask id="hilalMask">
            <rect width="200" height="200" fill="white" />
            <circle cx="132" cy="82" r="62" fill="black" />
          </mask>
        </defs>
        <circle cx="100" cy="100" r="72" fill="#F4F7FF" mask="url(#hilalMask)" />
      </svg>
    </>
  );
};

const ShootingStar: React.FC<{frame: number; width: number; height: number; unit: number}> = ({
  frame,
  width,
  height,
  unit,
}) => {
  const CYCLE = 240; // har 8 second (30fps)
  const DUR = 40;
  const cycle = Math.floor(frame / CYCLE);
  const local = frame % CYCLE;
  if (local > DUR) return null;
  const p = local / DUR;
  const sx = width * (0.1 + 0.4 * random(`ssx${cycle}`));
  const sy = height * (0.05 + 0.2 * random(`ssy${cycle}`));
  const travel = width * 0.45 * p;
  const ang = 28;
  const x = sx + travel * Math.cos((ang * Math.PI) / 180);
  const y = sy + travel * Math.sin((ang * Math.PI) / 180);
  const tail = 320 * unit;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - tail,
        top: y,
        width: tail,
        height: 3 * unit,
        borderRadius: 4,
        transformOrigin: '100% 50%',
        transform: `rotate(${ang}deg)`,
        background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.95))',
        boxShadow: '0 0 12px rgba(220,230,255,0.9)',
        opacity: Math.sin(Math.PI * p),
      }}
    />
  );
};

// ---------------------------------------------------------------
// 4) Mihrab Arch + Sunburst (Sufi Amber)
// ---------------------------------------------------------------
const MihrabArch: React.FC<{h: number; color: string; frame: number}> = ({h, color, frame}) => {
  const w = h * (600 / 900);
  const breathe = 1 + 0.025 * Math.sin(frame / 45);
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 600 900"
      style={{
        transform: `scale(${breathe})`,
        filter: `drop-shadow(0 0 18px ${color}) drop-shadow(0 0 40px ${color})`,
      }}
    >
      <g fill="none" stroke={color} strokeLinejoin="round" strokeLinecap="round">
        <path
          d="M60 880 V380 C60 200 200 90 300 30 C400 90 540 200 540 380 V880"
          strokeWidth={5}
          opacity={0.9}
        />
        <path
          d="M95 880 V385 C95 225 215 125 300 72 C385 125 505 225 505 385 V880"
          strokeWidth={2.5}
          opacity={0.6}
        />
        <path
          d="M130 880 V390 C130 250 230 160 300 114 C370 160 470 250 470 390 V880"
          strokeWidth={1.5}
          opacity={0.4}
        />
        <circle cx={300} cy={12} r={6} strokeWidth={2} opacity={0.8} />
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------
// 5) Arabesque corner + double-line arch (Minimal Pearl)
// ---------------------------------------------------------------
const Arabesque: React.FC<{color: string; draw: number}> = ({color, draw}) => {
  const common = {
    fill: 'none',
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    pathLength: 1,
    strokeDasharray: 1,
    strokeDashoffset: draw,
  };
  const petals = Array.from({length: 8});
  return (
    <svg width={220} height={220} viewBox="0 0 220 220">
      <path d="M10 10 C90 10 150 40 150 100 C150 140 110 150 100 120 C92 95 120 80 135 95" {...common} />
      <path d="M10 10 C10 90 40 150 100 150 C140 150 150 110 120 100 C95 92 80 120 95 135" {...common} />
      <path d="M10 10 C60 40 90 70 110 110" {...common} opacity={0.7} />
      <path d="M150 100 C175 100 195 85 205 60" {...common} opacity={0.7} />
      <path d="M100 150 C100 175 85 195 60 205" {...common} opacity={0.7} />
      {/* Chhota phool */}
      <g transform="translate(34 34)" opacity={1 - draw * 0.0}>
        {petals.map((_, i) => (
          <ellipse
            key={i}
            cx={0}
            cy={-13}
            rx={4}
            ry={10}
            transform={`rotate(${i * 45})`}
            fill="none"
            stroke={color}
            strokeWidth={1.3}
            opacity={draw < 0.3 ? 1 : 0.9}
          />
        ))}
        <circle r={3.5} fill={color} />
      </g>
      <circle cx={205} cy={60} r={3} fill={color} />
      <circle cx={60} cy={205} r={3} fill={color} />
    </svg>
  );
};

const DoubleArch: React.FC<{h: number; color: string; draw: number}> = ({h, color, draw}) => {
  const w = h * 0.6;
  const common = {
    fill: 'none',
    stroke: color,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    pathLength: 1,
    strokeDasharray: 1,
    strokeDashoffset: draw,
  };
  return (
    <svg width={w} height={h} viewBox="0 0 600 1000">
      <path d="M40 980 V420 C40 240 170 120 300 40 C430 120 560 240 560 420 V980" strokeWidth={2.5} {...common} />
      <path d="M64 980 V424 C64 256 184 144 300 72 C416 144 536 256 536 424 V980" strokeWidth={1.2} {...common} opacity={0.7} />
    </svg>
  );
};

// ---------------------------------------------------------------
// 6) Sacred Geometry Ring (Shorts Noir)
// ---------------------------------------------------------------
const SacredRing: React.FC<{size: number; color: string; frame: number}> = ({size, color, frame}) => {
  const rotA = frame * 0.18;
  const rotB = -frame * 0.28;
  return (
    <svg
      width={size}
      height={size}
      viewBox="-500 -500 1000 1000"
      style={{filter: `drop-shadow(0 0 10px ${color})`}}
    >
      <g fill="none" stroke={color} strokeWidth={2.2} strokeLinejoin="round">
        <circle r={485} opacity={0.9} />
        <circle r={462} opacity={0.5} />
        <g transform={`rotate(${rotA})`}>
          <path d={starPath(12, 5, 440)} opacity={0.9} />
          <path d={starPath(12, 3, 350)} opacity={0.6} />
          {Array.from({length: 24}).map((_, i) => {
            const [x, y] = pt(473, i * 15);
            return <circle key={i} cx={x} cy={y} r={4} fill={color} stroke="none" />;
          })}
        </g>
        <g transform={`rotate(${rotB})`}>
          <path d={starPath(6, 2, 260)} opacity={0.85} />
          <circle r={190} opacity={0.6} />
          <path d={starPath(8, 3, 150)} opacity={0.8} />
        </g>
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------
// 7) Moonlight Lake: chand, mist, masjid silhouette, paani ka aks
//    (1080x1920 ke hisaab se bana hai, bade/chhote frame par khud scale hota hai)
// ---------------------------------------------------------------
const LAKE_H = 1185; // horizon = 1920 ka taqreeban 61.7%

const MoonlightLake: React.FC<{frame: number; width: number; height: number}> = ({
  frame,
  width,
  height,
}) => {
  const moonY = 375 + Math.sin(frame / 80) * 4;
  const glowPulse = 0.85 + 0.15 * Math.sin(frame / 55);

  const mist = [
    {cx: 300, cy: 540, rx: 330, ry: 39, amp: 46, speed: 170, ph: 0, op: 0.34},
    {cx: 810, cy: 630, rx: 300, ry: 33, amp: 40, speed: 140, ph: 2, op: 0.3},
    {cx: 470, cy: 770, rx: 380, ry: 30, amp: 52, speed: 210, ph: 4, op: 0.18},
  ];

  // Chand ke aks ki patti: shimmer karti hui chhoti chhoti lakeerain
  const strips = Array.from({length: 28}, (_, i) => {
    const p = i / 27;
    const w = (70 + 90 * Math.abs(Math.sin(frame / 17 + i * 0.9))) * (1 - p * 0.35);
    const o = (0.55 - p * 0.5) * (0.6 + 0.4 * Math.sin(frame / 11 + i * 1.3));
    return {y: LAKE_H + 16 + i * 24, w, o: Math.max(0, o)};
  });

  // Paani ki patli ripple lines
  const ripples = Array.from({length: 12}, (_, i) => {
    const y = 1275 + i * 50;
    const len = 200 + random(`rl${i}`) * 260;
    const x1 = 40 + random(`rx${i}`) * (1000 - len) + Math.sin(frame / 50 + i) * 18;
    const o = 0.14 + 0.16 * (0.5 + 0.5 * Math.sin(frame / 30 + i * 2));
    return {y, x1, x2: x1 + len, o};
  });

  const turb = `0.004 ${(0.05 + 0.006 * Math.sin(frame / 45)).toFixed(4)}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 1080 1920"
      preserveAspectRatio="xMidYMid slice"
      style={{position: 'absolute', left: 0, top: 0}}
    >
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

        {/* Masjid silhouette: beech mein bada gumbad, chhote gumbad, minarey */}
        <g id="mlSky" fill="#020a10">
          <rect x="150" y="1135" width="780" height="52" />
          <path d="M420 1135 C420 1050 480 1008 540 1005 C600 1008 660 1050 660 1135Z" />
          <rect x="538" y="948" width="4" height="60" />
          <circle cx="540" cy="942" r="8" />
          <path d="M255 1135 C255 1095 285 1077 315 1074 C345 1077 375 1095 375 1135Z" />
          <path d="M705 1135 C705 1095 735 1077 765 1074 C795 1077 825 1095 825 1135Z" />
          {/* bahar ke bade minarey */}
          <rect x="88" y="900" width="32" height="290" />
          <path d="M82 900 L104 820 L126 900Z" />
          <rect x="78" y="990" width="52" height="12" />
          <rect x="960" y="900" width="32" height="290" />
          <path d="M954 900 L976 820 L998 900Z" />
          <rect x="950" y="990" width="52" height="12" />
          {/* andar ke chhote minarey */}
          <rect x="206" y="1030" width="18" height="160" />
          <path d="M203 1030 L215 980 L227 1030Z" />
          <rect x="856" y="1030" width="18" height="160" />
          <path d="M853 1030 L865 980 L877 1030Z" />
        </g>
      </defs>

      {/* Chand ka glow aur chand (halke craters ke sath) */}
      <ellipse cx="540" cy={moonY} rx="520" ry="520" fill="url(#mlGlow)" opacity={glowPulse} />
      <circle cx="540" cy={moonY} r="129" fill="url(#mlMoon)" />
      <circle cx="504" cy={moonY - 27} r="21" fill="#e8dcb8" opacity="0.5" />
      <circle cx="588" cy={moonY + 39} r="30" fill="#e8dcb8" opacity="0.45" />
      <circle cx="558" cy={moonY - 54} r="13.5" fill="#e8dcb8" opacity="0.4" />

      {/* Mist / badal: ahista se tairte hue */}
      <g filter="url(#mlMist)">
        {mist.map((m, i) => (
          <ellipse
            key={i}
            cx={m.cx + Math.sin(frame / m.speed + m.ph) * m.amp}
            cy={m.cy}
            rx={m.rx}
            ry={m.ry}
            fill="#9fc3cc"
            opacity={m.op}
          />
        ))}
      </g>

      {/* Paani */}
      <rect x="0" y={LAKE_H} width="1080" height={1920 - LAKE_H} fill="url(#mlWater)" />

      {/* Masjid ka ulta aks (ripple ke sath) */}
      <g transform={`translate(0 ${LAKE_H * 2}) scale(1 -1)`} opacity="0.42" filter="url(#mlRipple)">
        <use href="#mlSky" />
      </g>
      {/* Gehraai ke sath aks halka hota hua */}
      <rect x="0" y={LAKE_H} width="1080" height="720" fill="url(#mlDepth)" />

      {/* Chand ki roshni ka vertical aks */}
      <path d={`M470 ${LAKE_H + 6} L610 ${LAKE_H + 6} L585 1900 L495 1900Z`} fill="url(#mlCol)" filter="url(#mlBlur)" />
      {strips.map((s, i) => (
        <rect key={i} x={540 - s.w / 2} y={s.y} width={s.w} height={7} rx={3.5} fill="#fff4d0" opacity={s.o} />
      ))}

      {/* Patli horizontal ripple lines */}
      <g stroke="#8fc4cf" strokeWidth="2" strokeLinecap="round">
        {ripples.map((r, i) => (
          <line key={i} x1={r.x1} y1={r.y} x2={r.x2} y2={r.y} opacity={r.o} />
        ))}
      </g>

      {/* Asal masjid silhouette + kinare ki gehri patti */}
      <use href="#mlSky" />
      <rect x="0" y={LAKE_H} width="1080" height="58" fill="#020a10" />
    </svg>
  );
};

// ---------------------------------------------------------------
// Theme ke hisab se art layer
// ---------------------------------------------------------------
const ThemeArt: React.FC<{theme: Theme}> = ({theme}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const unit = Math.min(width, height) / 1080;
  const portrait = height > width;
  const cx = width / 2;
  const cy = portrait ? height * 0.45 : height * 0.5;
  const fade = interpolate(frame, [0, 45], [0, 1], {extrapolateRight: 'clamp'});
  const draw = interpolate(frame, [0, 90], [1, 0], {extrapolateRight: 'clamp'});

  switch (theme.id) {
    case 'YT-RoyalEmerald': {
      const size = Math.min(width, height) * 0.95;
      return (
        <AbsoluteFill style={{opacity: fade}}>
          <div style={{position: 'absolute', left: cx - size / 2, top: cy - size / 2, opacity: 0.12}}>
            <Mandala size={size} color="#D4AF37" frame={frame} />
          </div>
          <Mosque id="mosqueGold" color="#D4AF37" opacity={0.4} width={width} glow="rgba(212,175,55,0.5)" />
        </AbsoluteFill>
      );
    }

    case 'FB-MadinahNight': {
      return (
        <AbsoluteFill style={{opacity: fade}}>
          <Crescent size={200 * unit} frame={frame} portrait={portrait} width={width} height={height} />
          <ShootingStar frame={frame} width={width} height={height} unit={unit} />
          <Mosque id="mosqueSilver" color="#B8C4DC" opacity={0.3} width={width} glow="rgba(150,175,235,0.4)" />
        </AbsoluteFill>
      );
    }

    case 'TT-SufiAmber': {
      const archH = Math.min(height * 0.72, width * 1.5);
      const sunRot = frame * 0.05;
      const maskImg = `radial-gradient(circle at 50% ${(cy / height) * 100}%, #000 0%, transparent 68%)`;
      return (
        <AbsoluteFill style={{opacity: fade}}>
          <AbsoluteFill
            style={{
              background: `repeating-conic-gradient(from ${sunRot}deg at 50% ${
                (cy / height) * 100
              }%, rgba(255,200,110,0.17) 0deg 5deg, transparent 5deg 15deg)`,
              WebkitMaskImage: maskImg,
              maskImage: maskImg,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: cx - archH * 0.5,
              top: cy - archH * 0.5,
              width: archH,
              height: archH,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,190,90,0.3) 0%, transparent 65%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: cx - (archH * (600 / 900)) / 2,
              top: cy - archH / 2,
            }}
          >
            <MihrabArch h={archH} color="#FFC857" frame={frame} />
          </div>
        </AbsoluteFill>
      );
    }

    case 'IG-MinimalPearl': {
      const archH = height * 0.78;
      const col = '#D9A88F';
      const inset = 60 * unit;
      const s = 1.1 * unit;
      const breathe = 0.5 + 0.1 * Math.sin(frame / 60);
      const corner = (pos: React.CSSProperties, flip: string, key: string) => (
        <div
          key={key}
          style={{
            position: 'absolute',
            ...pos,
            width: 220 * s,
            height: 220 * s,
            transform: flip,
            transformOrigin: 'center',
            opacity: breathe,
          }}
        >
          <div style={{transform: `scale(${s})`, transformOrigin: 'top left'}}>
            <Arabesque color={col} draw={draw} />
          </div>
        </div>
      );
      return (
        <AbsoluteFill style={{opacity: fade}}>
          <div
            style={{
              position: 'absolute',
              left: cx - (archH * 0.6) / 2,
              top: height * 0.1,
              opacity: 0.55,
            }}
          >
            <DoubleArch h={archH} color={col} draw={draw} />
          </div>
          {corner({left: inset, top: inset}, 'none', 'tl')}
          {corner({right: inset, top: inset}, 'scaleX(-1)', 'tr')}
          {corner({left: inset, bottom: inset}, 'scaleY(-1)', 'bl')}
          {corner({right: inset, bottom: inset}, 'scale(-1,-1)', 'br')}
        </AbsoluteFill>
      );
    }

    case 'YT-ShortsNoir': {
      const size = Math.min(width, height) * 0.88;
      const beatOp = 0.85 + 0.15 * Math.sin(frame / 20);
      const maskImg = `radial-gradient(circle at 50% ${(cy / height) * 100}%, #000 0%, transparent 70%)`;
      return (
        <AbsoluteFill style={{opacity: fade}}>
          <AbsoluteFill
            style={{
              background: `repeating-conic-gradient(from ${frame * 0.12}deg at 50% ${
                (cy / height) * 100
              }%, rgba(255,215,120,0.22) 0deg 3deg, transparent 3deg 12deg)`,
              WebkitMaskImage: maskImg,
              maskImage: maskImg,
              opacity: beatOp,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: cx - size / 2,
              top: cy - size / 2,
              opacity: 0.4,
            }}
          >
            <SacredRing size={size} color="#E0B84C" frame={frame} />
          </div>
        </AbsoluteFill>
      );
    }

    case 'IG-MoonlightLake': {
      return (
        <AbsoluteFill style={{opacity: fade}}>
          <MoonlightLake frame={frame} width={width} height={height} />
        </AbsoluteFill>
      );
    }

    default:
      return null;
  }
};

// ---------------------------------------------------------------
// Main Background
// ---------------------------------------------------------------
export const Background: React.FC<{theme: Theme}> = ({theme}) => {
  const frame = useCurrentFrame();
  const {width, height, durationInFrames} = useVideoConfig();
  const unit = Math.min(width, height) / 1080;

  const {gradients, rays, particles: P, layout, palette} = theme;
  const zoom = interpolate(frame, [0, durationInFrames], [1, layout.backgroundZoomTo]);
  const twinkleSpeed = P.kind === 'stars' ? 35 : P.kind === 'sparks' ? 12 : 25;

  // Moonlight Lake mein sitare sirf aasman mein aur chand ke disc ke bahar rahein
  const isLake = theme.id === 'IG-MoonlightLake';
  const yMax = isLake ? 0.58 : 1;

  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: palette.bgDeep}}>
      {/* Gradient layers */}
      <AbsoluteFill style={{transform: `scale(${zoom})`, background: gradients.base}} />
      <AbsoluteFill style={{background: gradients.overlay}} />
      <AbsoluteFill style={{background: gradients.glow}} />

      {/* Theme ka custom SVG art */}
      <ThemeArt theme={theme} />

      {/* Light rays */}
      {rays.enabled && rays.angles.length > 0
        ? rays.angles.map((angle, i) => {
            const w = rays.width * unit;
            const sway = Math.sin(frame / 120 + i * 1.7) * 4;
            const op = rays.opacity * (0.7 + 0.3 * Math.sin(frame / 80 + i * 2.1));
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  top: -height * 0.1,
                  left: width / 2 - w / 2,
                  width: w,
                  height: height * 1.6,
                  transformOrigin: '50% 0%',
                  transform: `rotate(${angle + sway}deg)`,
                  background: `linear-gradient(to bottom, ${rays.color}, transparent 80%)`,
                  filter: `blur(${rays.blur * unit}px)`,
                  mixBlendMode: 'screen',
                  opacity: op * 5,
                }}
              />
            );
          })
        : null}

      {/* Particles */}
      {Array.from({length: P.count}).map((_, i) => {
        const size = (P.minSize + random(`s${i}`) * (P.maxSize - P.minSize)) * unit;
        const speedMul = 0.6 + random(`v${i}`) * 0.8;
        const baseX = random(`x${i}`) * width;
        const baseY = random(`y${i}`) * height * yMax;
        const phase = random(`p${i}`) * Math.PI * 2;
        const color = P.colors[Math.floor(random(`c${i}`) * P.colors.length)];
        const travel = frame * P.speed * speedMul * KIND_SPEED[P.kind] * unit;

        let x = baseX;
        let y = baseY;
        if (P.direction === 'up') {
          y = wrap(baseY - travel, height);
          x = baseX + Math.sin(frame / 60 + phase) * P.sway * unit;
        } else if (P.direction === 'drift') {
          y = wrap(baseY - travel, height);
          x = wrap(baseX + travel * 0.6, width) + Math.sin(frame / 70 + phase) * P.sway * unit;
        } else {
          x = baseX + Math.sin(frame / 90 + phase) * P.sway * unit;
          y = baseY + Math.cos(frame / 110 + phase) * P.sway * unit;
        }

        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame / twinkleSpeed + phase));
        const edge =
          P.direction === 'twinkle'
            ? 1
            : Math.min(1, y / (height * 0.1), (height - y) / (height * 0.1));

        // Chand ke disc ke upar koi sitara na aaye
        const nearMoon = isLake && Math.hypot(x - width / 2, y - height * 0.195) < 150 * unit;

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
              boxShadow: `0 0 ${size * P.glow}px ${color}`,
              opacity: nearMoon ? 0 : Math.max(0, twinkle * P.opacity * edge),
            }}
          />
        );
      })}

      {/* Frame */}
      {layout.frame ? (
        <AbsoluteFill
          style={{
            margin: layout.frameInset * unit,
            border: `1px solid ${layout.frameColor}`,
            borderRadius: 6,
          }}
        />
      ) : null}

      {/* Vignette */}
      <AbsoluteFill style={{background: gradients.vignette}} />
    </AbsoluteFill>
  );
};