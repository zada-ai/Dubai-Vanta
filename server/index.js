import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { 
  initDatabase, 
  getUserByEmail, 
  getUserById,
  saveUserRefreshToken,
  clearUserRefreshToken,
  updateUserPassword,
  createUser, 
  getAllUsers, 
  updateUserRole,
  deleteUserInDb,
  getAllProducts,
  createProduct,
  updateProductInDb,
  deleteProductInDb,
  clearAllProductsInDb,
  getAllOrders,
  getOrderById,
  createOrderInDb,
  updateOrderStatusInDb,
  setProductChargeFlags,
  deleteOrderInDb,
  getAllReviewsForAdmin,
  deleteReviewInDb,
  createContactMessage,
  getContactMessages,
  setContactMessageRead,
  deleteContactMessageInDb,
  getAllCategories,
  createCategoryInDb,
  deleteCategoryInDb,
  getAllBlogs,
  getBlogByIdOrSlug,
  createBlog,
  updateBlog,
  deleteBlog,
  getReviewsByProductId,
  addReviewToDb,
  getAllSettings, 
  updateSettings, 
  deleteSettingKey 
} from './db.js';
import { registerSeoRoutes } from './seo.js';
import { sendOrderEmails, sendOrderStatusEmail } from './mailer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Safe .env loader
const envPaths = [
  path.resolve(__dirname, '..', '.env'),
  path.resolve(__dirname, '..', '.env.local'),
  path.resolve(__dirname, '.env'),
  path.resolve(__dirname, '.env.local')
];
for (const p of envPaths) {
  if (fs.existsSync(p)) {
    try {
      process.loadEnvFile(p);
      break;
    } catch (_) {
      try {
        const content = fs.readFileSync(p, 'utf8');
        content.split('\n').forEach((line) => {
          const trimmed = line.trim();
          if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
            const idx = trimmed.indexOf('=');
            const k = trimmed.slice(0, idx).trim();
            const v = trimmed.slice(idx + 1).trim().replace(/^['"](.*)['"]$/, '$1');
            if (!process.env[k]) process.env[k] = v;
          }
        });
        break;
      } catch (__) {}
    }
  }
}

const app = express();
const PORT = process.env.PORT || 5000;

// JWT & Cookie Config
const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'aerostore_access_secret_key_2026_secure';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'aerostore_refresh_secret_key_2026_super_secure';
const ACCESS_TOKEN_EXPIRES_IN = process.env.ACCESS_TOKEN_EXPIRES_IN || '15m';
const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || '24h';

function parseExpiryToMs(expiryStr) {
  if (!expiryStr) return 24 * 60 * 60 * 1000;
  const num = parseInt(expiryStr, 10);
  if (expiryStr.endsWith('d')) return num * 24 * 60 * 60 * 1000;
  if (expiryStr.endsWith('h')) return num * 60 * 60 * 1000;
  if (expiryStr.endsWith('m')) return num * 60 * 1000;
  if (expiryStr.endsWith('s')) return num * 1000;
  return 24 * 60 * 60 * 1000;
}

const REFRESH_COOKIE_NAME = 'refreshToken';
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: parseExpiryToMs(REFRESH_TOKEN_EXPIRES_IN), // 24 hours (86,400,000 ms)
  path: '/'
};

function generateAccessToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name
    },
    JWT_ACCESS_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRES_IN }
  );
}

function generateRefreshToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    JWT_REFRESH_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
  );
}

// ==========================================
// Security helpers: password hashing + role guards
// ==========================================
const ADMIN_ROLES = ['admin', 'supermanager', 'superadmin', 'seo', 'editor'];
const SUPER_ROLES = ['supermanager', 'superadmin'];

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

// Returns { ok, needsUpgrade }. Legacy plain-text passwords still work and are re-hashed on login.
function verifyPassword(password, stored) {
  if (!stored) return { ok: false, needsUpgrade: false };
  if (stored.startsWith('scrypt$')) {
    const [, salt, hash] = stored.split('$');
    const candidate = crypto.scryptSync(String(password), salt, 64);
    const expected = Buffer.from(hash, 'hex');
    return { ok: expected.length === candidate.length && crypto.timingSafeEqual(expected, candidate), needsUpgrade: false };
  }
  const a = Buffer.from(String(password));
  const b = Buffer.from(String(stored));
  return { ok: a.length === b.length && crypto.timingSafeEqual(a, b), needsUpgrade: true };
}

function requireRoles(roles) {
  return async (req, res, next) => {
    const requester = await getRequesterUser(req);
    if (!requester) {
      return res.status(401).json({ success: false, message: 'Please log in to continue.' });
    }
    if (!roles.includes(requester.role)) {
      return res.status(403).json({ success: false, message: 'You do not have permission to do this.' });
    }
    req.authUser = requester;
    next();
  };
}
const requireAdmin = requireRoles(ADMIN_ROLES);
const requireSuper = requireRoles(SUPER_ROLES);

function formatSafeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    avatar: user.avatar,
    joinedDate: user.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '2026'
  };
}

// Directories & Storage Link (storage/uploads + public/storage link)
const storageDir = path.resolve(__dirname, '..', 'storage', 'uploads');
if (!fs.existsSync(storageDir)) {
  fs.mkdirSync(storageDir, { recursive: true });
}
const publicStorageLink = path.resolve(__dirname, '..', 'public', 'storage');
try {
  if (!fs.existsSync(publicStorageLink)) {
    fs.symlinkSync(storageDir, publicStorageLink, 'junction');
  }
} catch (_) {}
const uploadsDir = storageDir;

// ==========================================
// In-Memory Cache Store with TTL & Invalidation
// ==========================================
class MemoryCache {
  constructor() {
    this.cache = new Map();
  }
  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return item.value;
  }
  set(key, value, ttlSeconds = 60) {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000
    });
  }
  del(key) {
    this.cache.delete(key);
  }
  delPrefix(prefix) {
    for (const k of this.cache.keys()) {
      if (k.startsWith(prefix)) this.cache.delete(k);
    }
  }
  clear() {
    this.cache.clear();
  }
}
const cache = new MemoryCache();

// ==========================================
// Rate Limiters (DDoS & Brute-Force Defense)
// ==========================================
// 1. General API limiter: 300 requests per 15 minutes per IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: true,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.'
  }
});

// 2. Sensitive Auth limiter: 5 attempts per 15 minutes (brute-force defense)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: true,
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP. Please wait 15 minutes before trying again.'
  }
});

// 3. Order Placement limiter: 30 orders per 15 minutes (spam checkout defense)
const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: true,
  message: {
    success: false,
    message: 'Too many order requests. Please slow down.'
  }
});

// Initialize database tables & seed
await initDatabase();

// Middlewares
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    process.env.SITE_URL || 'http://localhost:5173'
  ],
  credentials: true
}));
app.use(cookieParser());
app.use(express.json());

// Static file serving with browser Cache-Control (1 day immutable cache)
// Uploaded files are served as inert data: no script execution, no MIME sniffing.
const storageStaticOptions = {
  maxAge: '1d',
  immutable: true,
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox");
  }
};
app.use('/storage', express.static(storageDir, storageStaticOptions));
app.use('/uploads', express.static(storageDir, storageStaticOptions));

// Apply general API rate limiter to all /api routes
app.use('/api', apiLimiter);

// Multer memory storage (holds upload buffer for Sharp WebP conversion)
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp', 'image/gif', 'image/bmp'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only standard image files (PNG, JPG, WEBP, SVG) are allowed.'));
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 12 * 1024 * 1024 }, // 12 MB max upload limit before compression
  fileFilter
});

// Universal WebP Image Optimization Helper (Converts raster images to .webp in tiny KB size)
async function processAndSaveImage(file) {
  if (!file || !file.buffer) {
    throw new Error('No valid image buffer provided.');
  }

  // Preserve SVG vector format, but refuse SVGs that carry scripts or event handlers
  if (file.mimetype === 'image/svg+xml') {
    const svgText = file.buffer.toString('utf8');
    if (/<script|javascript:|\son[a-z]+\s*=|<foreignObject|<iframe|<embed|<object/i.test(svgText)) {
      throw new Error('This SVG contains scripts and was rejected for security reasons.');
    }
    const filename = `upload-${Date.now()}-${Math.random().toString(36).substring(7)}.svg`;
    const targetPath = path.join(storageDir, filename);
    await fs.promises.writeFile(targetPath, file.buffer);
    return {
      filename,
      imageUrl: `/storage/${filename}`,
      format: 'svg'
    };
  }

  // Convert any raster image (PNG, JPG, JPEG, WEBP, BMP, GIF) to highly-optimized WebP
  const filename = `upload-${Date.now()}-${Math.random().toString(36).substring(7)}.webp`;
  const targetPath = path.join(storageDir, filename);

  await sharp(file.buffer)
    .rotate() // auto-orient based on EXIF metadata
    .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80, effort: 4 })
    .toFile(targetPath);

  return {
    filename,
    imageUrl: `/storage/${filename}`,
    format: 'webp'
  };
}

// ==========================================
// 1. Health Check
// ==========================================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    server: 'AeroStore Backend',
    database: (process.env.DB_TYPE || 'sqlite').toLowerCase() === 'mysql' ? 'MySQL (XAMPP MariaDB)' : 'SQLite 3 (node:sqlite)',
    auth: 'JWT with httpOnly Refresh Token Cookies',
    rateLimiting: 'Active (apiLimiter: 300/15m, authLimiter: 15/15m, orderLimiter: 30/15m)',
    cache: 'In-Memory Cache (TTL & Invalidation) + Static 1d Cache-Control',
    time: new Date()
  });
});

