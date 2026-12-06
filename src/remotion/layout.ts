import type {Format} from './types';

export const LAYOUTS: Record<
  Format,
  {
    urdu: number;
    arabic: number;
    roman: number;
    maxWidth: number;
    wordGap: number;
    gap: number;
    padBottom: number;
    footerBottom: number;
    footerSize: number;
  }
> = {
  youtube: {
    urdu: 92,
    arabic: 64,
    roman: 44,
    maxWidth: 1500,
    wordGap: 26,
    gap: 26,
    padBottom: 40,
    footerBottom: 50,
    footerSize: 26,
  },
  reels: {
    urdu: 78,
    arabic: 56,
    roman: 38,
    maxWidth: 900,
    wordGap: 22,
    gap: 30,
    padBottom: 220,
    footerBottom: 260,
    footerSize: 24,
  },
};
