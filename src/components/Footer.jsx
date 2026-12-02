import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import { useApp } from '../context/AppContext';
import {
  RiFacebookFill,
  RiTiktokFill,
  RiWhatsappFill,
  RiLinkedinBoxFill,
  RiInstagramFill,
  RiYoutubeFill,
  RiGlobalLine,
  RiMailSendLine,
  RiArrowRightSLine,
  RiArrowUpLine,
  RiArrowDownSLine,
  RiArrowUpSLine
} from 'react-icons/ri';

const SOCIAL_ICONS = {
  facebook: RiFacebookFill,
  tiktok: RiTiktokFill,
  whatsapp: RiWhatsappFill,
  linkedin: RiLinkedinBoxFill,
  instagram: RiInstagramFill,
  youtube: RiYoutubeFill,
  default: RiGlobalLine
};

const MotionLink = motion.create(Link);

const companyLinks = [
  { label: 'About Us', to: '/about' },
  { label: 'Shop All', to: '/shop' },
  { label: 'Blogs & Journal', to: '/blogs' },
  { label: 'Contact', to: '/contact' },
  { label: 'FAQs', to: '/faq' }
];

const categoryLinks = [
  { label: 'Electronics', to: '/category/electronics' },
  { label: 'Fashion', to: '/category/fashion' },
  { label: 'Home & Living', to: '/category/home-decor' },
  { label: 'Wellness', to: '/category/wellness' }
];

// Columns reveal one after another when the footer scrolls into view
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } }
};

const column = {
  hidden: { opacity: 0, y: 32 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.06, delayChildren: 0.15 }
  }
};

const item = {
  hidden: { opacity: 0, x: -12 },
  show: { opacity: 1, x: 0, transition: { duration: 0.4, ease: 'easeOut' } }
};

const pop = {
  hidden: { opacity: 0, scale: 0.4 },
  show: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 380, damping: 16 } }
};

const FooterLink = ({ to, label }) => (
  <motion.li
    initial={{ opacity: 0, x: -8 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.25, ease: 'easeOut' }}
    className="list-none"
  >
    <Link
      to={to}
      className="group relative inline-flex items-center py-0.5 text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
    >
      <span className="inline-flex overflow-hidden text-primary-500 w-0 group-hover:w-4 transition-all duration-200">
        <RiArrowRightSLine className="w-4 h-4 shrink-0" />
      </span>
      <span className="relative">
        {label}
        <span className="absolute left-0 -bottom-0.5 h-0.5 w-full origin-left scale-x-0 rounded-full bg-primary-500 transition-transform duration-300 ease-out group-hover:scale-x-100" />
      </span>
    </Link>
  </motion.li>
);

const ColumnTitle = ({ children }) => (
  <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-4">
    {children}
  </h4>
);

