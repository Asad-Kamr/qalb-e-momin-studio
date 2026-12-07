import React, {useMemo} from 'react';
import * as Remotion from 'remotion';
import {AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import raw from './data/naat_lyrics.json';
import {extras} from './data/translations';
import {Background} from './Background';
import {SceneBackground} from './SceneBackground';
import {AudioVisualizer} from './AudioVisualizer';
import {IntroOverlay} from './IntroOverlay';
import {LyricLine} from './LyricLine';
import {THEMES, isPortrait} from './themes';
import type {NaatProps, Segment} from './types';

// Naye Remotion mein Html5Audio hai, purane mein Audio. Dono par chalega.
const AudioPlayer: React.ComponentType<{src: string}> =
  (Remotion as any).Html5Audio ?? (Remotion as any).Audio;

const hasArabicScript = (s: string) => /[\u0600-\u06FF]/.test(s);

export const NaatVideo: React.FC<NaatProps> = ({
  themeId,
  channelName,
  naatTitle,
  reciterName,
  showIntro,
  showVisualizer,
  showLightSweep,
  dynamicScenes,
}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();

  const theme = THEMES[themeId as keyof typeof THEMES] ?? THEMES['YT-RoyalEmerald'];
  const k = isPortrait(theme) ? 'portrait' : 'landscape';

  const items = useMemo(() => {
    const segs = ((raw as unknown as Segment[]) ?? []).filter(
      (s) => typeof s.text === 'string' && s.text.trim().length > 0,
    );
    return segs.map((s, i) => {
      const next = segs[i + 1];
      const startSec = Math.max(0, s.start - 0.25);
      const endSec = next
        ? Math.min(Math.max(s.end, next.start - 0.25), s.end + 3)
        : s.end + 2;
      const from = Math.round(startSec * fps);
      const duration = Math.max(Math.round(1 * fps), Math.round((endSec - startSec) * fps));
      return {seg: s, startSec, from, duration};
    });
  }, [fps]);

  const footerOpacity = interpolate(frame, [0, 45], [0, 0.95], {extrapolateRight: 'clamp'});

  // Channel ka naam Urdu mein ho to Nastaliq font mein saaf dikhao
  const urduFooter = hasArabicScript(channelName);

  return (
    <AbsoluteFill style={{backgroundColor: theme.palette.bgDeep}}>
      <AudioPlayer src={staticFile('naat.mp4')} />

      {/* ON: har sher ke meaning ke mutabiq badalte scenes. OFF: purana theme-based background */}
      {dynamicScenes ? <SceneBackground theme={theme} /> : <Background theme={theme} />}

      {/* Audio-reactive visualizer (switch se on/off) */}
      {showVisualizer ? <AudioVisualizer theme={theme} src={staticFile('naat.mp4')} /> : null}

      {items.map(({seg, startSec, from, duration}) => (
        <Sequence key={seg.id} from={from} durationInFrames={duration}>
          <LyricLine
            segment={seg}
            extra={extras[seg.id]}
            startSec={startSec}
            durationInFrames={duration}
            theme={theme}
            showLightSweep={showLightSweep}
          />
        </Sequence>
      ))}

      {/* Channel ka naam */}
      <div
        dir={urduFooter ? 'rtl' : 'ltr'}
        style={{
          position: 'absolute',
          bottom: theme.layout.footerBottom[k] - (urduFooter ? 12 : 0),
          width: '100%',
          textAlign: 'center',
          opacity: footerOpacity,
          color: theme.palette.footer,
          ...(urduFooter
            ? {
                fontFamily: theme.fonts.urdu,
                fontSize: theme.layout.footerSize[k] * 1.5,
                lineHeight: 1.6,
                fontWeight: 700,
                textShadow: `0 0 18px ${theme.palette.accent}99, 0 2px 10px rgba(0,0,0,0.85)`,
              }
            : {
                fontFamily: theme.fonts.footer,
                fontSize: theme.layout.footerSize[k],
                letterSpacing: theme.layout.footerLetterSpacing,
                textTransform: 'uppercase',
              }),
        }}
      >
        {channelName}
      </div>

      {/* Shuru ke 3.5 second ka intro (sab se upar, switch se on/off) */}
      {showIntro ? (
        <Sequence from={0} durationInFrames={Math.round(3.5 * fps)}>
          <IntroOverlay theme={theme} naatTitle={naatTitle} reciterName={reciterName} durationSec={3.5} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};