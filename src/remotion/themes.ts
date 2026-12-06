import {loadFont as loadNotoNastaliq} from '@remotion/google-fonts/NotoNastaliqUrdu';
import {loadFont as loadGulzar} from '@remotion/google-fonts/Gulzar';
import {loadFont as loadAmiri} from '@remotion/google-fonts/Amiri';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';
import {loadFont as loadCinzel} from '@remotion/google-fonts/Cinzel';

// ---------------------------------------------------------------
// Fonts (Google Fonts, Remotion render ke waqt khud load hote hain)
// ---------------------------------------------------------------
export const FONTS = {
  notoNastaliq: loadNotoNastaliq().fontFamily,
  gulzar: loadGulzar().fontFamily,
  amiri: loadAmiri().fontFamily,
  cormorant: loadCormorant().fontFamily,
  cinzel: loadCinzel().fontFamily,
};

// ---------------------------------------------------------------
// Types
// ---------------------------------------------------------------
export type ThemeId =
  | 'YT-RoyalEmerald'
  | 'FB-MadinahNight'
  | 'TT-SufiAmber'
  | 'IG-MinimalPearl'
  | 'YT-ShortsNoir'
  | 'IG-MoonlightLake';

export type ParticleKind = 'dust' | 'stars' | 'embers' | 'pearls' | 'sparks';
export type RevealStyle = 'fade-zoom' | 'blur-reveal' | 'soft-rise' | 'punch';
export type DividerStyle = 'diamond' | 'line' | 'dots' | 'none';

export type Theme = {
  id: ThemeId;
  label: string;
  platform: string;
  width: number;
  height: number;
  fps: number;

  // Rang
  palette: {
    bgDeep: string; // sab se gehra rang (base)
    urduIdle: string; // lafz parhne se pehle
    urduActive: string; // lafz parhte waqt
    arabic: string;
    roman: string;
    footer: string;
    accent: string; // divider, frame
  };

  // Background gradients (upar se neeche layer hote hain)
  gradients: {
    base: string;
    overlay: string;
    glow: string;
    vignette: string;
  };

  // Light rays
  rays: {
    enabled: boolean;
    angles: number[];
    color: string; // rgb(a) bina opacity ke bhi chalega
    opacity: number;
    width: number; // 1080p par pixels
    blur: number;
  };

  // Particles
  particles: {
    kind: ParticleKind;
    count: number;
    colors: string[];
    minSize: number; // 1080p par pixels
    maxSize: number;
    speed: number; // pixels per frame
    direction: 'up' | 'drift' | 'twinkle';
    sway: number;
    glow: number; // boxShadow multiplier
    opacity: number;
  };

  // Fonts
  fonts: {
    urdu: string;
    arabic: string;
    roman: string;
    footer: string;
  };

  // Typography (landscape aur portrait ke liye alag size)
  typography: {
    urduSize: {landscape: number; portrait: number};
    arabicSize: {landscape: number; portrait: number};
    romanSize: {landscape: number; portrait: number};
    urduWeight: number;
    romanWeight: number;
    romanItalic: boolean;
    romanLetterSpacing: number;
    urduLineHeight: number;
    maxWidth: {landscape: number; portrait: number};
    wordGap: {landscape: number; portrait: number};
  };

  // Glow
  glow: {
    activeColor: string;
    activeRadius: number; // active lafz ka glow
    activeStrength: number; // 0 se 1
    shadow: string; // text ke peeche gehra saaya
    arabic: string;
    roman: string;
  };

  // Glass card (sirf jahan enabled ho)
  card: {
    enabled: boolean;
    background: string;
    border: string;
    blur: number;
    radius: number;
    padding: number;
    shadow: string;
  };

  // Animation
  reveal: {
    style: RevealStyle;
    fadeInSec: number;
    fadeOutSec: number;
    blurFrom: number;
    liftPx: number;
    zoomTo: number; // Ken Burns, 1.07 ka matlab 7% zoom
    wordGlowSec: number; // har lafz ke glow ki raftaar
  };

  // Layout
  layout: {
    padBottom: {landscape: number; portrait: number};
    footerBottom: {landscape: number; portrait: number};
    footerSize: {landscape: number; portrait: number};
    footerLetterSpacing: number;
    frame: boolean;
    frameColor: string;
    frameInset: number;
    divider: DividerStyle;
    backgroundZoomTo: number;
  };
};

