export interface Extra {
  translation: string; // Roman English translation
  arabic?: string;     // Arabic text, where an ayat / durood / Arabic phrase appears
}

export const extras: Record<number, Extra> = {
  0: {
    translation:
      "These colours of the spring garden, these flowers and the bloom of every flower",
  },
  1: {
    translation: "Are but the washing of the dust of Your blessed footsteps",
  },
  2: {
    translation: "It is the splendour of that very washing that has come to bloom",
  },
  3: {
    translation: "O Muhammad ﷺ, light personified",
  },
  4: {
    translation: "O my Beloved, O my Master",
  },
  5: {
    translation: "O Muhammad ﷺ, light personified",
  },
  6: {
    arabic: "مَا أَجْمَلَكَ",
    translation: "How beautiful You are! Such is Your face",
  },
  7: {
    arabic: "مَا أَحْسَنَكَ",
    translation: "How excellent You are! Such is Your character",
  },
};