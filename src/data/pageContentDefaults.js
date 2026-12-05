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
  // About page copy from the SEO team's "About Page Content and SEO" sheet (2 Dec 2026)
  about: {
    bannerLabel: 'Our Story',
    bannerTitle: 'About Vanta Dubai Online Store',
    bannerSubtitle: 'Technology, personal care and home essentials for modern life in Dubai.',
    bannerImage: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&auto=format&fit=crop&q=80',
    storyLabel: 'The idea behind Vanta Dubai',
    storyTitle: 'Everyday Essentials, Brought Together',
    storyText:
      'The Vanta Dubai online store brings together electronics, health and beauty products, and home and living essentials for shoppers in Dubai. From mobile accessories and beauty tools to kitchen gadgets and practical storage, our collection reflects the different needs of everyday life.\n\n' +
      'The idea behind Vanta Dubai is simple: the products you buy should have a useful place in your routine. Your day moves between work, personal time and home, and we bring those needs together in one shopping destination. Our aim is to make online shopping in Dubai straightforward, with familiar categories and product information that helps you explore your options.',
    storyImage: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&auto=format&fit=crop&q=80',
    collectionsLabel: 'What you will find',
    collectionsTitle: 'Three Collections for Everyday Life',
    collections: [
      {
        title: 'Electronics & Smart Accessories',
        text: 'Explore smart gadgets, wireless audio and mobile accessories for work, travel and entertainment. Find practical technology for the way you connect, listen and get through your day.',
        link: '/category/electronics'
      },
      {
        title: 'Health & Beauty',
        text: 'Discover skincare, grooming essentials, personal care products and beauty tools. Explore options for your daily routine, from morning preparation to the time you set aside for yourself.',
        link: '/category/beauty'
      },
      {
        title: 'Home & Living',
        text: 'Browse kitchen accessories, home décor, storage solutions and everyday household essentials. Find useful additions that help make your space more comfortable, organised and personal.',
        link: '/category/home-decor'
      }
    ],
    valuesLabel: 'Our mission & values',
    valuesTitle: 'What Guides Our Choices',
    mission:
      'Our mission is to make online shopping more practical and relevant by connecting Dubai shoppers with electronics, health and beauty products, and home essentials that fit everyday needs.',
    values: [
      {
        title: 'Practical Purpose',
        text: 'We focus on products with a clear role in everyday life, whether they support your workday, become part of your personal care routine or solve a household need.'
      },
      {
        title: 'Clear Information',
        text: 'We aim to present product details in straightforward language, helping customers understand key features, intended uses and available options before deciding what is right for them.'
      },
      {
        title: 'Everyday Value',
        text: 'We believe value comes from finding a product that suits a real need. Our approach considers useful features, personal preferences and price when shaping our product range.'
      }
    ],
    ctaTitle: 'Discover Your Next Everyday Essential',
    ctaText: 'Explore the Vanta Dubai online store for electronics, health and beauty products, and home essentials that fit your routine.',
    ctaButton: 'Shop All Products',
    ctaLink: '/shop',
    // No team section until real people and photos are provided (an empty list hides it)
    teamLabel: 'Meet the team',
    teamTitle: 'The People Behind Vanta Dubai',
    team: []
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
  // The privacy text only describes what this website really does (checked in the code, Dec 2026):
  // checkout fields, accounts and Google sign-in, order emails, contact form, reviews, browser
  // storage, Google AdSense and Google Fonts. Edit it in Admin > Pages > Privacy if anything changes.
  privacy: {
    bannerTitle: 'Privacy Policy',
    bannerSubtitle: 'How Vanta Dubai collects, uses and protects your information.',
    bannerImage: '',
    body: [
      'Last updated: 5 December 2026',
      'This Privacy Policy explains what information Vanta Dubai (vantadubai.com) collects when you visit our website or place an order, how we use it and the choices you have.',
      '## Information we collect',
      '- Order details: when you place an order we collect your full name, phone number, email address, emirate and delivery address, and the products you order.\n- Account details: if you create an account we keep your name, email address and a securely encrypted password. If you sign in with Google, we receive your name, email address and profile picture from Google.\n- Messages: if you use our contact form we receive your name, email address and message.\n- Reviews: if you write a product review we publish the name, rating and comment you give us.\n- Technical information: like most websites, our server records basic technical data such as your IP address and browser type to keep the site secure and working.',
      '## How we use your information',
      '- To process, deliver and support your orders, including cash on delivery.\n- To send you emails about your order, for example when it is confirmed or its status changes.\n- To reply to your messages and support requests.\n- To keep your account signed in and secure, and to protect the website against misuse.\n- To improve our website and product range.',
      'We do not sell your personal information.',
      '## Sharing your information',
      'We share your information only when it is needed to serve you: with the people who deliver your order, with the companies that host our website and send our emails, and with authorities when the law requires it.',
      '## Cookies and browser storage',
      'Our website uses cookies and your browser\'s local storage to keep you signed in, remember your cart and settings such as dark mode, and make the site work correctly.',
      '## Advertising (Google AdSense)',
      'We use Google AdSense to show advertisements. Google and its partners use cookies to show ads based on your previous visits to this and other websites. You can turn off personalised advertising in Google\'s Ads Settings (adssettings.google.com) and learn more at www.aboutads.info. To learn how Google uses information from sites that use its services, see policies.google.com/technologies/partner-sites.',
      '## Third-party services',
      'Our website loads fonts from Google Fonts and offers sign-in with Google. These services are provided by Google under its own privacy policy (policies.google.com/privacy).',
      '## Keeping your information safe',
      'Our website uses an encrypted (HTTPS) connection, passwords are stored in encrypted form, and access to order and customer data is limited to authorised staff.',
      '## How long we keep your information',
      'We keep order and account information for as long as it is needed to handle your orders, provide support and meet our legal and accounting obligations.',
      '## Your choices and rights',
      'You can ask us to access, correct or delete your personal information, or to close your account, by contacting us through our Contact page. You can also clear cookies and site data in your browser at any time.',
      '## Changes to this policy',
      'We may update this policy from time to time. The date at the top of this page shows when it was last changed.',
      '## Contact us',
      'If you have any questions about this Privacy Policy, please contact us through the Contact page on vantadubai.com.'
    ].join('\n\n')
  },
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