// ---------------------------------------------------------------
// 1) YT-RoyalEmerald (16:9)
// ---------------------------------------------------------------
const YT_RoyalEmerald: Theme = {
  id: 'YT-RoyalEmerald',
  label: 'Royal Emerald',
  platform: 'YouTube (long)',
  width: 1920,
  height: 1080,
  fps: 30,

  palette: {
    bgDeep: '#010605',
    urduIdle: 'rgba(255,255,255,0.62)',
    urduActive: '#FFD66B',
    arabic: '#E9C46A',
    roman: '#F4EBD0',
    footer: '#D4AF37',
    accent: '#D4AF37',
  },

  gradients: {
    base: 'radial-gradient(ellipse at 50% 35%, #0f5a46 0%, #063627 35%, #03140f 70%, #010605 100%)',
    overlay:
      'linear-gradient(180deg, rgba(6,12,38,0.85) 0%, rgba(6,12,38,0.25) 45%, transparent 70%)',
    glow: 'radial-gradient(ellipse at 50% 115%, rgba(212,175,55,0.35) 0%, transparent 55%)',
    vignette: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.65) 100%)',
  },

  rays: {
    enabled: true,
    angles: [-42, -22, -4, 18, 40],
    color: 'rgba(255,226,140,0.55)',
    opacity: 0.2,
    width: 110,
    blur: 28,
  },

  particles: {
    kind: 'dust',
    count: 70,
    colors: ['#fff2c2', '#e6b84a'],
    minSize: 2,
    maxSize: 7,
    speed: 0.45,
    direction: 'up',
    sway: 28,
    glow: 3,
    opacity: 0.85,
  },

  fonts: {
    urdu: FONTS.notoNastaliq,
    arabic: FONTS.amiri,
    roman: FONTS.cormorant,
    footer: FONTS.cinzel,
  },

  typography: {
    urduSize: {landscape: 92, portrait: 78},
    arabicSize: {landscape: 64, portrait: 56},
    romanSize: {landscape: 44, portrait: 38},
    urduWeight: 400,
    romanWeight: 500,
    romanItalic: true,
    romanLetterSpacing: 1.5,
    urduLineHeight: 2.1,
    maxWidth: {landscape: 1500, portrait: 900},
    wordGap: {landscape: 26, portrait: 22},
  },

  glow: {
    activeColor: 'rgba(255,200,80,1)',
    activeRadius: 26,
    activeStrength: 0.85,
    shadow: '0 2px 12px rgba(0,0,0,0.65)',
    arabic: '0 0 22px rgba(233,196,106,0.55), 0 2px 10px rgba(0,0,0,0.7)',
    roman: '0 0 16px rgba(255,235,180,0.35), 0 2px 8px rgba(0,0,0,0.7)',
  },

  card: {
    enabled: false,
    background: 'transparent',
    border: 'none',
    blur: 0,
    radius: 0,
    padding: 0,
    shadow: 'none',
  },

  reveal: {
    style: 'fade-zoom',
    fadeInSec: 0.6,
    fadeOutSec: 0.45,
    blurFrom: 10,
    liftPx: 28,
    zoomTo: 1.07,
    wordGlowSec: 0.3,
  },

  layout: {
    padBottom: {landscape: 40, portrait: 220},
    footerBottom: {landscape: 50, portrait: 260},
    footerSize: {landscape: 26, portrait: 24},
    footerLetterSpacing: 8,
    frame: true,
    frameColor: 'rgba(212,175,55,0.35)',
    frameInset: 36,
    divider: 'diamond',
    backgroundZoomTo: 1.12,
  },
};

