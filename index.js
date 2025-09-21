// // index.js
// require('dotenv').config();

// const express = require('express');
// const cors = require('cors');
// const morgan = require('morgan');

// const { initAdmin } = require('./admin');        // ✅ نحتاج ده فقط
// const connectDb = require('./config/db');        // يفترض بيعمل mongoose.connect داخلياً

// // Routes
// const categoryRoutes = require('./routes/categoryRoutes');
// const subCategoryRoutes = require('./routes/subCategoryRoutes'); // تأكد من الاسم والمسار
// const productRoutes = require('./routes/productRoutes');
// const orderRoutes = require('./routes/orderRoutes');

// const PORT = process.env.PORT || 5000;

// (async () => {
//   try {
//     // 1) Connect DB مرة واحدة
//     await connectDb();
//     console.log('✅ MongoDB connected');

//     // 2) App واحدة
//     const app = express();
//     app.use(cors());
//     app.use(express.json());
//     app.use(morgan('dev'));
//     app.use('/uploads', express.static('uploads'));

//     // 3) AdminJS
//     const { admin, router } = await initAdmin();
//     app.use(admin.options.rootPath, router); // مثلاً /admin

//     // 4) API routes
//     app.use('/api/categories', categoryRoutes);
//     app.use('/api/subcategories', subCategoryRoutes);
//     app.use('/api/products', productRoutes);
//     app.use('/api/orders', orderRoutes);

//     // 5) Health check
//     app.get('/health', (_, res) => res.send('ok'));

//     // 6) Listen واحد
//     app.listen(PORT, () => {
//       console.log(`🚀 Server running on port ${PORT}`);
//       console.log(`🔐 AdminJS at http://localhost:${PORT}${admin.options.rootPath}`);
//     });
//   } catch (err) {
//     console.error('❌ Startup failed:', err);
//     process.exit(1);
//   }
// })();

// index.js

// require('dotenv').config();
// const express = require('express');
// const cors = require('cors');
// const morgan = require('morgan');
// const cookieParser = require('cookie-parser');
// const path = require('path');

// const { initAdmin } = require('./admin');
// const connectDb = require('./config/db');

// // API Routes
// const authRoutes = require('./routes/authRoutes');       // ⬅️ جديد
// const userRoutes = require('./routes/userRoutes');       // ⬅️ جديد
// const categoryRoutes = require('./routes/categoryRoutes');
// const subCategoryRoutes = require('./routes/subCategoryRoutes');
// const productRoutes = require('./routes/productRoutes');
// const orderRoutes = require('./routes/orderRoutes');

// const PORT = process.env.PORT || 5000;

// // CORS (لو عندك Cookies للريفريش لازم credentials=true و origin محدد)
// const ALLOWED_ORIGINS = (process.env.FRONTEND_ORIGIN || 'http://localhost:3000')
//   .split(',')
//   .map(s => s.trim());

// const corsOptions = {
//   origin: ALLOWED_ORIGINS,
//   credentials: true, // ⬅️ مهم مع كوكي الريفريش
// };

// (async () => {
//   try {
//     // 1) Connect DB
//     await connectDb();
//     console.log('✅ MongoDB connected');

//     // 2) App
//     const app = express();
//     app.get('/health', (_, res) => res.send('ok'));

//     // لو وراء Proxy (NGINX/Render/Heroku)، خليه يثق في البروكسي عشان الكوكي secure تشتغل صح
//     if (process.env.NODE_ENV === 'production') {
//       app.set('trust proxy', 1);
//     }

//     app.use(cors(corsOptions));
//     app.use(express.json());
//     app.use(cookieParser());
//     app.use(morgan('dev'));

//     // ملفات الرفع
//     app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

//     // 3) AdminJS
//     const { admin, router } = await initAdmin();
//     app.use(admin.options.rootPath, router); // مثال: /admin

//     // 4) API routes
//     app.use('/api/auth', authRoutes);          // ⬅️ جديد
//     app.use('/api/users', userRoutes);         // ⬅️ جديد
//     app.use('/api/categories', categoryRoutes);
//     app.use('/api/subcategories', subCategoryRoutes);
//     app.use('/api/products', productRoutes);
//     app.use('/api/orders', orderRoutes);

