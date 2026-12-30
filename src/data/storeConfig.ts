/**
 * Editable showroom & support configuration for Nakoda Coins (Nakoda Bullion).
 * Update placeholders below with verified business details before launch.
 */
export const STORE_CONFIG = {
  brandName: 'Nakoda Coins',
  parentBrand: 'Nakoda Bullion',
  showroomHeading: 'Visit Our Store — Nakoda Coins & Bullion',
  addressLines: [
    'Nakoda Bullion Flagship Showroom (Address Placeholder)',
    'Zaveri Bazaar Bullion District, Kalbadevi',
    'Mumbai, Maharashtra 400002',
  ],
  openingHours: [
    { days: 'Monday – Saturday', time: '10:30 AM – 7:30 PM IST' },
    { days: 'Sunday', time: 'By Private Appointment Only' },
  ],
  phones: ['+91 22 4000 9999', '+91 98200 00000'],
  email: 'desk@nakodabullion.com',
  website: 'www.nakodabullion.com',
  whatsappNumber: '912240009999',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Zaveri+Bazaar+Mumbai+400002',
} as const;
