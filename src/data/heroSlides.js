// Homepage hero slides (task D10): three real products, each on a background that matches it.
// Text comes from the products' own descriptions; prices are left out because they change.
// The gradient classes must stay written out here so Tailwind generates them.
const IMG = 'https://new.arabiadropship.com/public/assets/images/products';

export const productHeroSlides = [
  {
    id: 1,
    title: 'IPL Laser Hair Removal Device',
    subtitle: 'Beauty · At-home IPL',
    description: '999,999 flashes, 5 energy levels and a large LCD screen. For women and men, with Cash on Delivery across the UAE.',
    image: `${IMG}/ipl-laser-hair-removal-device-for-women-and-men-423-075.jpg`,
    link: '/product/ipl-laser-hair-removal-device-for-women-and-men',
    btnText: 'Shop Now',
    bgColor: 'from-[#3B1530] via-[#B04A72] to-[#F0B3C6]',
    textColor: 'text-white'
  },
  {
    id: 2,
    title: 'Haino Teko G9 Mini Smart Watch',
    subtitle: 'Watches · Rose Gold Edition',
    description: 'Sleek rose gold design with fitness tracking for steps, distance and calories, and a long-lasting battery.',
    image: `${IMG}/haino-teko-mini-g9-smart-watch-430-756.jpg`,
    link: '/product/haino-teko-mini-g9-smart-watch',
    btnText: 'Shop Now',
    bgColor: 'from-[#2A1A14] via-[#8A5A44] to-[#E3B48C]',
    textColor: 'text-white'
  },
  {
    id: 3,
    title: '3-in-1 Magnetic Wireless Charger',
    subtitle: 'Electronics · 15W fast charging',
    description: 'Charge your phone, smartwatch and earbuds at once on a magnetic, rotatable stand.',
    image: `${IMG}/nn2_68d52d8745f94.jpg`,
    link: '/product/new-generation-3-in-1-magnetic-pop-up-design-wireless-charger',
    btnText: 'Shop Now',
    bgColor: 'from-[#0B1E2D] via-[#13505B] to-[#2FA37A]',
    textColor: 'text-white'
  }
];