// ---------------------------------------------------------------
// 2) FB-MadinahNight (16:9)
// ---------------------------------------------------------------
const FB_MadinahNight: Theme = {
  id: 'FB-MadinahNight',
  label: 'Madinah Night',
  platform: 'Facebook (landscape)',
  width: 1920,
  height: 1080,
  fps: 30,

  palette: {
    bgDeep: '#02040d',
    urduIdle: 'rgba(226,232,245,0.7)',
    urduActive: '#FFFFFF',
    arabic: '#C9D3E8',
    roman: '#DCE3F2',
    footer: '#B8C4DC',
    accent: '#B8C4DC',
  },

  gradients: {
    base: 'radial-gradient(ellipse at 50% 20%, #14285a 0%, #0a1639 40%, #050a22 75%, #02040d 100%)',
    overlay:
      'linear-gradient(180deg, rgba(2,4,13,0.55) 0%, transparent 40%, rgba(2,4,13,0.5) 100%)',
    glow: 'radial-gradient(ellipse at 50% 0%, rgba(150,175,235,0.28) 0%, transparent 60%)',
    vignette: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.7) 100%)',
  },

  rays: {
    enabled: true,
    angles: [-30, -10, 12, 32],
    color: 'rgba(190,210,255,0.5)',
    opacity: 0.1,
    width: 150,
    blur: 40,
  },

  particles: {
    kind: 'stars',
    count: 120,
    colors: ['#ffffff', '#dbe6ff', '#b9ccff'],
    minSize: 1.5,
    maxSize: 4.5,
    speed: 0.05,
    direction: 'twinkle',
    sway: 6,
    glow: 4,
    opacity: 0.95,
  },

  fonts: {
    urdu: FONTS.gulzar,
    arabic: FONTS.amiri,
    roman: FONTS.cormorant,
    footer: FONTS.cinzel,
  },

  typography: {
    urduSize: {landscape: 100, portrait: 82},
    arabicSize: {landscape: 66, portrait: 56},
    romanSize: {landscape: 46, portrait: 38},
    urduWeight: 400,
    romanWeight: 600, // "bold readable"
    romanItalic: false,
    romanLetterSpacing: 1.2,
    urduLineHeight: 2.0,
    maxWidth: {landscape: 1500, portrait: 900},
    wordGap: {landscape: 28, portrait: 22},
  },

  glow: {
    activeColor: 'rgba(190,215,255,1)',
    activeRadius: 28,
    activeStrength: 0.9,
    shadow: '0 3px 16px rgba(0,0,0,0.85)',
    arabic: '0 0 20px rgba(190,210,255,0.45), 0 2px 10px rgba(0,0,0,0.8)',
    roman: '0 0 14px rgba(200,215,255,0.3), 0 2px 10px rgba(0,0,0,0.85)',
  },

  card: {
    enabled: false,
    background: 'transparent',
    border: 'none',
    blur: 0,
    radius: 0,
    padding: 0,
    shadow: 'none',
  },

  reveal: {
    style: 'fade-zoom',
    fadeInSec: 0.7,
    fadeOutSec: 0.5,
    blurFrom: 8,
    liftPx: 20,
    zoomTo: 1.05,
    wordGlowSec: 0.35,
  },

  layout: {
    padBottom: {landscape: 40, portrait: 220},
    footerBottom: {landscape: 50, portrait: 260},
    footerSize: {landscape: 26, portrait: 24},
    footerLetterSpacing: 8,
    frame: true,
    frameColor: 'rgba(184,196,220,0.3)',
    frameInset: 36,
    divider: 'line',
    backgroundZoomTo: 1.1,
  },
};

