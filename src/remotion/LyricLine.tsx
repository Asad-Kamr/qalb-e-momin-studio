import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  interpolateColors,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {Extra} from './data/translations';
import {isPortrait} from './themes';
import type {DividerStyle, Theme} from './themes';
import type {Segment, Word} from './types';

type Props = {
  segment: Segment;
  extra?: Extra;
  startSec: number; // is Sequence ka absolute start (seconds)
  durationInFrames: number;
  theme: Theme;
  showLightSweep?: boolean;
  wordByWordReveal?: boolean;
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// wordByWordReveal ON ho to har lafz itne seconds mein fade-in + pop hota hai
const WORD_REVEAL_SEC = 0.45;

// 'rgba(255,200,80,1)' ka alpha badalne ke liye
const withAlpha = (rgba: string, a: number): string => {
  const m = rgba.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  return m ? `rgba(${m[1]},${m[2]},${m[3]},${Math.max(0, Math.min(1, a))})` : rgba;
};

const getWords = (seg: Segment): Word[] => {
  if (seg.words && seg.words.length > 0) {
    return seg.words.map((w) => ({...w, word: w.word.trim()})).filter((w) => w.word);
  }
  const parts = seg.text.trim().split(/\s+/);
  const step = (seg.end - seg.start) / parts.length;
  return parts.map((p, i) => ({
    word: p,
    start: seg.start + i * step,
    end: seg.start + (i + 1) * step,
  }));
};

const Divider: React.FC<{style: DividerStyle; color: string}> = ({style, color}) => {
  if (style === 'none') return null;
  if (style === 'line') {
    return (
      <div
        style={{
          width: 260,
          height: 1,
          background: `linear-gradient(to right, transparent, ${color}, transparent)`,
          opacity: 0.9,
        }}
      />
    );
  }
  if (style === 'dots') {
    return (
      <svg width={120} height={16} viewBox="0 0 120 16" style={{opacity: 0.9}}>
        <circle cx="30" cy="8" r="3" fill={color} />
        <circle cx="60" cy="8" r="4.5" fill={color} />
        <circle cx="90" cy="8" r="3" fill={color} />
      </svg>
    );
  }
  return (
    <svg width={260} height={20} viewBox="0 0 260 20" style={{opacity: 0.85}}>
      <line x1="0" y1="10" x2="105" y2="10" stroke={color} strokeWidth="1" />
      <rect
        x="123"
        y="3"
        width="14"
        height="14"
        transform="rotate(45 130 10)"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
      />
      <line x1="155" y1="10" x2="260" y2="10" stroke={color} strokeWidth="1" />
    </svg>
  );
};

export const LyricLine: React.FC<Props> = ({
  segment,
  extra,
  startSec,
  durationInFrames,
  theme,
  showLightSweep = true,
  wordByWordReveal = true,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const k = isPortrait(theme) ? 'portrait' : 'landscape';
  const {palette, fonts, typography: T, glow, card, reveal, layout} = theme;

  const local = frame / fps; // is sher ke shuru se seconds
  const t = startSec + local; // absolute time (seconds)
  const fi = Math.min(Math.round(reveal.fadeInSec * fps), durationInFrames / 3);
  const fo = Math.min(Math.round(reveal.fadeOutSec * fps), durationInFrames / 3);

  const opacity = interpolate(frame, [0, fi, durationInFrames - fo, durationInFrames], [0, 1, 1, 0], clamp);
  const kenBurns = interpolate(frame, [0, durationInFrames], [1, reveal.zoomTo], clamp);
  const blur = interpolate(frame, [0, fi], [reveal.blurFrom, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const lift = interpolate(frame, [0, fi], [reveal.liftPx, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  // 'punch' style: halka pop-in
  const intro =
    reveal.style === 'punch'
      ? interpolate(frame, [0, fi], [0.88, 1], {...clamp, easing: Easing.out(Easing.back(1.6))})
      : 1;

  const words = getWords(segment);

  // Lafz ka reveal progress (0 -> 1). OFF ho to hamesha 1 (purana tareeqa)
  const revealProgress = (w: Word): number =>
    wordByWordReveal
      ? interpolate(t, [w.start, w.start + WORD_REVEAL_SEC], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        })
      : 1;

  // Fade-in + halka upward pop/scale (OFF ho to kuch nahi lagta)
  const wordMotion = (pr: number): React.CSSProperties =>
    wordByWordReveal
      ? {
          opacity: pr,
          transform: `translateY(${(1 - pr) * 18}px) scale(${0.86 + 0.14 * pr})`,
          transformOrigin: '50% 60%',
        }
      : {};
  const urduWidth = T.maxWidth[k];

  // Urdu line ke dono layers (neeche wali text + oopar wali shimmer) ki common style
  const urduBox: React.CSSProperties = {
    direction: 'rtl',
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: T.wordGap[k],
    fontFamily: fonts.urdu,
    fontSize: T.urduSize[k],
    fontWeight: T.urduWeight,
    lineHeight: T.urduLineHeight,
  };

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: layout.padBottom[k],
      }}
    >
      {/* Wrapper: opacity + move + (agar enabled ho to) glass card */}
      <div
        style={{
          opacity,
          transform: `translateY(${lift}px) scale(${kenBurns * intro})`,
          boxSizing: 'border-box',
          maxWidth: card.enabled ? urduWidth + card.padding * 2 : urduWidth,
          ...(card.enabled
            ? {
                padding: card.padding,
                background: card.background,
                border: card.border,
                borderRadius: card.radius,
                boxShadow: card.shadow,
                backdropFilter: `blur(${card.blur}px)`,
                WebkitBackdropFilter: `blur(${card.blur}px)`,
              }
            : {}),
        }}
      >
        <div
          style={{
            filter: `blur(${blur}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: k === 'portrait' ? 30 : 26,
            textAlign: 'center',
          }}
        >
          {/* Arabic (optional) */}
          {extra?.arabic ? (
            <div
              style={{
                direction: 'rtl',
                fontFamily: fonts.arabic,
                fontSize: T.arabicSize[k],
                lineHeight: 1.6,
                color: palette.arabic,
                textShadow: glow.arabic,
              }}
            >
              {extra.arabic}
            </div>
          ) : null}

          {/* Urdu: lafz ba lafz glow + light sweep */}
          <div style={{position: 'relative'}}>
            <div style={urduBox}>
              {words.map((w, i) => {
                const p = interpolate(t, [w.start, w.start + reveal.wordGlowSec], [0, 1], clamp);
                const pr = revealProgress(w);
                // reveal ke dauran gold glow ka halka pulse
                const pop = wordByWordReveal ? Math.sin(Math.PI * pr) : 0;
                const gp = Math.min(1, p + 0.6 * pop);
                const color = interpolateColors(p, [0, 1], [palette.urduIdle, palette.urduActive]);
                const strong = withAlpha(glow.activeColor, glow.activeStrength * gp);
                const soft = withAlpha(glow.activeColor, glow.activeStrength * gp * 0.6);
                return (
                  <span
                    key={i}
                    style={{
                      ...wordMotion(pr),
                      color,
                      textShadow: `0 0 ${glow.activeRadius * (p + 0.8 * pop)}px ${strong}, 0 0 ${
                        glow.activeRadius * 0.4 * (p + 0.8 * pop)
                      }px ${soft}, ${glow.shadow}`,
                    }}
                  >
                    {w.word}
                  </span>
                );
              })}
            </div>

            {/* Shimmer: wohi text upar se, sirf roshni ki patti ke sath */}
            {showLightSweep ? (
              <div aria-hidden="true" style={{...urduBox, position: 'absolute', inset: 0}}>
                {words.map((w, i) => {
                  // RTL mein pehla lafz sab se right par hota hai, is liye sweep right se left chalta hai
                  const sweepStart = 0.35 + i * 0.16;
                  const pos = interpolate(local, [sweepStart, sweepStart + 1.0], [0, 100], {
                    ...clamp,
                    easing: Easing.inOut(Easing.quad),
                  });
                  return (
                    <span
                      key={i}
                      style={{
                        ...wordMotion(revealProgress(w)),
                        color: 'transparent',
                        WebkitTextFillColor: 'transparent',
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        backgroundRepeat: 'no-repeat',
                        backgroundImage:
                          'linear-gradient(105deg, transparent 40%, rgba(255,250,230,0.95) 50%, transparent 60%)',
                        backgroundSize: '300% 100%',
                        backgroundPosition: `${pos}% 0`,
                      }}
                    >
                      {w.word}
                    </span>
                  );
                })}
              </div>
            ) : null}
          </div>

          <Divider style={layout.divider} color={palette.accent} />

          {/* Roman English */}
          {extra?.roman ? (
            <div
              style={{
                fontFamily: fonts.roman,
                fontStyle: T.romanItalic ? 'italic' : 'normal',
                fontWeight: T.romanWeight,
                fontSize: T.romanSize[k],
                letterSpacing: T.romanLetterSpacing,
                lineHeight: 1.4,
                color: palette.roman,
                textShadow: glow.roman,
              }}
            >
              {extra.roman}
            </div>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};