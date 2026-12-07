// Har sher ke piche chalne wala scene (SceneBackground.tsx isi se scene chunta hai)
export type SceneId =
  | 'salaam-light'
  | 'moonlight-lake'
  | 'madinah-journey'
  | 'qiyamat-awe'
  | 'kaaba-sanctuary';

export type Extra = {
  roman?: string;
  arabic?: string; // sirf ayat / durood / Arabic misra ke liye
  scene?: SceneId; // is sher ke waqt kaun sa background chale
};

export const extras: Record<number, Extra> = {
  // "Salaam": rehmat ki roshni
  0: {
    roman: 'Salaam',
    scene: 'salaam-light',
  },
  // "Koi husn-e-amal paas mere nahin": khamoshi, chand aur jheel ki tanhai
  1: {
    roman: 'Koi husn-e-amal paas mere nahin',
    scene: 'moonlight-lake',
  },
  // "Phans na jaaun qayamat mein Maula kahin": qayamat ka khauf
  2: {
    roman: 'Phans na jaaun qayamat mein Maula kahin',
    scene: 'qiyamat-awe',
  },

  // Naye sher ke liye misal (id wahi jo naat_lyrics.json mein hai):
  // 3: {
  //   roman: '...',
  //   scene: 'madinah-journey',   // Madinah, Rasool-e-Pak, ya safar ka zikr
  // },
  // 4: {
  //   roman: '...',
  //   scene: 'kaaba-sanctuary',   // Kaaba, Hajj, Umrah ya Haram ka zikr
  // },
};