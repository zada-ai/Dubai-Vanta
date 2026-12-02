// Default text for the About, FAQ and Contact pages.
// The admin edits these in Admin > Pages; saved versions live in settings ("pageContent")
// and are merged over these defaults, so a missing field always falls back to something sensible.

export const FAQ_CATEGORIES = {
  shipping: 'Shipping & Delivery',
  returns: 'Returns & Exchanges',
  payments: 'Billing & Payments',
  warranty: 'Warranty & Support',
  general: 'General'
};

export const defaultPageContent = {
  about: {
    bannerTitle: 'Our Story',
    bannerSubtitle: 'Redefining aesthetic living through conscious product design.',
    bannerImage: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&auto=format&fit=crop&q=80',
    storyLabel: 'How we started',
    storyTitle: 'Crafting Essentials That Elevate Everyday Routines',
    storyText:
      'Founded in 2026, VANTA DUBAI was born out of a simple frustration: the trade-off between premium aesthetics and everyday functionality. We set out to bridge this gap, curating lifestyle collections that satisfy both design enthusiasts and practical users alike.\n\n' +
      'Today, we collaborate with award-winning local and international craftspeople to design items that belong in modern environments. Every item in our catalogue is rigorously inspected to align with our values of pure materials, timeless forms, and long-lasting durability.',
    storyImage: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&auto=format&fit=crop&q=80',
    valuesLabel: 'Mission & values',
    valuesTitle: 'What Drives Us Forward',
    values: [
      {
        title: 'Curated Aesthetics',
        text: 'We choose design over mass production. Every product is handpicked to enrich clean lines and minimal modern spaces.'
      },
      {
        title: 'Conscious Sourcing',
        text: 'We prioritize FSC-certified woods, recyclable metals, and vegan leathers to minimize ecological footprint and promote sustainable lifestyles.'
      },
      {
        title: 'Acoustic Durability',
        text: 'Our designs are made to stay, not for landfills. We back all items with extended warranties to secure lifetime reliability.'
      }
    ],
    teamLabel: 'Meet the team',
    teamTitle: 'The Creative Minds Behind VANTA DUBAI',
    team: [
      {
        name: 'Sophia Sterling',
        role: 'CEO & Founder',
        image: '',
        bio: 'Sophia has over 15 years of retail tech experience and wanted to build a storefront focused on pure product design and quality.'
      },
      {
        name: 'Ethan Brooks',
        role: 'Head of Product Design',
        image: '',
        bio: 'Ethan leads the curation team, ensuring every product on our platform meets high aesthetic and functional standards.'
      },
      {
        name: 'Nisha Patel',
        role: 'Customer Experience Lead',
        image: '',
        bio: 'Nisha is dedicated to making sure every customer leaves our shop satisfied, coordinating our 24/7 client relations department.'
      }
    ]
  },
  faq: {
    bannerTitle: 'Help Center',
    bannerSubtitle: 'Find answers to common questions about orders, shipping, and return policies.',
    bannerImage: 'https://images.unsplash.com/photo-1557200134-90327ee9fafa?w=1200&auto=format&fit=crop&q=80',
    helpTitle: 'Still Need Help?',
    helpText: "If you can't find what you are looking for in our FAQ catalog, please send us a direct message on our contact page.",
    items: [
      {
        id: 1,
        category: 'shipping',
        question: 'How long does standard shipping take?',
        answer: 'Standard shipping takes between 3 to 5 business days for domestic orders. Express shipping options are available at checkout, reducing delivery times to 1-2 business days.'
      },
      {
        id: 2,
        category: 'shipping',
        question: 'Do you ship internationally?',
        answer: 'Yes! We ship to over 50 countries worldwide. International shipping rates and times vary depending on the destination and are calculated at checkout.'
      },
      {
        id: 3,
        category: 'returns',
        question: 'What is your return policy?',
        answer: 'We offer a 30-day hassle-free return policy. If you are not satisfied with your purchase, you can return items in their original condition and packaging for a full refund.'
      },
      {
        id: 4,
        category: 'payments',
        question: 'What payment methods do you accept?',
        answer: 'We accept all major credit/debit cards (Visa, MasterCard, American Express), PayPal, Apple Pay, Google Pay, and store credit. All transactions are securely encrypted.'
      },
      {
        id: 5,
        category: 'warranty',
        question: 'Do products come with a warranty?',
        answer: 'All electronic items come with a standard 1-year manufacturer warranty covering internal defects. Fitness gear and home decor have a 6-month limited warranty.'
      }
    ]
  },
  contact: {
    bannerTitle: 'Contact Us',
    bannerSubtitle: 'Have a question or feedback? We would love to hear from you.',
    bannerImage: 'https://images.unsplash.com/photo-1423662055902-3f9e02d26c40?w=1200&auto=format&fit=crop&q=80',
    // Place name or address shown on the map; empty = use the office address
    mapLocation: ''
  },
  // Policy pages (task D7). The SEO team writes the text from verified facts only,
  // in Admin > Pages. Until then the page says it is being prepared; nothing is invented.
  privacy: { bannerTitle: 'Privacy Policy', bannerSubtitle: 'How Vanta Dubai collects, uses and protects your information.', bannerImage: '', body: '' },
  terms: { bannerTitle: 'Terms of Service', bannerSubtitle: 'The terms that apply when you shop at Vanta Dubai.', bannerImage: '', body: '' },
  shipping: { bannerTitle: 'Shipping Policy', bannerSubtitle: 'Delivery areas, charges and times across the UAE.', bannerImage: '', body: '' },
  returns: { bannerTitle: 'Returns & Refunds', bannerSubtitle: 'How to return an item and how refunds work.', bannerImage: '', body: '' }
};

// The four policy pages: id = settings key = URL path
export const POLICY_PAGES = [
  { id: 'privacy', label: 'Privacy', path: '/privacy' },
  { id: 'terms', label: 'Terms', path: '/terms' },
  { id: 'shipping', label: 'Shipping', path: '/shipping' },
  { id: 'returns', label: 'Returns', path: '/returns' }
];

// Saved content over defaults, one level deep per page (arrays replace wholesale).
export const mergePageContent = (saved) => {
  const out = {};
  for (const page of Object.keys(defaultPageContent)) {
    out[page] = { ...defaultPageContent[page], ...((saved && typeof saved[page] === 'object' && saved[page]) || {}) };
  }
  return out;
};