// ---------------------------------------------------------------
// 3) TT-SufiAmber (9:16)
// ---------------------------------------------------------------
const TT_SufiAmber: Theme = {
  id: 'TT-SufiAmber',
  label: 'Sufi Amber',
  platform: 'TikTok (vertical)',
  width: 1080,
  height: 1920,
  fps: 30,

  palette: {
    bgDeep: '#120503',
    urduIdle: 'rgba(255,240,220,0.65)',
    urduActive: '#FFC857',
    arabic: '#FFD9A0',
    roman: '#FFE9CC',
    footer: '#F2A950',
    accent: '#F2A950',
  },

  gradients: {
    base: 'linear-gradient(180deg, #1a0a1f 0%, #4a1a1f 35%, #a8431c 72%, #e58a2b 100%)',
    overlay:
      'linear-gradient(180deg, rgba(10,3,8,0.7) 0%, rgba(10,3,8,0.2) 50%, rgba(10,3,8,0.45) 100%)',
    glow: 'radial-gradient(ellipse at 50% 105%, rgba(255,190,90,0.55) 0%, transparent 60%)',
    vignette: 'radial-gradient(ellipse at center, transparent 50%, rgba(10,3,3,0.6) 100%)',
  },

  rays: {
    enabled: true,
    angles: [-25, -8, 10, 28],
    color: 'rgba(255,200,120,0.5)',
    opacity: 0.14,
    width: 130,
    blur: 34,
  },

  particles: {
    kind: 'embers',
    count: 90,
    colors: ['#ffd27a', '#ff9d3b', '#ff6a1f'],
    minSize: 2,
    maxSize: 8,
    speed: 0.9,
    direction: 'up',
    sway: 36,
    glow: 4,
    opacity: 0.9,
  },

  fonts: {
    urdu: FONTS.notoNastaliq,
    arabic: FONTS.amiri,
    roman: FONTS.cormorant,
    footer: FONTS.cinzel,
  },

  typography: {
    urduSize: {landscape: 92, portrait: 84},
    arabicSize: {landscape: 64, portrait: 58},
    romanSize: {landscape: 44, portrait: 40},
    urduWeight: 400,
    romanWeight: 500,
    romanItalic: true,
    romanLetterSpacing: 1.5,
    urduLineHeight: 2.1,
    maxWidth: {landscape: 1500, portrait: 920},
    wordGap: {landscape: 26, portrait: 22},
  },

  glow: {
    activeColor: 'rgba(255,170,60,1)',
    activeRadius: 30,
    activeStrength: 0.9,
    shadow: '0 2px 14px rgba(20,5,0,0.75)',
    arabic: '0 0 22px rgba(255,190,110,0.55), 0 2px 10px rgba(20,5,0,0.75)',
    roman: '0 0 16px rgba(255,215,160,0.4), 0 2px 8px rgba(20,5,0,0.75)',
  },

  card: {
    enabled: false,
    background: 'transparent',
    border: 'none',
    blur: 0,
    radius: 0,
    padding: 0,
    shadow: 'none',
  },

  reveal: {
    style: 'blur-reveal', // cinematic blur reveal
    fadeInSec: 0.8,
    fadeOutSec: 0.5,
    blurFrom: 24,
    liftPx: 40,
    zoomTo: 1.09,
    wordGlowSec: 0.3,
  },

  layout: {
    padBottom: {landscape: 40, portrait: 220},
    footerBottom: {landscape: 50, portrait: 260},
    footerSize: {landscape: 26, portrait: 24},
    footerLetterSpacing: 8,
    frame: false,
    frameColor: 'transparent',
    frameInset: 0,
    divider: 'dots',
    backgroundZoomTo: 1.14,
  },
};

