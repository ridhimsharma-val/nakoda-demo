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
  featuredDefault: boolean;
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
  netWeight: string;
  weightLabel: string;
  purity: string;
  subtitle: string;
  details: string;
  image: string;
}

export const BULLION_PRODUCTS: BullionProduct[] = [
  {
    id: '1g-gold-coin-999',
    sku: 'NC-COIN-1G-999',
    category: 'coin',
    title: '1g Nakoda Gold Coin (999.9)',
    shortLabel: '1g Coin',
    featuredDefault: false,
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
    title: '2g Nakoda Gold Coin (995)',
    shortLabel: '2g Coin',
    featuredDefault: true,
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
    title: '2g Nakoda Gold Bar (999)',
    shortLabel: '2g Bar',
    featuredDefault: true,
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
    title: '5g Nakoda Gold Coin (999.9)',
    shortLabel: '5g Coin',
    featuredDefault: true,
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
    title: '10g Nakoda Gold Bar (999.9)',
    shortLabel: '10g Bar',
    featuredDefault: true,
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
    title: '20g Nakoda Gold Bar (999.9)',
    shortLabel: '20g Bar',
    featuredDefault: false,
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
    id: 'jw-1',
    code: 'NB-MS-01',
    title: 'Sculpted Gold Bead Mangalsutra',
    netWeight: '10.000g',
    weightLabel: 'Net Wt: 10.000g',
    purity: '22K Hallmarked',
    subtitle: 'Architectural bar-link chain with sculpted gold orb pendant',
    details:
      'Hand-finished in 22K BIS 916 hallmarked gold featuring geometric bar links interspersed with black onyx beads and a finely pierced gold orb centerpiece.',
    image: '/assets/jewellery-1.png',
  },
  {
    id: 'jw-2',
    code: 'NB-MS-02',
    title: 'Floral Medallion Drop Mangalsutra',
    netWeight: '6.170g',
    weightLabel: 'Net Wt: 6.170g',
    purity: '22K Hallmarked',
    subtitle: 'Pressed floral disc with delicate black-bead cluster drop',
    details:
      'Lightweight ceremonial silhouette crafted in 22K BIS 916 gold with a sunburst medallion motif and balanced triple-bead drop for everyday and festive styling.',
    image: '/assets/jewellery-2.png',
  },
  {
    id: 'jw-3',
    code: 'NB-MS-03',
    title: 'Dual-Tone Swirl Pendant Mangalsutra',
    netWeight: '10.000g',
    weightLabel: 'Net Wt: 10.000g',
    purity: '22K Hallmarked',
    subtitle: 'Interlocking swirl knot pendant accented with subtle rhodium sheen',
    details:
      'Statement 10.000g heirloom edition cast in 22K BIS 916 gold combining warm satin links with a refined dual-tone interlocking swirl centerpiece.',
    image: '/assets/jewellery-3.png',
  },
  {
    id: 'jw-4',
    code: 'NB-MS-04',
    title: 'Twin-Tassel Heritage Mangalsutra',
    netWeight: '5.930g',
    weightLabel: 'Net Wt: 5.930g',
    purity: '22K Hallmarked',
    subtitle: 'Graceful double-chain drop terminating in twin black beads',
    details:
      'Heritage everyday mangalsutra in 22K BIS 916 gold featuring fluid twin-tassel chains designed to rest delicately along the collarbone.',
    image: '/assets/jewellery-4.png',
  },
  {
    id: 'jw-5',
    code: 'NB-MS-05',
    title: 'Filigree Bead Drop Mangalsutra',
    netWeight: '7.010g',
    weightLabel: 'Net Wt: 7.010g',
    purity: '22K Hallmarked',
    subtitle: 'Carved filigree sphere with triple-strand beaded drop',
    details:
      'Intricately textured 22K BIS 916 gold filigree bead suspended on fine black-bead spacing with an articulated triple-strand drop.',
    image: '/assets/jewellery-5.png',
  },
  {
    id: 'jw-6',
    code: 'NB-MS-06',
    title: 'Minimalist Daily-Wear Mangalsutra',
    netWeight: '4.270g',
    weightLabel: 'Net Wt: 4.270g',
    purity: '22K Hallmarked',
    subtitle: 'Single burnished gold sphere centerpiece for effortless wear',
    details:
      'Feather-light 4.270g modern silhouette in 22K BIS 916 gold anchored by a solitary mirror-polished sphere, ideal for daily office and contemporary wear.',
    image: '/assets/jewellery-6.png',
  },
  {
    id: 'jw-7',
    code: 'NB-MS-07',
    title: 'Teardrop Loop Tassel Mangalsutra',
    netWeight: '7.010g',
    weightLabel: 'Net Wt: 7.010g',
    purity: '22K Hallmarked',
    subtitle: 'Graduated gold beads meeting an ornate teardrop tassel drop',
    details:
      'Refined graduated-bead collar crafted in 22K BIS 916 gold culminating in a sculptural teardrop loop and traditional bell tassel finish.',
    image: '/assets/jewellery-7.png',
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
