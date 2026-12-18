import type { ImageSourcePropType } from 'react-native';

// RSF Store: photos, names and prices from the RSF Athlete shop on Fourthwall, pulled 2026-12-18.
// The shop keeps the live catalog and checkout; refresh this list when it changes.
export const shopUrl = 'https://rsf-athlete-shop.fourthwall.com';
export const productUrl = (id: string) => `${shopUrl}/products/${id}`;

export const sections = ["Hats", "Hoodies", "Tees", "Youth", "Women's", "Bags"] as const;
export type Product = { id: string; name: string; price: number; section: (typeof sections)[number]; tag?: string; image: ImageSourcePropType };

/* eslint-disable @typescript-eslint/no-require-imports */
export const products: Product[] = [
  { id: 'relentless-snapback', name: "'Relentless' - SnapBack", price: 29.88, section: "Hats", image: require('@/assets/images/shop/relentless-snapback.jpg') },
  { id: '3-words-flat-snapback', name: "'3 words' Flat Snapback", price: 29.88, section: "Hats", image: require('@/assets/images/shop/3-words-flat-snapback.jpg') },
  { id: 'no-words-needed-snapback-2', name: "'No words needed' - SnapBack", price: 29.88, section: "Hats", image: require('@/assets/images/shop/no-words-needed-snapback-2.jpg') },
  { id: 'the-og-puff-beanie', name: "The 'OG' - Puff beanie", price: 23.88, section: "Hats", image: require('@/assets/images/shop/the-og-puff-beanie.jpg') },
  { id: 'jp-coaches-beanie', name: "'JP Coaches' Beanie", price: 24.88, section: "Hats", image: require('@/assets/images/shop/jp-coaches-beanie.jpg') },
  { id: 'strength-for-the-mind-hoodie-unisex', name: "'Strength for the Mind' - Hoodie - Unisex", price: 55, section: "Hoodies", image: require('@/assets/images/shop/strength-for-the-mind-hoodie-unisex.jpg') },
  { id: '3-words-unisex-hoodie', name: "'3 Words' - Unisex Hoodie", price: 55, section: "Hoodies", image: require('@/assets/images/shop/3-words-unisex-hoodie.jpg') },
  { id: 'off-white-og-hoodie', name: "OFF White 'OG' - Hoodie", price: 55, section: "Hoodies", image: require('@/assets/images/shop/off-white-og-hoodie.jpg') },
  { id: '3-words-crew-sweatshirt', name: "'3 Words' Crew Sweatshirt", price: 48, section: "Hoodies", image: require('@/assets/images/shop/3-words-crew-sweatshirt.jpg') },
  { id: 'strength-for-the-mind-tee', name: "'Strength for the Mind' - Tee", price: 24.88, section: "Tees", image: require('@/assets/images/shop/strength-for-the-mind-tee.jpg') },
  { id: '3-words-tee', name: "'3 words' - Tee", price: 24.88, section: "Tees", image: require('@/assets/images/shop/3-words-tee.jpg') },
  { id: 'the-og-long-sleeve-tee', name: "The 'OG' - Long Sleeve Tee", price: 29.88, section: "Tees", image: require('@/assets/images/shop/the-og-long-sleeve-tee.jpg') },
  { id: 'off-white-strength-for-the-mind-tee', name: "OFF White 'Strength for the Mind' - Tee", price: 24.88, section: "Tees", image: require('@/assets/images/shop/off-white-strength-for-the-mind-tee.jpg') },
  { id: 'youth-3r-hoodie', name: "YOUTH - '3R' Hoodie", price: 45, section: "Youth", image: require('@/assets/images/shop/youth-3r-hoodie.jpg') },
  { id: 'youth-strength-of-the-mind-hoodie', name: "YOUTH - 'Strength of the Mind' Hoodie", price: 45, section: "Youth", image: require('@/assets/images/shop/youth-strength-of-the-mind-hoodie.jpg') },
  { id: 'youth-3-words-tee', name: "YOUTH '3 Words' Tee", price: 27, section: "Youth", image: require('@/assets/images/shop/youth-3-words-tee.jpg') },
  { id: 'youth-og-hoodie', name: "YOUTH 'OG' - Hoodie", price: 48, section: "Youth", image: require('@/assets/images/shop/youth-og-hoodie.jpg') },
  { id: 'woman-s-enough-said-crop-hoodie', name: "Woman(s)* - Enough said. Crop hoodie", price: 49, section: "Women's", image: require('@/assets/images/shop/woman-s-enough-said-crop-hoodie.jpg') },
  { id: 'woman-s-windbreaker-cropped', name: "Woman(s) - Windbreaker \\ Cropped", price: 65, section: "Women's", image: require('@/assets/images/shop/woman-s-windbreaker-cropped.jpg') },
  { id: 'woman-s-3-words-tee', name: "Woman(s)* - '3 words' Tee", price: 24.88, section: "Women's", image: require('@/assets/images/shop/woman-s-3-words-tee.jpg') },
  { id: 'woman-s-rashguar-d', name: "Woman(s)* - RashGuar(d)*", price: 48, section: "Women's", image: require('@/assets/images/shop/woman-s-rashguar-d.jpg') },
  { id: 'off-white-daily-duffle', name: "Off White - Daily Duffle", price: 79, section: "Bags", image: require('@/assets/images/shop/off-white-daily-duffle.jpg') },
];
/* eslint-enable @typescript-eslint/no-require-imports */

export const money = (n: number) => `$${n.toFixed(2)}`;