// ---------------------------------------------------------------
// 4) IG-MinimalPearl (9:16)
// ---------------------------------------------------------------
const IG_MinimalPearl: Theme = {
  id: 'IG-MinimalPearl',
  label: 'Minimal Pearl',
  platform: 'Instagram Reels',
  width: 1080,
  height: 1920,
  fps: 30,

  palette: {
    bgDeep: '#0b0b0d',
    urduIdle: 'rgba(245,240,238,0.7)',
    urduActive: '#F1C9B8', // rose gold
    arabic: '#E8C4B0',
    roman: '#EFE4DF',
    footer: '#D9A88F',
    accent: '#D9A88F',
  },

  gradients: {
    base: 'linear-gradient(160deg, #16161a 0%, #0f0f12 55%, #08080a 100%)',
    overlay:
      'radial-gradient(ellipse at 20% 15%, rgba(217,168,143,0.10) 0%, transparent 50%)',
    glow: 'radial-gradient(ellipse at 80% 90%, rgba(217,168,143,0.14) 0%, transparent 55%)',
    vignette: 'radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.55) 100%)',
  },

  rays: {
    enabled: false,
    angles: [],
    color: 'rgba(255,255,255,0)',
    opacity: 0,
    width: 0,
    blur: 0,
  },

  particles: {
    kind: 'pearls',
    count: 28,
    colors: ['#fdf3ee', '#f1c9b8', '#d9a88f'],
    minSize: 2,
    maxSize: 6,
    speed: 0.18,
    direction: 'drift',
    sway: 20,
    glow: 2,
    opacity: 0.6,
  },

  fonts: {
    urdu: FONTS.gulzar,
    arabic: FONTS.amiri,
    roman: FONTS.cormorant,
    footer: FONTS.cinzel,
  },

  typography: {
    urduSize: {landscape: 88, portrait: 74},
    arabicSize: {landscape: 60, portrait: 52},
    romanSize: {landscape: 42, portrait: 36},
    urduWeight: 400,
    romanWeight: 500,
    romanItalic: true,
    romanLetterSpacing: 2,
    urduLineHeight: 2.0,
    maxWidth: {landscape: 1400, portrait: 780}, // card ke andar jagah
    wordGap: {landscape: 24, portrait: 20},
  },

  glow: {
    activeColor: 'rgba(241,201,184,1)',
    activeRadius: 16, // minimal, halka glow
    activeStrength: 0.55,
    shadow: '0 2px 10px rgba(0,0,0,0.5)',
    arabic: '0 0 12px rgba(232,196,176,0.3), 0 2px 8px rgba(0,0,0,0.5)',
    roman: '0 2px 8px rgba(0,0,0,0.5)',
  },

  card: {
    enabled: true,
    background: 'linear-gradient(145deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03))',
    border: '1px solid rgba(217,168,143,0.35)',
    blur: 18,
    radius: 36,
    padding: 64,
    shadow: '0 30px 80px rgba(0,0,0,0.5)',
  },

  reveal: {
    style: 'soft-rise',
    fadeInSec: 0.8,
    fadeOutSec: 0.6,
    blurFrom: 6,
    liftPx: 18,
    zoomTo: 1.03,
    wordGlowSec: 0.4,
  },

  layout: {
    padBottom: {landscape: 40, portrait: 220},
    footerBottom: {landscape: 50, portrait: 260},
    footerSize: {landscape: 24, portrait: 22},
    footerLetterSpacing: 10,
    frame: false,
    frameColor: 'transparent',
    frameInset: 0,
    divider: 'none',
    backgroundZoomTo: 1.04,
  },
};