//     // 5) Health check

//     // 6) 404 + Error handler (اختياري بس مفيد)
//     app.use((req, res) => res.status(404).json({ message: 'Not found' }));
//     // eslint-disable-next-line no-unused-vars
//     app.use((err, _req, res, _next) => {
//       console.error('Unhandled error:', err);
//       res.status(500).json({ message: err.message || 'Server error' });
//     });

//     // 7) Listen
//     app.listen(PORT, () => {
//       console.log(`🚀 Server running on port ${PORT}`);
//       console.log(`🔐 AdminJS at http://localhost:${PORT}${admin.options.rootPath}`);
//     });
//   } catch (err) {
//     console.error('❌ Startup failed:', err);
//     process.exit(1);
//   }
// })();
// index.js
// index.js
// index.js
// index.js
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const path = require('path');

const { initAdmin } = require('./admin');
const connectDb = require('./config/db');

// API Routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const subCategoryRoutes = require('./routes/subCategoryRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');

const PORT = process.env.PORT || 5000;

/* ========================= CORS =========================
   FRONTEND_ORIGIN='*'  => يسمح لأي Origin (مع credentials) عن طريق عكس الـ Origin.
   أو حط allowlist مفصّلة: FRONTEND_ORIGIN=http://localhost:5173,http://localhost:3000
========================================================= */
const DEFAULT_ORIGINS = ['http://localhost:5173', 'http://localhost:3000'];
const envOrigins = (process.env.FRONTEND_ORIGIN || '').trim();
const allowAll = envOrigins === '*';

const ALLOWED_ORIGINS = allowAll
  ? []
  : (envOrigins
      ? envOrigins.split(',').map(s => s.trim()).filter(Boolean)
      : DEFAULT_ORIGINS);

const corsOptions = {
  origin(origin, cb) {
    // طلبات بدون Origin (curl/health) أو وضع السماح الكلي
    if (!origin || allowAll) return cb(null, true);
    cb(null, ALLOWED_ORIGINS.includes(origin));
  },
  credentials: true,
  methods: ['GET','HEAD','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
  // مفيش app.options('*') في Express v5 عشان path-to-regexp
};

(async () => {
  try {
    await connectDb();
    console.log('✅ MongoDB connected');

    const app = express();

    // Health أولاً
    app.get('/health', (_req, res) => res.status(200).json({ ok: true }));

    if (process.env.NODE_ENV === 'production') {
      app.set('trust proxy', 1);
    }

    // CORS (الـ cors ميدلوير هيهاندل OPTIONS تلقائيًا)
    app.use(cors(corsOptions));

    // Parsers & Logs
    app.use(express.json({ limit: '2mb' }));
    app.use(cookieParser());
    app.use(morgan('dev'));

    // Static uploads
    app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
    app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


    // AdminJS
    const { admin, router } = await initAdmin();
    app.use(admin.options.rootPath, router); // /admin

    // API routes
    app.use('/api/auth', authRoutes);
    app.use('/api/users', userRoutes);
    app.use('/api/categories', categoryRoutes);
    app.use('/api/subcategories', subCategoryRoutes);
    app.use('/api/products', productRoutes);
    app.use('/api/orders', orderRoutes);

    // 404 + Error handler
    app.use((req, res) => res.status(404).json({ message: 'Not found' }));
    // eslint-disable-next-line no-unused-vars
    app.use((err, _req, res, _next) => {
      console.error('Unhandled error:', err);
      res.status(500).json({ message: err.message || 'Server error' });
    });

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🔐 AdminJS at http://localhost:${PORT}${admin.options.rootPath}`);
      console.log('🌍 CORS mode:', allowAll ? 'ALLOW ALL (*)' : `Allowlist: ${ALLOWED_ORIGINS.join(', ')}`);
    });
  } catch (err) {
    console.error('❌ Startup failed:', err);
    process.exit(1);
  }
})();
