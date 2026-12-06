import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {isPortrait} from './themes';
import type {Theme} from './themes';

type Props = {
  theme: Theme;
  naatTitle: string;
  reciterName: string;
  durationSec?: number; // intro kitni der rahe (default 3.5 second)
};

const BISMILLAH = 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْمِ';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.out(Easing.cubic);

export const IntroOverlay: React.FC<Props> = ({theme, naatTitle, reciterName, durationSec = 3.5}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const total = Math.round(durationSec * fps);
  if (frame >= total) return null;

  const sec = frame / fps;
  const portrait = isPortrait(theme);
  const {palette, fonts} = theme;

  // Poore intro ka fade in / fade out
  const envelope = interpolate(sec, [0, 0.5, durationSec - 0.6, durationSec], [0, 1, 1, 0], clamp);

  const words = BISMILLAH.split(' ');

  // Size: landscape aur portrait ke liye alag
  const bismSize = portrait ? 62 : 78;
  const titleSize = portrait ? 38 : 42;
  const reciterSize = portrait ? 24 : 26;
  const top = portrait ? 150 : 56;

  const dividerW = interpolate(sec, [0.8, 1.6], [0, portrait ? 300 : 380], {...clamp, easing: ease});

  // Title: letter-spacing tang hota hua + upar uthta hua
  const titleP = interpolate(sec, [0.9, 1.7], [0, 1], {...clamp, easing: ease});
  const titleSpacing = interpolate(titleP, [0, 1], [16, 4]);

  const reciterP = interpolate(sec, [1.4, 2.1], [0, 1], {...clamp, easing: ease});

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* Halka andhera taake likhai saaf nazar aaye */}
      <AbsoluteFill
        style={{
          opacity: envelope * 0.6,
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.35) 45%, transparent 70%)',
        }}
      />

      <AbsoluteFill style={{opacity: envelope, alignItems: 'center', paddingTop: top}}>
        {/* Bismillah: lafz ba lafz reveal + shimmer */}
        <div
          dir="rtl"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            columnGap: portrait ? 18 : 26,
            maxWidth: portrait ? 940 : 1500,
            filter: `drop-shadow(0 0 22px ${palette.accent}88) drop-shadow(0 3px 10px rgba(0,0,0,0.8))`,
          }}
        >
          {words.map((w, i) => {
            const start = 0.2 + i * 0.18;
            const p = interpolate(sec, [start, start + 0.7], [0, 1], {...clamp, easing: ease});
            const sweepStart = 1.2 + i * 0.12;
            const pos = interpolate(sec, [sweepStart, sweepStart + 0.9], [0, 100], clamp);
            return (
              <span
                key={i}
                style={{
                  fontFamily: fonts.arabic,
                  fontSize: bismSize,
                  lineHeight: 1.9,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 26}px) scale(${0.94 + 0.06 * p})`,
                  filter: `blur(${(1 - p) * 10}px)`,
                  color: 'transparent',
                  WebkitTextFillColor: 'transparent',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  backgroundRepeat: 'no-repeat',
                  backgroundImage: `linear-gradient(105deg, transparent 38%, rgba(255,255,255,0.95) 50%, transparent 62%), linear-gradient(180deg, ${palette.urduActive}, ${palette.arabic})`,
                  backgroundSize: '250% 100%, 100% 100%',
                  backgroundPosition: `${pos}% 0, 0 0`,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>

        {/* Divider */}
        <div
          style={{
            width: dividerW,
            height: 1,
            margin: '4px 0 18px',
            background: `linear-gradient(to right, transparent, ${palette.accent}, transparent)`,
          }}
        />

        {/* Naat ka Title */}
        <div
          style={{
            fontFamily: fonts.footer,
            fontSize: titleSize,
            letterSpacing: titleSpacing,
            color: palette.roman,
            textAlign: 'center',
            maxWidth: portrait ? 900 : 1400,
            lineHeight: 1.35,
            opacity: titleP,
            transform: `translateY(${(1 - titleP) * 18}px)`,
            textShadow: '0 2px 14px rgba(0,0,0,0.85)',
          }}
        >
          {naatTitle}
        </div>

        {/* Naat Khuwaan */}
        <div
          style={{
            marginTop: 16,
            textAlign: 'center',
            opacity: reciterP,
            transform: `translateY(${(1 - reciterP) * 14}px)`,
          }}
        >
          <div
            style={{
              fontFamily: fonts.roman,
              fontStyle: 'italic',
              fontSize: reciterSize * 0.8,
              letterSpacing: 2,
              color: palette.roman,
              opacity: 0.75,
            }}
          >
            Recited by
          </div>
          <div
            style={{
              fontFamily: fonts.footer,
              fontSize: reciterSize,
              letterSpacing: 7,
              textTransform: 'uppercase',
              color: palette.footer,
              textShadow: '0 2px 10px rgba(0,0,0,0.85)',
            }}
          >
            {reciterName}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};