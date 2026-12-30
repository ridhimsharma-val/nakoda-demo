export const LIVE_GOLD_RATE_24K = 7850; // ₹ per gram (24K 999.9)
export const GOLD_RATE_TIMESTAMP = 'Updated live · Mumbai Bullion Desk';

export const WEIGHT_OPTIONS = [1, 2, 5, 10] as const;
export type WeightGrams = (typeof WEIGHT_OPTIONS)[number];

export interface BullionEdition {
  id: string;
  sku: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  purity: string;
  purityCode: string;
  defaultWeight: WeightGrams;
  rateMultiplier: number;
  image: string;
  packaging: string;
  description: string;
}

export interface JewelleryPiece {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  purity: string;
  weightLabel: string;
  image: string;
}

export const BULLION_EDITIONS: BullionEdition[] = [
  {
    id: 'nakoda-coin-995',
    sku: 'NC-COIN-995',
    title: 'Nakoda Minted Gold Coin',
    shortTitle: '2g 995 Coin',
    subtitle: '24K · 995 Fineness · CertiCard',
    purity: '995 Fine Gold',
    purityCode: '995',
    defaultWeight: 2,
    rateMultiplier: 0.995,
    image: '/assets/coin-2g-card.png',
    packaging: 'Tamper-Evident Turquoise CertiCard',
    description:
      'Precision-minted circular gold coin housed in a sealed acrylic capsule and tamper-evident CertiCard with BIS hallmark assurance.',
  },
  {
    id: 'nakoda-bar-999',
    sku: 'NC-BAR-999',
    title: 'Nakoda Minted Gold Bar',
    shortTitle: '2g 999 Bar',
    subtitle: '24K · 999 Fineness · CertiCard',
    purity: '999 Fine Gold',
    purityCode: '999',
    defaultWeight: 2,
    rateMultiplier: 1,
    image: '/assets/bar-2g-card.png',
    packaging: 'Tamper-Evident Turquoise CertiCard',
    description:
      'Mirror-finished minted gold ingot struck for investment and ceremonial gifting, sealed inside an assay-verified Nakoda CertiCard.',
  },
];

export const FINE_JEWELLERY_LOOKBOOK: JewelleryPiece[] = [
  {
    id: 'ms-01',
    code: 'NB-MS-01',
    title: 'Kala Moti Orb Mangalsutra',
    subtitle: 'Bar-link chain with sculpted gold orb',
    purity: '22K BIS 916',
    weightLabel: 'Approx. 8.4g',
    image: '/assets/mangalsutra-01.jpg',
  },
  {
    id: 'ms-02',
    code: 'NB-MS-02',
    title: 'Surya Medallion Mangalsutra',
    subtitle: 'Floral motif disc with beaded drop',
    purity: '22K BIS 916',
    weightLabel: 'Approx. 9.2g',
    image: '/assets/mangalsutra-02.jpg',
  },
  {
    id: 'ms-03',
    code: 'NB-MS-03',
    title: 'Twin Tassel Mangalsutra',
    subtitle: 'Minimal everyday double-drop silhouette',
    purity: '22K BIS 916',
    weightLabel: 'Approx. 6.8g',
    image: '/assets/mangalsutra-03.jpg',
  },
  {
    id: 'ms-04',
    code: 'NB-MS-04',
    title: 'Ekam Solitaire Bead Mangalsutra',
    subtitle: 'Single burnished gold sphere centerpiece',
    purity: '22K BIS 916',
    weightLabel: 'Approx. 5.5g',
    image: '/assets/mangalsutra-04.jpg',
  },
  {
    id: 'ms-05',
    code: 'NB-MS-05',
    title: 'Kanika Gold-Bead Mangalsutra',
    subtitle: 'Graduated gold beads with ornate drop',
    purity: '22K BIS 916',
    weightLabel: 'Approx. 11.4g',
    image: '/assets/mangalsutra-05.jpg',
  },
  {
    id: 'ms-06',
    code: 'NB-MS-06',
    title: 'Bandhan Knot Mangalsutra',
    subtitle: 'Two-tone interlocking pendant on bar chain',
    purity: '22K BIS 916',
    weightLabel: 'Approx. 7.9g',
    image: '/assets/mangalsutra-06.jpg',
  },
  {
    id: 'ms-07',
    code: 'NB-MS-07',
    title: 'Nakshatra Drop Mangalsutra',
    subtitle: 'Filigree sphere with triple-strand drop',
    purity: '22K BIS 916',
    weightLabel: 'Approx. 7.6g',
    image: '/assets/mangalsutra-07.jpg',
  },
];

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function calculateEditionPrice(weight: WeightGrams, rateMultiplier: number): number {
  return Math.round(LIVE_GOLD_RATE_24K * rateMultiplier * weight);
}
