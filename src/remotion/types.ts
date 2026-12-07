import {z} from 'zod';

export type Word = {word: string; start: number; end: number; probability?: number};

export type Segment = {
  id: number;
  start: number;
  end: number;
  text: string;
  words?: Word[];
};

// themes.ts ke ThemeId ke barabar
export const THEME_ID_LIST = [
  'YT-RoyalEmerald',
  'FB-MadinahNight',
  'TT-SufiAmber',
  'IG-MinimalPearl',
  'YT-ShortsNoir',
  'IG-MoonlightLake',
] as const;

// Is schema ki wajah se Studio ke right sidebar mein switches aur text boxes nazar aate hain
export const naatSchema = z.object({
  themeId: z.enum(THEME_ID_LIST),
  channelName: z.string(),
  naatTitle: z.string(),
  reciterName: z.string(),
  showIntro: z.boolean(),
  showVisualizer: z.boolean(),
  showLightSweep: z.boolean(),
  dynamicScenes: z.boolean(),
});

export type NaatProps = z.infer<typeof naatSchema>;

// Root.tsx mein defaultProps ke liye
export const NAAT_DEFAULTS: Omit<NaatProps, 'themeId'> = {
  channelName: 'قلبِ مومن',
  naatTitle: 'Koi Husn-e-Amal Paas Mere Nahin',
  reciterName: 'Qalb E Momin',
  showIntro: true,
  showVisualizer: true,
  showLightSweep: true,
  dynamicScenes: true,
};