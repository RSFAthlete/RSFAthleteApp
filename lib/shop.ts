// RSF Store: sample catalog. Production: a Shopify (or Stripe) storefront; physical merch can be sold
// in the app without Apple/Google in-app purchase. Prices and items are placeholders for Matt to replace.
export type Product = { id: string; name: string; price: number; section: 'Apparel' | 'Training gear' | 'Books'; tag?: string; color: string };

export const products: Product[] = [
  { id: 'tee-relentless', name: 'Relentless T-shirt', price: 30, section: 'Apparel', tag: 'New', color: '#F6F8F5' },
  { id: 'tee-next-play', name: 'Next Play T-shirt', price: 30, section: 'Apparel', color: '#212120' },
  { id: 'hoodie', name: 'RSF /Athlete Hoodie', price: 55, section: 'Apparel', color: '#25B1E3' },
  { id: 'hat', name: 'Asterisk Hat', price: 28, section: 'Apparel', color: '#CAD632' },
  { id: 'journal', name: 'RSF Athlete Journal', price: 20, section: 'Training gear', color: '#ED701B' },
  { id: 'bands', name: 'Wristband 2-pack', price: 12, section: 'Training gear', color: '#212120' },
  { id: 'book-rsf', name: 'Relentless Solution Focus (Dr. Jason Selk)', price: 28, section: 'Books', color: '#F6F8F5' },
];

export const sections = ['Apparel', 'Training gear', 'Books'] as const;
