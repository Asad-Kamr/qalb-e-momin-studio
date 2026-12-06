import {z} from 'zod';

export type Word = {
  word: string;
  start: number;
  end: number;
  probability?: number;
};

export type Segment = {
  id: number;
  start: number;
  end: number;
  text: string;
  words?: Word[];
};

export const THEME_ID_LIST = [
  'YT-RoyalEmerald',
  'FB-MadinahNight',
  'TT-SufiAmber',
  'IG-MinimalPearl',
  'YT-ShortsNoir',
  'IG-MoonlightLake',
] as const;

export const naatSchema = z.object({
  themeId: z.enum(THEME_ID_LIST),
  channelName: z.string(),
  naatTitle: z.string(),
  reciterName: z.string(),
  showIntro: z.boolean(),
  showVisualizer: z.boolean(),
  showLightSweep: z.boolean(),
  wordByWordReveal: z.boolean(),
  dynamicScenes: z.boolean(),
});

export type NaatProps = z.infer<typeof naatSchema>;

export const NAAT_DEFAULTS: Omit<NaatProps, 'themeId'> = {
  channelName: 'قلبِ مومن',
  naatTitle: 'Ye Rang Bahar e Gulshan',
  reciterName: 'Qalb E Momin',
  showIntro: true,
  showVisualizer: true,
  showLightSweep: true,
  wordByWordReveal: true,
  dynamicScenes: true,
};
