export const DEFAULT_LIVE_RATES = {
  gold999: 7850, // ₹ per gram (24K 999.9)
  gold995: 7811, // ₹ per gram (24K 995)
  silver999: 96, // ₹ per gram (999 Fine Silver)
  gold999Change: 42,
  gold999ChangePct: 0.54,
  gold995Change: 40,
  gold995ChangePct: 0.51,
  silver999Change: -1.2,
  silver999ChangePct: -1.23,
};

export const WEIGHT_OPTIONS = [1, 2, 5, 10, 20] as const;
export type WeightGrams = (typeof WEIGHT_OPTIONS)[number];

export type PurityCode = '995' | '999' | '999.9';
export type ProductCategory = 'coin' | 'bar';

export const DEFAULT_MAKING_CHARGES: Record<WeightGrams, number> = {
  1: 350,
  2: 450,
  5: 750,
  10: 1100,
  20: 1650,
};

export interface BullionProduct {
  id: string;
  sku: string;
  category: ProductCategory;
  title: string;
  shortLabel: string;
  defaultWeight: WeightGrams;
  defaultPurity: PurityCode;
  availablePurities: PurityCode[];
  image: string;
  matchesExactCardWeight: boolean;
  closeUpObjectPosition: string;
  closeUpScale: number;
  packaging: string;
  finish: string;
  description: string;
  highlights: string[];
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

export const BULLION_PRODUCTS: BullionProduct[] = [
  {
    id: '1g-gold-coin-999',
    sku: 'NC-COIN-1G-999',
    category: 'coin',
    title: '1g Gold Coin (999.9)',
    shortLabel: '1g Coin',
    defaultWeight: 1,
    defaultPurity: '999.9',
    availablePurities: ['999.9', '995'],
    image: '/assets/coin-2g-card.png',
    matchesExactCardWeight: false,
    closeUpObjectPosition: '35% 49%',
    closeUpScale: 2.35,
    packaging: 'Tamper-Evident Turquoise CertiCard',
    finish: 'Mirror Proof Finish',
    description:
      'Accessible 24K 999.9 minted gold coin designed for auspicious gifting and systematic monthly accumulation, sealed inside an assay-verified CertiCard.',
    highlights: [
      'BIS Hallmarked & independently assayed',
      'Zero negative weight tolerance guarantee',
      'Individually serialized tamper-evident seal',
    ],
  },
  {
    id: '2g-gold-coin-995',
    sku: 'NC-COIN-2G-995',
    category: 'coin',
    title: '2g Gold Coin (995)',
    shortLabel: '2g Coin',
    defaultWeight: 2,
    defaultPurity: '995',
    availablePurities: ['995', '999.9'],
    image: '/assets/coin-2g-card.png',
    matchesExactCardWeight: true,
    closeUpObjectPosition: '35% 49%',
    closeUpScale: 2.35,
    packaging: 'Tamper-Evident Turquoise CertiCard',
    finish: 'Satin Mint Finish',
    description:
      'Signature Nakoda Coins 2g circular edition struck in 995 fine gold, housed inside a protective acrylic capsule and sealed turquoise CertiCard.',
    highlights: [
      'Exact depicted Nakoda Coins 2g CertiCard edition',
      'Instant buyback eligibility at Nakoda Bullion desks',
      'Insured pan-India doorstep dispatch',
    ],
  },
  {
    id: '2g-gold-bar-999',
    sku: 'NC-BAR-2G-999',
    category: 'bar',
    title: '2g Gold Bar (999)',
    shortLabel: '2g Bar',
    defaultWeight: 2,
    defaultPurity: '999',
    availablePurities: ['999', '995'],
    image: '/assets/bar-2g-card.png',
    matchesExactCardWeight: true,
    closeUpObjectPosition: '30% 49%',
    closeUpScale: 2.35,
    packaging: 'Tamper-Evident Turquoise CertiCard',
    finish: 'Refined Bullion Mirror Strike',
    description:
      'Signature Nakoda Coins 2g rectangular gold ingot struck in 999 fine gold, precision-stamped and sealed inside an assay-verified turquoise CertiCard.',
    highlights: [
      'Exact depicted Nakoda Coins 2g Bar CertiCard edition',
      'Deep relief stamped purity and weight markings',
      'Compact vault-friendly CR80 card format',
    ],
  },
  {
    id: '5g-gold-coin-999',
    sku: 'NC-COIN-5G-999',
    category: 'coin',
    title: '5g Gold Coin (999.9)',
    shortLabel: '5g Coin',
    defaultWeight: 5,
    defaultPurity: '999.9',
    availablePurities: ['999.9', '995'],
    image: '/assets/coin-2g-card.png',
    matchesExactCardWeight: false,
    closeUpObjectPosition: '35% 49%',
    closeUpScale: 2.35,
    packaging: 'Tamper-Evident Turquoise CertiCard',
    finish: 'Mirror Proof Finish',
    description:
      'Balanced 5g ceremonial and investment gold coin crafted in 24K 999.9 fineness, offering lower per-gram minting charges for weddings and festivals.',
    highlights: [
      'Lower making cost per gram vs 1g–2g denominations',
      'Tamper-evident blister seal protects luster',
      'Full 3% GST invoice issued on every order',
    ],
  },
  {
    id: '10g-gold-bar-999',
    sku: 'NC-BAR-10G-999',
    category: 'bar',
    title: '10g Gold Bar (999.9)',
    shortLabel: '10g Bar',
    defaultWeight: 10,
    defaultPurity: '999.9',
    availablePurities: ['999.9', '995'],
    image: '/assets/bar-2g-card.png',
    matchesExactCardWeight: false,
    closeUpObjectPosition: '30% 49%',
    closeUpScale: 2.35,
    packaging: 'Tamper-Evident Turquoise CertiCard',
    finish: 'Refined Bullion Mirror Strike',
    description:
      'Preferred investment-grade 10g gold bar minted in 999.9 fineness with tight buy-sell spreads and assured liquidity across India.',
    highlights: [
      'Optimized minting charge per gram for serious investors',
      'Tamper-evident card preserves resale authenticity',
      'Ships in discreet armored-grade insured packaging',
    ],
  },
  {
    id: '20g-gold-bar-999',
    sku: 'NC-BAR-20G-999',
    category: 'bar',
    title: '20g Gold Bar (999.9)',
    shortLabel: '20g Bar',
    defaultWeight: 20,
    defaultPurity: '999.9',
    availablePurities: ['999.9', '995'],
    image: '/assets/bar-2g-card.png',
    matchesExactCardWeight: false,
    closeUpObjectPosition: '30% 49%',
    closeUpScale: 2.35,
    packaging: 'Tamper-Evident Turquoise CertiCard',
    finish: 'Refined Bullion Mirror Strike',
    description:
      'Flagship 20g bullion bar engineered for long-term wealth preservation, offering Nakoda Bullion’s lowest minting charge per gram.',
    highlights: [
      'Lowest per-gram minting & CertiCard charge in lineup',
      'Eligible for priority insured courier & OTP handoff',
      'Transparent live-linked buyback valuation',
    ],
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

export const DEFAULT_STOCK_MAP: Record<string, boolean> = Object.fromEntries(
  BULLION_PRODUCTS.map((p) => [p.id, true]),
);

export function formatINR(amount: number, decimals = 0): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(decimals > 0 ? amount : Math.round(amount));
}

export function getProductById(id: string | undefined): BullionProduct | undefined {
  return BULLION_PRODUCTS.find((product) => product.id === id);
}