// ---------------------------------------------------------------
// 5) YT-ShortsNoir (9:16)
// ---------------------------------------------------------------
const YT_ShortsNoir: Theme = {
  id: 'YT-ShortsNoir',
  label: 'Shorts Noir',
  platform: 'YouTube Shorts',
  width: 1080,
  height: 1920,
  fps: 30,

  palette: {
    bgDeep: '#0a0204',
    urduIdle: 'rgba(255,255,255,0.5)',
    urduActive: '#FFE08A',
    arabic: '#F2CE6B',
    roman: '#FFF4D6',
    footer: '#E0B84C',
    accent: '#E0B84C',
  },

  gradients: {
    base: 'radial-gradient(ellipse at 50% 40%, #5a0f22 0%, #3a0815 40%, #1c040a 75%, #0a0204 100%)',
    overlay:
      'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, transparent 35%, transparent 65%, rgba(0,0,0,0.6) 100%)',
    glow: 'radial-gradient(ellipse at 50% 50%, rgba(224,184,76,0.14) 0%, transparent 55%)',
    vignette: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.8) 100%)',
  },

  rays: {
    enabled: true,
    angles: [-18, 0, 18],
    color: 'rgba(255,215,120,0.45)',
    opacity: 0.12,
    width: 120,
    blur: 30,
  },

  particles: {
    kind: 'sparks',
    count: 55,
    colors: ['#fff0b8', '#f2ce6b', '#e0b84c'],
    minSize: 2,
    maxSize: 6,
    speed: 0.7,
    direction: 'up',
    sway: 18,
    glow: 3.5,
    opacity: 0.9,
  },

  fonts: {
    urdu: FONTS.notoNastaliq,
    arabic: FONTS.amiri,
    roman: FONTS.cinzel, // punchy, capital-style Roman
    footer: FONTS.cinzel,
  },

  typography: {
    urduSize: {landscape: 100, portrait: 90},
    arabicSize: {landscape: 66, portrait: 60},
    romanSize: {landscape: 40, portrait: 34},
    urduWeight: 700, // high contrast
    romanWeight: 600,
    romanItalic: false,
    romanLetterSpacing: 3,
    urduLineHeight: 2.0,
    maxWidth: {landscape: 1500, portrait: 940},
    wordGap: {landscape: 28, portrait: 24},
  },

  glow: {
    activeColor: 'rgba(255,210,90,1)',
    activeRadius: 40, // punchy word glow
    activeStrength: 1,
    shadow: '0 4px 18px rgba(0,0,0,0.9)',
    arabic: '0 0 26px rgba(242,206,107,0.6), 0 3px 12px rgba(0,0,0,0.85)',
    roman: '0 0 18px rgba(255,235,170,0.35), 0 3px 10px rgba(0,0,0,0.9)',
  },

  card: {
    enabled: false,
    background: 'transparent',
    border: 'none',
    blur: 0,
    radius: 0,
    padding: 0,
    shadow: 'none',
  },

  reveal: {
    style: 'punch',
    fadeInSec: 0.35,
    fadeOutSec: 0.3,
    blurFrom: 4,
    liftPx: 10,
    zoomTo: 1.1,
    wordGlowSec: 0.15, // tez glow
  },

  layout: {
    padBottom: {landscape: 40, portrait: 240},
    footerBottom: {landscape: 50, portrait: 280},
    footerSize: {landscape: 26, portrait: 24},
    footerLetterSpacing: 8,
    frame: true,
    frameColor: 'rgba(224,184,76,0.4)',
    frameInset: 30,
    divider: 'diamond',
    backgroundZoomTo: 1.15,
  },
};

