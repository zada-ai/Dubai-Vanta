// Homepage hero slides (task D10). Copy from the SEO team's "3 Slider Content and Keywords"
// sheet (2 Dec 2026); each slide links to its category and shows a real product from it, on the
// site's brand gradient (plum, berry, gold). The gradient classes must stay written out here so
// Tailwind generates them. The button arrow is drawn by the Hero component, so the button
// text has no "→".
const IMG = 'https://new.arabiadropship.com/public/assets/images/products';

export const productHeroSlides = [
  {
    id: 1,
    title: 'Smarter Tech for Everyday Living.',
    subtitle: 'Electronics & Smart Gadgets',
    description:
      'Explore online shopping in Dubai with Vanta Dubai. Discover smart gadgets, wireless audio and mobile accessories that keep you connected—from your morning commute to your evening entertainment.',
    image: `${IMG}/nn2_68d52d8745f94.jpg`,
    link: '/category/electronics',
    btnText: 'Shop Electronics',
    bgColor: 'from-[#35152F] via-[#A83E68] to-[#D9A441]',
    textColor: 'text-white'
  },
  {
    id: 2,
    title: 'Your Daily Ritual. Your Personal Confidence.',
    subtitle: 'Beauty, Grooming & Personal Care',
    description:
      'Enjoy online shopping in Dubai with Vanta Dubai. Explore skincare, grooming essentials and beauty tools to bring more care to your routine, from morning preparation to evening self-care.',
    image: `${IMG}/ipl-laser-hair-removal-device-for-women-and-men-423-075.jpg`,
    link: '/category/beauty',
    btnText: 'Shop Health & Beauty',
    bgColor: 'from-[#35152F] via-[#A83E68] to-[#D9A441]',
    textColor: 'text-white'
  },
  {
    id: 3,
    title: 'Make Your Space Feel Like Home.',
    subtitle: 'Home, Kitchen & Everyday Essentials',
    description:
      'Enjoy online shopping in Dubai with Vanta Dubai. Discover kitchen accessories, home décor and practical storage solutions that bring comfort, order and your personal style to everyday living.',
    image: `${IMG}/cloud-rain-humidifier-408-571.jpg`,
    link: '/category/home-decor',
    btnText: 'Shop Home & Living',
    bgColor: 'from-[#35152F] via-[#A83E68] to-[#D9A441]',
    textColor: 'text-white'
  }
];