const Footer = () => {
  const { triggerToast, storeLogo, categories = [], socialLinks = [] } = useApp();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);

  // Dynamic category list from AppContext (falls back to default if empty)
  const allCategoryLinks = categories && categories.length > 0
    ? categories.map((cat) => ({
        label: cat.name,
        to: `/category/${encodeURIComponent(cat.id || cat.name.toLowerCase().replace(/\s+/g, '-'))}`
      }))
    : categoryLinks;

  const visibleCategoryLinks = showAllCategories
    ? allCategoryLinks
    : allCategoryLinks.slice(0, 4);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      triggerToast('Thank you for subscribing to our newsletter!', 'success');
      setEmail('');
      setSent(true);
      setTimeout(() => setSent(false), 900);
    }
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <MotionConfig reducedMotion="user">
      <footer className="relative w-full overflow-hidden bg-white dark:bg-slate-950 transition-colors duration-200 mt-auto">
        {/* Animated gradient top border */}
        <motion.div
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-0.5"
          style={{
            backgroundImage: 'linear-gradient(90deg, #35152F, #A83E68, #D9A441, #A83E68, #35152F)',
            backgroundSize: '200% 100%'
          }}
          animate={{ backgroundPosition: ['0% 0%', '200% 0%'] }}
          transition={{ duration: 6, ease: 'linear', repeat: Infinity }}
        />

        {/* Floating glow blobs */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-primary-500/15 dark:bg-primary-600/20 blur-3xl"
          animate={{ x: [0, 60, 0], y: [0, 30, 0], scale: [1, 1.15, 1] }}
          transition={{ duration: 14, ease: 'easeInOut', repeat: Infinity }}
        />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -right-20 w-80 h-80 rounded-full bg-primary-500/10 dark:bg-primary-500/15 blur-3xl"
          animate={{ x: [0, -50, 0], y: [0, -40, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 18, ease: 'easeInOut', repeat: Infinity }}
        />

        {/* Upper footer */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-2 lg:grid-cols-5 gap-x-6 gap-y-10 lg:gap-8"
          >
            {/* Brand Info */}
            <motion.div variants={column} className="col-span-2 flex flex-col items-start text-left">
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="mb-4">
                <Link to="/" className="flex items-center">
                  {storeLogo ? (
                    <img
                      src={storeLogo}
                      alt="Store Logo"
                      className="h-12 sm:h-14 w-auto max-w-[210px] object-contain dark:invert dark:hue-rotate-180"
                    />
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-xl bg-primary-800 dark:bg-primary-400 flex items-center justify-center font-display font-semibold text-white dark:text-slate-950 text-lg">
                        V
                      </span>
                      <span className="font-display text-xl font-semibold tracking-[0.12em] text-slate-900 dark:text-white uppercase">
                        VANTA DUBAI
                      </span>
                    </div>
                  )}
                </Link>
              </motion.div>
              <motion.p
                variants={item}
                className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6 leading-relaxed"
              >
                We design and curate premium everyday essentials that seamlessly blend aesthetics and functionality. Upgrade your lifestyle with VANTA DUBAI.
              </motion.p>

              {/* Social Links */}
              <div className="flex gap-2.5 flex-wrap">
                {(socialLinks || [])
                  .filter((item) => item.enabled !== false && item.href && item.platform !== 'twitter' && item.id !== 'twitter')
                  .map((item) => {
                    const IconComponent = SOCIAL_ICONS[item.platform?.toLowerCase()] || SOCIAL_ICONS.default;
                    const altOrTitle = item.altText || item.label || 'Social Link';
                    return (
                      <motion.a
                        key={item.id || item.label}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={altOrTitle}
                        title={altOrTitle}
                        variants={pop}
                        whileHover={{ y: -5, scale: 1.12, rotate: 8 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-2.5 rounded-full border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-white hover:bg-primary-600 hover:border-primary-600 hover:shadow-lg hover:shadow-primary-500/30 transition-colors cursor-pointer"
                      >
                        <IconComponent className="w-5 h-5" />
                      </motion.a>
                    );
                  })}
              </div>
            </motion.div>

            {/* Quick links */}
            <motion.div variants={column} className="flex flex-col items-start text-left">
              <ColumnTitle>Company</ColumnTitle>
              <ul className="flex flex-col gap-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
                {companyLinks.map((link) => (
                  <FooterLink key={link.label} {...link} />
                ))}
              </ul>
            </motion.div>

            {/* Categories */}
            <motion.div variants={column} className="flex flex-col items-start text-left">
              <ColumnTitle>Categories</ColumnTitle>
              <ul className="flex flex-col gap-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
                {visibleCategoryLinks.map((link) => (
                  <FooterLink key={link.label} {...link} />
                ))}
              </ul>
              {allCategoryLinks.length > 4 && (
                <button
                  type="button"
                  onClick={() => setShowAllCategories(!showAllCategories)}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 hover:underline transition-all cursor-pointer"
                >
                  {showAllCategories ? (
                    <>
                      <span>Show Less</span>
                      <RiArrowUpSLine className="w-3.5 h-3.5" />
                    </>
                  ) : (
                    <>
                      <span>See More</span>
                      <RiArrowDownSLine className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              )}
            </motion.div>

            {/* Newsletter */}
            <motion.div variants={column} className="col-span-2 lg:col-span-1 flex flex-col items-start text-left">
              <ColumnTitle>Newsletter</ColumnTitle>
              <motion.p
                variants={item}
                className="text-sm text-slate-500 dark:text-slate-400 mb-4 leading-relaxed"
              >
                Subscribe to receive updates, access to exclusive deals, and more.
              </motion.p>
              <motion.form variants={item} onSubmit={handleSubscribe} className="w-full max-w-sm">
                <div className="relative w-full">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-4 pr-12 py-2.5 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-primary-500 focus:shadow-lg focus:shadow-primary-500/20 transition-shadow duration-300 text-slate-800 dark:text-slate-100 placeholder-slate-400"
                  />
                  <motion.button
                    type="submit"
                    aria-label="Subscribe"
                    whileHover={{ scale: 1.12 }}
                    whileTap={{ scale: 0.88 }}
                    className="absolute right-1.5 top-1.5 p-1.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-primary-600 dark:hover:bg-primary-500 dark:hover:text-white transition-colors cursor-pointer overflow-hidden"
                  >
                    {/* Paper plane flies off on submit */}
                    <motion.span
                      className="block"
                      animate={sent ? { x: [0, 22, -22, 0], y: [0, -22, 22, 0], opacity: [1, 0, 0, 1] } : { x: 0, y: 0, opacity: 1 }}
                      transition={{ duration: 0.7, times: [0, 0.4, 0.45, 1], ease: 'easeInOut' }}
                    >
                      <RiMailSendLine className="w-4 h-4" />
                    </motion.span>
                  </motion.button>
                </div>
              </motion.form>
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom footer */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="relative border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/80 dark:bg-slate-950/50 py-6 transition-colors duration-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-col items-center sm:items-start gap-1">
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                &copy; {new Date().getFullYear()} VANTA DUBAI. All rights reserved.
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                Website Developed by{' '}
                <a
                  href="https://skylogicinnovation.com/"
                  target="_blank"
                  rel="noopener"
                  title="Sky Logic Innovation"
                  aria-label="Website Developed by Sky Logic Innovation"
                  className="font-semibold text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 underline-offset-2 hover:underline transition-colors"
                >
                  Sky Logic Innovation
                </a>
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-400 dark:text-slate-500">
              <Link to="/privacy" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Privacy Policy</Link>
              <span>•</span>
              <Link to="/terms" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Terms of Service</Link>
              <span>•</span>
              <Link to="/shipping" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Shipping</Link>
              <span>•</span>
              <Link to="/returns" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Returns</Link>
              <motion.button
                type="button"
                onClick={scrollToTop}
                aria-label="Back to top"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="ml-1 p-2 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-primary-600 dark:hover:bg-primary-500 dark:hover:text-white shadow-md transition-colors cursor-pointer"
              >
                <motion.span
                  className="block"
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 1.4, ease: 'easeInOut', repeat: Infinity }}
                >
                  <RiArrowUpLine className="w-4 h-4" />
                </motion.span>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </footer>
    </MotionConfig>
  );
};

export default Footer;
