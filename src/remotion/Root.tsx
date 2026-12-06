import React from 'react';
import {Composition, staticFile} from 'remotion';
import type {CalculateMetadataFunction} from 'remotion';
import {getAudioDurationInSeconds} from '@remotion/media-utils';
import {NaatVideo} from './NaatVideo';
import {THEMES, THEME_IDS} from './themes';
import {NAAT_DEFAULTS, naatSchema} from './types';
import type {NaatProps} from './types';

// naat.mp4 ki asal length ke mutabiq video ki duration khud set hoti hai
const calculateMetadata: CalculateMetadataFunction<NaatProps> = async ({props}) => {
  const seconds = await getAudioDurationInSeconds(staticFile('naat.mp4'));
  return {durationInFrames: Math.ceil(seconds * THEMES[props.themeId].fps)};
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {THEME_IDS.map((id) => {
        const t = THEMES[id];
        return (
          <Composition
            key={id}
            id={id}
            component={NaatVideo}
            schema={naatSchema}
            width={t.width}
            height={t.height}
            fps={t.fps}
            durationInFrames={t.fps * 60}
            defaultProps={{themeId: id, ...NAAT_DEFAULTS}}
            calculateMetadata={calculateMetadata}
          />
        );
      })}
    </>
  );
};