// ==========================================
// 2. Authentication API (JWT + httpOnly Refresh Token)
// ==========================================
// Verify a Google OAuth access token with Google and return the verified profile.
// Never trust an email sent by the browser: anyone could claim to be the admin.
async function verifyGoogleAccessToken(accessToken) {
  const allowedClientIds = [process.env.GOOGLE_CLIENT_ID, process.env.VITE_GOOGLE_CLIENT_ID].filter(Boolean);
  if (allowedClientIds.length === 0) throw new Error('Google sign-in is not configured on the server.');

  const infoRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`);
  const info = await infoRes.json().catch(() => ({}));
  if (!infoRes.ok || info.error) throw new Error('Invalid or expired Google token.');
  // The token must have been issued to OUR app, not to some other website's Google client
  if (!allowedClientIds.includes(info.aud) && !allowedClientIds.includes(info.azp)) {
    throw new Error('Google token was not issued for this website.');
  }

  const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  const profile = await profileRes.json().catch(() => ({}));
  if (!profileRes.ok || !profile.email) throw new Error('Could not read the Google profile.');
  if (profile.email_verified === false || profile.email_verified === 'false') {
    throw new Error('Your Google email address is not verified.');
  }
  return profile;
}

app.post('/api/auth/google', authLimiter, async (req, res) => {
  try {
    const googleToken = req.body?.accessToken;
    if (typeof googleToken !== 'string' || !googleToken) {
      return res.status(400).json({ success: false, message: 'Google access token is required.' });
    }

    let profile;
    try {
      profile = await verifyGoogleAccessToken(googleToken);
    } catch (err) {
      return res.status(401).json({ success: false, message: err.message });
    }
    const { email, name, picture } = profile;

    let user = await getUserByEmail(email);
    if (!user) {
      user = await createUser({
        name: name || email.split('@')[0],
        email: email.toLowerCase(),
        password: crypto.randomBytes(16).toString('hex'),
        role: 'customer',
        avatar: picture || null
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await saveUserRefreshToken(user.id, refreshToken);
    setRefreshTokenCookie(res, refreshToken);

    res.json({
      success: true,
      message: 'Logged in with Google successfully!',
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar || picture || null
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Verify password (auto-upgrades legacy plain-text passwords to scrypt hashes)
    const check = verifyPassword(password, user.password);
    if (!check.ok) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    if (check.needsUpgrade) {
      await updateUserPassword(user.id, hashPassword(password)).catch(() => {});
    }

    // Safe user payload
    const safeUser = formatSafeUser(user);

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save refresh token to database
    await saveUserRefreshToken(user.id, refreshToken);

    // Set secure httpOnly cookie
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, COOKIE_OPTIONS);

    res.json({
      success: true,
      message: `Welcome back, ${safeUser.name}!`,
      accessToken,
      user: safeUser
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/auth/register', authLimiter, async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    if (String(password).length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    // Public sign-up always creates a customer. Staff roles are granted only by a Super Admin.
    const role = 'customer';
    const isAdmin = false;

    const newUser = await createUser({
      name,
      email: normalizedEmail,
      password: hashPassword(password),
      role,
      phone: phone || '',
      avatar: isAdmin
        ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80'
    });

    const safeUser = formatSafeUser(newUser);
    const accessToken = generateAccessToken(newUser);
    const refreshToken = generateRefreshToken(newUser);

    // Save refresh token to database
    await saveUserRefreshToken(newUser.id, refreshToken);

    // Set secure httpOnly cookie
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, COOKIE_OPTIONS);

    res.json({
      success: true,
      message: 'Account registered successfully!',
      accessToken,
      user: safeUser
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Refresh Token Endpoint (Consumes httpOnly cookie)
app.post('/api/auth/refresh', async (req, res) => {
  try {
    const token = req.cookies?.[REFRESH_COOKIE_NAME] || req.headers['x-refresh-token'];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No refresh token provided in httpOnly cookie.'
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_REFRESH_SECRET);
    } catch (err) {
      res.clearCookie(REFRESH_COOKIE_NAME, COOKIE_OPTIONS);
      return res.status(403).json({
        success: false,
        message: 'Invalid or expired refresh token.'
      });
    }

    const user = await getUserById(decoded.id);
    if (!user) {
      res.clearCookie(REFRESH_COOKIE_NAME, COOKIE_OPTIONS);
      return res.status(401).json({ success: false, message: 'User not found.' });
    }

    // Verify token matches active database refresh token (revocation & reuse protection)
    if (!user.refresh_token || user.refresh_token !== token) {
      res.clearCookie(REFRESH_COOKIE_NAME, COOKIE_OPTIONS);
      return res.status(403).json({ success: false, message: 'Refresh token revoked, expired, or already used.' });
    }

    // Issue new tokens (Token rotation)
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    // Save updated token to database
    await saveUserRefreshToken(user.id, newRefreshToken);

    // Set new httpOnly cookie
    res.cookie(REFRESH_COOKIE_NAME, newRefreshToken, COOKIE_OPTIONS);

    res.json({
      success: true,
      accessToken: newAccessToken,
      user: formatSafeUser(user)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Logout Endpoint (Clears httpOnly cookie and database token)
app.post('/api/auth/logout', async (req, res) => {
  try {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_REFRESH_SECRET);
        if (decoded?.id) {
          await clearUserRefreshToken(decoded.id);
        }
      } catch (_) {}
    }

    res.clearCookie(REFRESH_COOKIE_NAME, COOKIE_OPTIONS);
    res.json({ success: true, message: 'Logged out successfully, refresh token cookie cleared.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Current User Me Endpoint
app.get('/api/auth/me', async (req, res) => {
  try {
    // 1. Try Bearer access token
    const authHeader = req.headers['authorization'];
    const bearerToken = authHeader && authHeader.split(' ')[1];

    if (bearerToken) {
      try {
        const decoded = jwt.verify(bearerToken, JWT_ACCESS_SECRET);
        const user = await getUserById(decoded.id);
        if (user) {
          return res.json({ success: true, user: formatSafeUser(user) });
        }
      } catch (_) {}
    }

    // 2. Fallback to httpOnly refresh token
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (refreshToken) {
      try {
        const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
        const user = await getUserById(decoded.id);
        if (user && user.refresh_token === refreshToken) {
          return res.json({ success: true, user: formatSafeUser(user) });
        }
      } catch (_) {}
    }

    res.status(401).json({ success: false, message: 'Unauthenticated.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/auth/users', requireAdmin, async (req, res) => {
  try {
    const users = await getAllUsers();
    res.json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Helper to extract requester user from token or cookie
async function getRequesterUser(req) {
  try {
    const authHeader = req.headers['authorization'];
    // Some proxies (Apache/Passenger) strip Authorization, so the client also sends the
    // token as X-Access-Token and ?access_token=.
    const bearerToken =
      (authHeader && authHeader.split(' ')[1]) ||
      req.headers['x-access-token'] ||
      (typeof req.query?.access_token === 'string' ? req.query.access_token : null);
    if (bearerToken) {
      try {
        const decoded = jwt.verify(bearerToken, JWT_ACCESS_SECRET);
        const user = await getUserById(decoded.id);
        if (user) return user;
      } catch (_) {}
    }
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (refreshToken) {
      try {
        const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
        const user = await getUserById(decoded.id);
        if (user) return user;
      } catch (_) {}
    }
  } catch (_) {}
  return null;
}

// Update User Role (Super Admin & Super Manager Privilege)
app.put('/api/auth/users/:id/role', requireSuper, async (req, res) => {
  try {
    const { role } = req.body;
    if (!['superadmin', 'supermanager', 'admin', 'customer'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be superadmin, supermanager, admin, or customer' });
    }

    const requester = await getRequesterUser(req);
    const targetUser = await getUserById(req.params.id);
    if (!targetUser) return res.status(404).json({ success: false, message: 'User not found' });

    if (role === 'superadmin' && requester.role !== 'superadmin') {
      return res.status(403).json({ success: false, message: 'Only a Super Admin can grant the Super Admin role' });
    }

    // Super Manager CANNOT modify Super Admin!
    if (requester && requester.role === 'supermanager' && targetUser.role === 'superadmin') {
      return res.status(403).json({ success: false, message: 'Super Manager cannot modify Super Admin role' });
    }

    const updated = await updateUserRole(req.params.id, role);
    res.json({ success: true, message: `User role updated to ${role}`, user: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete User Endpoint (Super Admin & Super Manager Privilege)
app.delete('/api/auth/users/:id', requireSuper, async (req, res) => {
  try {
    const requester = await getRequesterUser(req);
    const targetUser = await getUserById(req.params.id);
    if (!targetUser) return res.status(404).json({ success: false, message: 'User not found' });

    // Super Manager CANNOT delete Super Admin!
    if (requester && requester.role === 'supermanager' && targetUser.role === 'superadmin') {
      return res.status(403).json({ success: false, message: 'Super Manager cannot remove Super Admin' });
    }

    // Protect Super Admin from being deleted by non-superadmin
    if (targetUser.role === 'superadmin' && requester?.role !== 'superadmin') {
      return res.status(403).json({ success: false, message: 'Only Super Admin can remove a Super Admin' });
    }

    await deleteUserInDb(req.params.id);
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// Products API (Lightweight Database Table with In-Memory Caching)
// ==========================================
// ?lite=1 (storefront lists): no long descriptions and at most 3 images per product
const liteIfAsked = (req, payload) => {
  if (!req.query.lite) return payload;
  return {
    ...payload,
    products: payload.products.map((p) => ({
      ...p,
      description: '',
      images: Array.isArray(p.images) ? p.images.slice(0, 3) : p.images,
      lite: true
    }))
  };
};

// One product with full details, by id, slug or SKU
app.get('/api/products/:id', async (req, res, next) => {
  if (req.params.id === 'charges') return next();
  try {
    const key = String(req.params.id).toLowerCase();
    const product = (await getAllProducts()).find(
      (p) => String(p.id).toLowerCase() === key || (p.slug && p.slug.toLowerCase() === key) || (p.sku && p.sku.toLowerCase() === key)
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const cached = cache.get('products');
    if (cached) {
      res.setHeader('X-Cache', 'HIT');
      res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=60');
      return res.json(liteIfAsked(req, cached));
    }
    const products = await getAllProducts();
    const payload = { success: true, count: products.length, products };
    cache.set('products', payload, 120); // 2 mins TTL
    res.setHeader('X-Cache', 'MISS');
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=60');
    res.json(liteIfAsked(req, payload));
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/products/:id/reviews', async (req, res) => {
  try {
    const reviews = await getReviewsByProductId(req.params.id);
    const count = reviews.length;
    const avgRating = count > 0 ? Number((reviews.reduce((acc, r) => acc + r.rating, 0) / count).toFixed(1)) : 5.0;
    res.json({ success: true, count, rating: avgRating, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/products/:id/reviews', async (req, res) => {
  try {
    const { name, rating, comment, location } = req.body;
    if (!name || !comment) {
      return res.status(400).json({ success: false, message: 'Name and comment are required.' });
    }
    const review = await addReviewToDb({
      productId: req.params.id,
      name,
      location,
      rating,
      comment
    });
    cache.del('products');
    res.status(201).json({ success: true, message: 'Review submitted successfully', review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Product titles: at most 75 characters
const PRODUCT_TITLE_MAX = 75;
const titleTooLong = (name) => typeof name === 'string' && name.trim().length > PRODUCT_TITLE_MAX;

app.post('/api/products', requireAdmin, async (req, res) => {
  if (titleTooLong(req.body?.name)) {
    return res.status(400).json({ success: false, message: `Product title must be ${PRODUCT_TITLE_MAX} characters or less.` });
  }
  try {
    const newProd = await createProduct(req.body);
    cache.del('products');
    cache.del('sitemap');
    res.status(201).json({ success: true, product: newProd });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Turn delivery / tax charging on or off. Body: { chargeDelivery?, chargeTax?, ids? }
// Without `ids` the change applies to every product.
app.post('/api/products/charges', requireAdmin, async (req, res) => {
  try {
    const { chargeDelivery, chargeTax, ids } = req.body || {};
    const updates = {};
    if (typeof chargeDelivery === 'boolean') updates.chargeDelivery = chargeDelivery;
    if (typeof chargeTax === 'boolean') updates.chargeTax = chargeTax;
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'Send chargeDelivery and/or chargeTax as true or false.' });
    }
    if (ids !== undefined && !Array.isArray(ids)) {
      return res.status(400).json({ success: false, message: 'ids must be a list of product ids.' });
    }
    const changed = await setProductChargeFlags({ ids: Array.isArray(ids) ? ids : null, ...updates });
    cache.del('products');
    res.json({ success: true, changed });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/products/:id', requireAdmin, async (req, res) => {
  if (titleTooLong(req.body?.name)) {
    return res.status(400).json({ success: false, message: `Product title must be ${PRODUCT_TITLE_MAX} characters or less.` });
  }
  try {
    const updated = await updateProductInDb(req.params.id, req.body);
    cache.del('products');
    cache.del('sitemap');
    res.json({ success: true, product: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

app.delete('/api/products/:id', requireAdmin, async (req, res) => {
  try {
    await deleteProductInDb(req.params.id);
    cache.del('products');
    cache.del('sitemap');
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Clear All Dummy Products Endpoint
app.delete('/api/products', requireAdmin, async (req, res) => {
  try {
    await clearAllProductsInDb();
    cache.del('products');
    cache.del('sitemap');
    res.json({ success: true, message: 'All products removed from database successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/products/clear', requireAdmin, async (req, res) => {
  try {
    await clearAllProductsInDb();
    cache.del('products');
    cache.del('sitemap');
    res.json({ success: true, message: 'All products removed from database successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// Categories API (Dynamic Store Categories with In-Memory Caching)
// ==========================================
app.get('/api/categories', async (req, res) => {
  try {
    const cached = cache.get('categories');
    if (cached) {
      res.setHeader('X-Cache', 'HIT');
      res.setHeader('Cache-Control', 'public, max-age=120, stale-while-revalidate=120');
      return res.json(cached);
    }
    const categories = await getAllCategories();
    const payload = { success: true, count: categories.length, categories };
    cache.set('categories', payload, 300); // 5 mins TTL
    res.setHeader('X-Cache', 'MISS');
    res.setHeader('Cache-Control', 'public, max-age=120, stale-while-revalidate=120');
    res.json(payload);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/categories', requireAdmin, async (req, res) => {
  try {
    const { name, id, icon, image, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }
    const newCat = await createCategoryInDb({
      id,
      name: name.trim(),
      icon,
      image,
      description
    });
    cache.del('categories');
    cache.del('sitemap');
    res.status(201).json({ success: true, category: newCat });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

app.delete('/api/categories/:id', requireAdmin, async (req, res) => {
  try {
    await deleteCategoryInDb(req.params.id);
    cache.del('categories');
    cache.del('sitemap');
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// ==========================================
// Blogs & Articles API (Public View + Admin Full Management)
// ==========================================
app.get('/api/blogs', async (req, res) => {
  try {
    const wantAll = req.query.all === 'true';
    let includeDrafts = false;

    if (wantAll) {
      const requester = await getRequesterUser(req);
      if (requester && ['admin', 'superadmin', 'supermanager', 'seo', 'editor'].includes(requester.role)) {
        includeDrafts = true;
      }
    }

    const cacheKey = includeDrafts ? 'blogs_all' : 'blogs_published';
    const cached = cache.get(cacheKey);
    if (cached) {
      res.setHeader('X-Cache', 'HIT');
      return res.json(cached);
    }

    const blogs = await getAllBlogs(includeDrafts);
    const payload = { success: true, count: blogs.length, blogs };
    cache.set(cacheKey, payload, 180); // 3 mins TTL
    res.setHeader('X-Cache', 'MISS');
    res.json(payload);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/blogs/:idOrSlug', async (req, res) => {
  try {
    const blog = await getBlogByIdOrSlug(req.params.idOrSlug);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog article not found' });
    }

    if (!blog.is_published) {
      const requester = await getRequesterUser(req);
      if (!requester || !['admin', 'superadmin', 'supermanager', 'seo', 'editor'].includes(requester.role)) {
        return res.status(404).json({ success: false, message: 'Blog article not found' });
      }
    }

    res.json({ success: true, blog });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/blogs', requireAdmin, async (req, res) => {
  try {
    const requester = await getRequesterUser(req);
    if (!requester || !['admin', 'superadmin', 'supermanager', 'seo', 'editor'].includes(requester.role)) {
      return res.status(403).json({ success: false, message: 'Unauthorized. Admin access required.' });
    }

    const { title, slug, excerpt, content, image, category, author, tags, read_time, is_published } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Title is required for blog article' });
    }

    if (content) {
      const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
      if (wordCount > 5000) {
        return res.status(400).json({ success: false, message: 'Article content cannot exceed 5000 words' });
      }
    }

    const newBlog = await createBlog({
      title: title.trim(),
      slug: slug ? slug.trim() : undefined,
      excerpt,
      content,
      image,
      category: category || 'Lifestyle',
      author: author || requester.name || 'Vanta Dubai Editorial',
      tags: tags || '',
      read_time: read_time || '5 min read',
      is_published: is_published !== undefined ? is_published : 1
    });

    cache.del('blogs_all');
    cache.del('blogs_published');
    cache.del('sitemap');
    res.status(201).json({ success: true, blog: newBlog });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

app.put('/api/blogs/:id', requireAdmin, async (req, res) => {
  try {
    const requester = await getRequesterUser(req);
    if (!requester || !['admin', 'superadmin', 'supermanager', 'seo', 'editor'].includes(requester.role)) {
      return res.status(403).json({ success: false, message: 'Unauthorized. Admin access required.' });
    }

    if (req.body.content) {
      const wordCount = req.body.content.trim().split(/\s+/).filter(Boolean).length;
      if (wordCount > 5000) {
        return res.status(400).json({ success: false, message: 'Article content cannot exceed 5000 words' });
      }
    }

    const updated = await updateBlog(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Blog article not found' });
    }

    cache.del('blogs_all');
    cache.del('blogs_published');
    cache.del('sitemap');
    res.json({ success: true, blog: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

app.delete('/api/blogs/:id', requireAdmin, async (req, res) => {
  try {
    const requester = await getRequesterUser(req);
    if (!requester || !['admin', 'superadmin', 'supermanager', 'seo', 'editor'].includes(requester.role)) {
      return res.status(403).json({ success: false, message: 'Unauthorized. Admin access required.' });
    }

    await deleteBlog(req.params.id);
    cache.del('blogs_all');
    cache.del('blogs_published');
    cache.del('sitemap');
    res.json({ success: true, message: 'Blog article deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// ==========================================
// Orders API (Lightweight Database Table with Cash on Delivery)
// ==========================================
app.get('/api/orders', async (req, res) => {
  try {
    const requester = await getRequesterUser(req);
    if (!requester) {
      return res.status(401).json({ success: false, message: 'Please log in to view orders.' });
    }
    let orders = await getAllOrders();
    if (!ADMIN_ROLES.includes(requester.role)) {
      const email = String(requester.email || '').toLowerCase();
      orders = orders.filter((o) =>
        String(o.userId ?? '') === String(requester.id) ||
        (email && String(o.customerEmail || '').toLowerCase() === email)
      );
    }
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/orders/:id', async (req, res) => {
  try {
    const order = await getOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found with this ID.' });
    }
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Middleware: Verify Access Token (Returns 401 on expired token to trigger client silent refresh)
function authenticateOptionalToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_ACCESS_SECRET);
      req.user = decoded;
      return next();
    } catch (err) {
      // 401 Unauthorized triggers the frontend interceptor (authFetch) to silently hit /api/auth/refresh
      return res.status(401).json({
        success: false,
        code: err.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN',
        message: 'Access token expired or invalid. Please refresh token.'
      });
    }
  }

  // Optional for guest checkout
  next();
}

app.post('/api/orders', orderLimiter, authenticateOptionalToken, async (req, res) => {
  try {
    const {
      orderId,
      userId,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      totalAmount,
      currency,
      paymentMethod,
      shippingDetails,
      totals
    } = req.body;

    const chosenPaymentMethod = typeof paymentMethod === 'string' 
      ? paymentMethod 
      : (paymentMethod?.method || 'Cash on Delivery');

    const effectiveUserId = req.user?.id || userId || null;

    const result = await createOrderInDb({
      id: orderId,
      userId: effectiveUserId,
      customerName: customerName || shippingDetails?.fullName || req.user?.name || 'Customer',
      customerEmail: customerEmail || shippingDetails?.email || req.user?.email || '',
      customerPhone: customerPhone || shippingDetails?.phone || '',
      shippingAddress: typeof shippingAddress === 'string' ? shippingAddress : JSON.stringify(shippingDetails || {}),
      items: items || [],
      totalAmount: totalAmount || totals?.total || 0,
      currency: currency || 'AED',
      paymentMethod: chosenPaymentMethod,
      // Never trust status fields from the browser: a customer must not be able to mark an order as paid/shipped.
      paymentStatus: chosenPaymentMethod === 'Cash on Delivery' ? 'Pending (Pay upon arrival)' : 'Pending',
      orderStatus: 'Processing'
    });

    // Send Google SMTP Order Notifications in Background
    sendOrderEmails({
      orderId: result.orderId,
      customerName: customerName || shippingDetails?.fullName || req.user?.name || 'Customer',
      customerEmail: customerEmail || shippingDetails?.email || req.user?.email || '',
      customerPhone: customerPhone || shippingDetails?.phone || '',
      shippingAddress: typeof shippingAddress === 'string' ? shippingAddress : (shippingDetails?.street ? `${shippingDetails.street}, ${shippingDetails.city || 'Dubai'}` : 'Dubai, UAE'),
      items: items || [],
      totalAmount: totalAmount || totals?.total || 0,
      paymentMethod: chosenPaymentMethod
    }).catch((err) => console.error('[Mailer] Background email error:', err.message));

    res.status(201).json({
      success: true,
      order: {
        orderId: result.orderId,
        id: result.orderId,
        userId: effectiveUserId
      }
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

app.put('/api/orders/:id/status', requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (typeof status !== 'string' || !status.trim()) {
      return res.status(400).json({ success: false, message: 'A status is required.' });
    }
    const before = await getOrderById(req.params.id);
    await updateOrderStatusInDb(req.params.id, status);
    res.json({ success: true, message: `Order status updated to ${status}` });

    // Email the customer about the new status in the background (only when it actually changed)
    if (before && before.orderId === req.params.id && before.status !== status) {
      sendOrderStatusEmail({ ...before, status }).catch((err) =>
        console.error('[Mailer] Status email error:', err.message)
      );
    }
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Admin: remove an order completely
app.delete('/api/orders/:id', requireAdmin, async (req, res) => {
  try {
    const removed = await deleteOrderInDb(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, message: 'Order deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// Reviews moderation (admin)
// ==========================================
app.get('/api/admin/reviews', requireAdmin, async (req, res) => {
  try {
    res.json({ success: true, reviews: await getAllReviewsForAdmin() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/reviews/:id', requireAdmin, async (req, res) => {
  try {
    const removed = await deleteReviewInDb(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Review not found.' });
    res.json({ success: true, message: 'Review deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// Contact form messages (public submit, admin inbox)
// ==========================================
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: true,
  message: { success: false, message: 'Too many messages. Please try again later.' }
});

app.post('/api/contact', contactLimiter, async (req, res) => {
  try {
    const clean = (v, max) => String(v ?? '').trim().slice(0, max);
    const name = clean(req.body?.name, 255);
    const email = clean(req.body?.email, 191);
    const message = clean(req.body?.message, 5000);
    if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter your name, a valid email and a message.' });
    }
    const id = await createContactMessage({
      name,
      email,
      phone: clean(req.body?.phone, 50),
      subject: clean(req.body?.subject, 255),
      message
    });
    res.status(201).json({ success: true, id });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/contact', requireAdmin, async (req, res) => {
  try {
    res.json({ success: true, messages: await getContactMessages() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/contact/:id/read', requireAdmin, async (req, res) => {
  try {
    await setContactMessageRead(req.params.id, req.body?.isRead !== false);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/contact/:id', requireAdmin, async (req, res) => {
  try {
    const removed = await deleteContactMessageInDb(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Message not found.' });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// 3. Settings API (Store Configuration with In-Memory Caching)
// ==========================================
app.get('/api/settings', async (req, res) => {
  try {
    const cached = cache.get('settings');
    if (cached) {
      res.setHeader('X-Cache', 'HIT');
      res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=60');
      return res.json(cached);
    }
    const settings = await getAllSettings();
    const payload = { success: true, settings };
    cache.set('settings', payload, 120);
    res.setHeader('X-Cache', 'MISS');
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=60');
    res.json(payload);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/settings', requireAdmin, async (req, res) => {
  try {
    const updates = req.body;
    const settings = await updateSettings(updates);
    cache.del('settings');
    cache.del('sitemap');
    res.json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Universal Storage Image Upload Endpoint (Auto-converts to WebP in KBs)
app.post('/api/upload', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided.' });
    }
    const result = await processAndSaveImage(req.file);
    res.json({
      success: true,
      imageUrl: result.imageUrl,
      url: result.imageUrl,
      path: result.imageUrl,
      filename: result.filename,
      format: result.format,
      message: 'Image converted to WebP and saved successfully.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Settings & Product Image Upload Route (Auto-converts to WebP in KBs)
app.post('/api/settings/upload-image', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided.' });
    }
    const result = await processAndSaveImage(req.file);
    res.json({
      success: true,
      imageUrl: result.imageUrl,
      url: result.imageUrl,
      path: result.imageUrl,
      filename: result.filename,
      format: result.format,
      message: 'Image converted to WebP and saved successfully.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Store Logo Upload (Auto-converts to WebP or preserves SVG)
app.post('/api/settings/logo', requireAdmin, upload.single('logo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No logo file provided.' });
    }
    const result = await processAndSaveImage(req.file);
    const logoUrl = result.imageUrl;
    const settings = await updateSettings({ logoUrl });
    cache.del('settings');
    cache.del('sitemap');

    res.json({
      success: true,
      message: 'Logo converted and saved successfully to storage.',
      logoUrl,
      settings
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Reset Store Logo
app.delete('/api/settings/logo', requireAdmin, async (req, res) => {
  try {
    const current = await getAllSettings();
    if (current.logoUrl) {
      const filename = path.basename(current.logoUrl);
      const filePath = path.join(storageDir, filename);
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (_) {}
      }
    }

    const updated = await updateSettings({ logoUrl: null });
    cache.del('settings');
    cache.del('sitemap');
    res.json({
      success: true,
      message: 'Logo reset to default.',
      settings: updated
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// 4. Dynamic SEO Routes: robots.txt & sitemap.xml
// ==========================================
registerSeoRoutes(app, { cache, getAllSettings, getAllProducts, getAllCategories });

// Update robots.txt
app.post('/api/settings/robots', requireAdmin, async (req, res) => {
  try {
    const { robotsTxt } = req.body;
    if (typeof robotsTxt !== 'string') {
      return res.status(400).json({ success: false, message: 'Invalid robots.txt content' });
    }
    const current = await getAllSettings();
    const updatedSeo = { ...(current.seo || {}), robotsTxt };
    const settings = await updateSettings({ seo: updatedSeo });
    cache.del('settings');
    cache.del('sitemap');

    // Also update public/robots.txt file on disk
    try {
      const robotsPath = path.join(__dirname, '..', 'public', 'robots.txt');
      fs.writeFileSync(robotsPath, robotsTxt, 'utf-8');
    } catch (_) {}

    res.json({ success: true, message: 'robots.txt updated successfully', settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// 5. Production: serve the built React app (dist/) with SPA fallback
// ==========================================
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  res.status(400).json({ success: false, message: err.message || 'Server error' });
});

app.listen(PORT, () => {
  console.log(`[AeroStore SQLite Backend] Server running on http://localhost:${PORT}`);
});