// ---------------------------------------------------------------
// 6) IG-MoonlightLake (9:16)
// ---------------------------------------------------------------
const IG_MoonlightLake: Theme = {
  id: 'IG-MoonlightLake',
  label: 'Moonlight Lake',
  platform: 'Instagram Reels (moonlit lake)',
  width: 1080,
  height: 1920,
  fps: 30,

  palette: {
    bgDeep: '#02090d',
    urduIdle: 'rgba(240,248,250,0.92)',
    urduActive: '#FFF1BD', // soft cream-gold
    arabic: '#F3E6B8',
    roman: '#E6EEF0',
    footer: '#B9CBD0',
    accent: '#8FB4BC',
  },

  gradients: {
    // 62% par aasman aur paani ka kinara (Background.tsx ka horizon bhi wahin hai)
    base: 'linear-gradient(180deg, #041016 0%, #082029 35%, #0c2833 61.5%, #06202a 62%, #04141c 100%)',
    overlay: 'radial-gradient(ellipse at 50% 18%, rgba(210,230,235,0.10) 0%, transparent 55%)',
    glow: 'radial-gradient(ellipse at 50% 100%, rgba(120,170,185,0.10) 0%, transparent 60%)',
    vignette: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.6) 100%)',
  },

  rays: {
    enabled: false,
    angles: [],
    color: 'rgba(255,255,255,0)',
    opacity: 0,
    width: 0,
    blur: 0,
  },

  particles: {
    kind: 'stars',
    count: 90,
    colors: ['#ffffff', '#dff0ff'],
    minSize: 1,
    maxSize: 2.8,
    speed: 0.02,
    direction: 'twinkle',
    sway: 3,
    glow: 2,
    opacity: 0.8,
  },

  fonts: {
    urdu: FONTS.notoNastaliq,
    arabic: FONTS.amiri,
    roman: FONTS.cormorant,
    footer: FONTS.cinzel,
  },

  typography: {
    urduSize: {landscape: 92, portrait: 84},
    arabicSize: {landscape: 64, portrait: 58},
    romanSize: {landscape: 42, portrait: 42},
    urduWeight: 400,
    romanWeight: 500,
    romanItalic: true,
    romanLetterSpacing: 1.5,
    urduLineHeight: 2.1,
    // portrait ki maxWidth chhoti rakhi hai taake sher 3 + 3 lafz ki 2 lines mein aaye
    maxWidth: {landscape: 1100, portrait: 560},
    wordGap: {landscape: 26, portrait: 24},
  },

  glow: {
    activeColor: 'rgba(255,238,170,1)',
    activeRadius: 28,
    activeStrength: 0.9,
    shadow: '0 2px 16px rgba(0,0,0,0.9)',
    arabic: '0 0 20px rgba(243,230,184,0.5), 0 2px 10px rgba(0,0,0,0.85)',
    roman: '0 2px 10px rgba(0,0,0,0.9)',
  },

  card: {
    enabled: false,
    background: 'transparent',
    border: 'none',
    blur: 0,
    radius: 0,
    padding: 0,
    shadow: 'none',
  },

  reveal: {
    style: 'fade-zoom',
    fadeInSec: 0.8,
    fadeOutSec: 0.5,
    blurFrom: 8,
    liftPx: 20,
    zoomTo: 1.04,
    wordGlowSec: 0.35,
  },

  layout: {
    // padBottom 240 par text chand aur masjid ke beech (taqreeban 44% height) mein aata hai
    padBottom: {landscape: 40, portrait: 240},
    footerBottom: {landscape: 50, portrait: 64},
    footerSize: {landscape: 24, portrait: 21},
    footerLetterSpacing: 8,
    frame: false,
    frameColor: 'transparent',
    frameInset: 0,
    divider: 'none',
    backgroundZoomTo: 1, // horizon ek jagah rahe, is liye zoom nahi
  },
};

// ---------------------------------------------------------------
// Export
// ---------------------------------------------------------------
export const THEMES: Record<ThemeId, Theme> = {
  'YT-RoyalEmerald': YT_RoyalEmerald,
  'FB-MadinahNight': FB_MadinahNight,
  'TT-SufiAmber': TT_SufiAmber,
  'IG-MinimalPearl': IG_MinimalPearl,
  'YT-ShortsNoir': YT_ShortsNoir,
  'IG-MoonlightLake': IG_MoonlightLake,
};

export const THEME_IDS = Object.keys(THEMES) as ThemeId[];

export const getTheme = (id: ThemeId): Theme => THEMES[id];

export const isPortrait = (t: Theme): boolean => t.height > t.width;