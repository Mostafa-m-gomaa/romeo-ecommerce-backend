// const Product = require('../models/Products');
// const SubCategory = require('../models/SubCategory');

// const normalizeImages = (req, body, files) => {
//   const base = req && req.protocol && req.get ? `${req.protocol}://${req.get('host')}` : '';
//   const imgs = [];
//   if (Array.isArray(files) && files.length) for (const f of files) imgs.push({ url: `${base}/uploads/${f.filename}`, alt: body.name });
//   const bImgs = body.images || body.image;
//   if (typeof bImgs === 'string') imgs.push({ url: bImgs.startsWith('http') ? bImgs : `${base}${bImgs}`, alt: body.name });
//   if (Array.isArray(bImgs)) for (const u of bImgs) imgs.push({ url: u.startsWith('http') ? u : `${base}${u}`, alt: body.name });
//   return imgs;
// };

// exports.createProduct = async (req, res) => {
//   try {
//     const images = normalizeImages(req, req.body, req.files);
//     const product = await Product.create({
//       name: req.body.name,
//       sku: req.body.sku,
//       quantity: req.body.quantity ?? 0,
//       price: req.body.price,
//       costPrice: req.body.costPrice ?? req.body.realPrice ?? 0,
//       discountPrice: req.body.discountPrice,
//       currency: req.body.currency,
//       description: req.body.description,
//       images,
//       subCategory: req.body.subCategory,
//       brand: req.body.brand,
//       weight: req.body.weight,
//       dimensions: req.body.dimensions,
//     });
//     if (product.subCategory) await SubCategory.findByIdAndUpdate(product.subCategory, { $addToSet: { products: product._id } });
//     res.status(201).json(product);
//   } catch (e) { if (e.code === 11000) return res.status(409).json({ message: 'Duplicate key', keyValue: e.keyValue }); res.status(400).json({ message: e.message }); }
// };

// exports.getAllProducts = async (req, res) => {
//   try { const page = Math.max(parseInt(req.query.page||'1',10),1); const limit = Math.min(Math.max(parseInt(req.query.limit||'20',10),1),100); const skip = (page-1)*limit; const q = {}; if (req.query.search) q.$text = { $search: req.query.search }; if (req.query.subCategory) q.subCategory = req.query.subCategory; const [items,total] = await Promise.all([ Product.find(q).sort({ createdAt:-1 }).skip(skip).limit(limit), Product.countDocuments(q) ]); res.json({ page, limit, total, items }); } catch (e) { res.status(500).json({ message: e.message }); }
// };

// exports.getProduct = async (req, res) => { try { const p = await Product.findById(req.params.id); if (!p) return res.status(404).json({ message: 'Product not found' }); res.json(p); } catch (e) { res.status(500).json({ message: e.message }); } };

// exports.updateProduct = async (req, res) => {
//   try {
//     const p = await Product.findById(req.params.id); if (!p) return res.status(404).json({ message: 'Product not found' });
//     const prevSub = p.subCategory ? String(p.subCategory) : null;
//     if (req.body.name) p.name = req.body.name; if (req.body.sku) p.sku = req.body.sku;
//     if (req.body.quantity != null) p.quantity = Math.max(0, Number(req.body.quantity));
//     if (req.body.price != null) p.price = Number(req.body.price);
//     if (req.body.costPrice != null) p.costPrice = Number(req.body.costPrice);
//     if (req.body.discountPrice != null) p.discountPrice = Number(req.body.discountPrice);
//     if (req.body.currency) p.currency = req.body.currency;
//     if (req.body.description != null) p.description = req.body.description;
//     if (req.body.brand) p.brand = req.body.brand;
//     if (req.body.weight != null) p.weight = Number(req.body.weight);
//     if (req.body.dimensions) p.dimensions = req.body.dimensions;
//     const addedImages = normalizeImages(req, req.body, req.files); if (addedImages.length) p.images = addedImages; // replace
//     if (req.body.subCategory) p.subCategory = req.body.subCategory;
//     await p.save();
//     const newSub = p.subCategory ? String(p.subCategory) : null;
//     if (prevSub && prevSub !== newSub) await SubCategory.findByIdAndUpdate(prevSub, { $pull: { products: p._id } });
//     if (newSub && prevSub !== newSub) await SubCategory.findByIdAndUpdate(newSub, { $addToSet: { products: p._id } });
//     res.json(p);
//   } catch (e) { res.status(400).json({ message: e.message }); }
// };

// exports.deleteProduct = async (req, res) => {
//   try { const product = await Product.findByIdAndDelete(req.params.id); if (!product) return res.status(404).json({ message: 'Product not found' }); if (product.subCategory) await SubCategory.findByIdAndUpdate(product.subCategory, { $pull: { products: product._id } }); res.json({ message: 'Product deleted successfully' }); } catch (e) { res.status(500).json({ message: e.message }); }
// };


// // ---------- controllers/categoryControllers.js ----------
// const Category = require('../models/Category');
// exports.createCategory = async (req, res) => { try { const cat = await Category.create({ name: req.body.name, image: req.file ? `/uploads/${req.file.filename}` : req.body.image }); res.status(201).json(cat); } catch (e) { if (e.code === 11000) return res.status(409).json({ message: 'Duplicate key', keyValue: e.keyValue }); res.status(400).json({ message: e.message }); } };
// exports.getAllCategories = async (_req, res) => { try { const cats = await Category.find().sort({ createdAt: -1 }); res.json(cats); } catch (e) { res.status(500).json({ message: e.message }); } };
// exports.getCategoryById = async (req, res) => { try { const cat = await Category.findById(req.params.id).populate('subcategories'); if (!cat) return res.status(404).json({ message: 'Category not found' }); res.json(cat); } catch (e) { res.status(500).json({ message: e.message }); } };
// exports.updateCategory = async (req, res) => { try { const update = { name: req.body.name }; if (req.file) update.image = `/uploads/${req.file.filename}`; else if (req.body.image) update.image = req.body.image; const cat = await Category.findByIdAndUpdate(req.params.id, update, { new: true }); if (!cat) return res.status(404).json({ message: 'Category not found' }); res.json(cat); } catch (e) { res.status(500).json({ message: e.message }); } };
// exports.deleteCategory = async (req, res) => { try { const cat = await Category.findByIdAndDelete(req.params.id); if (!cat) return res.status(404).json({ message: 'Category not found' }); res.json({ message: 'Category deleted successfully' }); } catch (e) { res.status(500).json({ message: e.message }); } };

// ---------- controllers/productAndCategory.controllers.js ----------

const Product = require('../models/Products');
const SubCategory = require('../models/SubCategory');
const Category = require('../models/Category');

/* --------------------------------- Helpers -------------------------------- */

function getBaseUrl(req) {
  // CDN/domain override
  const fromEnv = process.env.PUBLIC_BASE_URL || process.env.ASSETS_BASE_URL || process.env.FILE_BASE_URL;
  if (fromEnv) return String(fromEnv).replace(/\/$/, '');

  const proto = req.get('x-forwarded-proto') || req.protocol;
  const host  = req.get('x-forwarded-host') || req.get('host');
  return `${proto}://${host}`;
}

// يحوّل أي مسار (قد يكون نسبي/محلي) إلى URL كامل
function toAbsoluteUploadUrl(raw, req) {
  if (!raw) return raw;
  let s = String(raw).trim().replace(/\\/g, '/');     // دعم ويندوز
  if (/^https?:\/\//i.test(s)) return s;              // جاهز

  // اشيل public/ لو موجودة
  s = s.replace(/^\/?public\//i, '');

  // لو فيه uploads في النص، ابدأ من هناك
  const ix = s.toLowerCase().lastIndexOf('/uploads/');
  if (ix !== -1) s = s.slice(ix + 1); // بعد الـ leading slash

  // ضمن يبدأ بـ /uploads/
  if (!s.startsWith('uploads/')) s = s.replace(/^\/+/, '');
  if (!s.startsWith('uploads/')) s = `uploads/${s}`;
  return `${getBaseUrl(req)}/${s}`;
}

// يحوّل مصفوفة الصور إلى [{url,alt}] بروابط كاملة
function normalizeImages(req, body, files) {
  const out = [];

  // 1) single: req.file (multer.single)
  if (req.file?.filename) {
    out.push({ url: toAbsoluteUploadUrl(req.file.filename, req), alt: body?.name });
  }

  // 2) array: req.files as File[]
  if (Array.isArray(files) && files.length) {
    for (const f of files) {
      if (f?.filename) out.push({ url: toAbsoluteUploadUrl(f.filename, req), alt: body?.name });
    }
  }

  // 3) fields: req.files.images (multer.fields)
  if (files && !Array.isArray(files) && files.images) {
    const imgs = Array.isArray(files.images) ? files.images : [files.images];
    for (const f of imgs) {
      if (f?.filename) out.push({ url: toAbsoluteUploadUrl(f.filename, req), alt: body?.name });
    }
  }

  // 4) body.images / body.image (string | JSON | string[])
  const bImgs = body?.images ?? body?.image;
  if (bImgs) {
    if (typeof bImgs === 'string') {
      try {
        const parsed = JSON.parse(bImgs);
        if (Array.isArray(parsed)) {
          for (const u of parsed) if (u) out.push({ url: toAbsoluteUploadUrl(u, req), alt: body?.name });
        } else if (parsed) {
          out.push({ url: toAbsoluteUploadUrl(parsed, req), alt: body?.name });
        }
      } catch {
        out.push({ url: toAbsoluteUploadUrl(bImgs, req), alt: body?.name });
      }
    } else if (Array.isArray(bImgs)) {
      for (const u of bImgs) if (u) out.push({ url: toAbsoluteUploadUrl(u, req), alt: body?.name });
    }
  }

  return out;
}

// يحوّل صور Product/Category إلى absolute URLs داخل نسخة Plain Object
function materializeImagesForResponse(doc, req) {
  if (!doc) return doc;
  const obj = doc.toObject ? doc.toObject() : { ...doc };

  // Product: images = [{url, alt} | string]
  if (Array.isArray(obj.images)) {
    obj.images = obj.images.map((img) => {
      if (!img) return img;
      if (typeof img === 'string') return toAbsoluteUploadUrl(img, req);
      const raw =
        img.url || img.path || img.location || img.key || img.filename;
      return { ...img, url: toAbsoluteUploadUrl(raw, req) };
    });
  }

  // Category: image = string
  if (obj.image) {
    obj.image = toAbsoluteUploadUrl(obj.image, req);
  }

  return obj;
}

/* ------------------------------- Products APIs ----------------------------- */

exports.createProduct = async (req, res) => {
  try {
    const images = normalizeImages(req, req.body, req.files);

    const product = await Product.create({
      name: req.body.name,
      quantity: req.body.quantity ?? 0,
      price: req.body.price,
      costPrice: req.body.costPrice ?? req.body.realPrice ?? 0,
      discountPrice: req.body.discountPrice,
      currency: req.body.currency,
      description: req.body.description,
      images, // نخزن روابط كاملة مباشرة
      subCategory: req.body.subCategory,
      brand: req.body.brand,
      weight: req.body.weight,
      dimensions: req.body.dimensions,
    });

    if (product.subCategory) {
      await SubCategory.findByIdAndUpdate(product.subCategory, { $addToSet: { products: product._id } });
    }

    // نرجّع نسخة images فيها URLs أكيدة (ولو قديمة تتحوّل)
    return res.status(201).json(materializeImagesForResponse(product, req));
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({ message: 'Duplicate key', keyValue: e.keyValue });
    }
    return res.status(400).json({ message: e.message });
  }
};

exports.getAllProducts = async (req, res) => {
  try {
    const page  = Math.max(parseInt(req.query.page || '1', 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || '20', 10), 1), 100);
    const skip  = (page - 1) * limit;

    const q = {};
    if (req.query.search) q.$text = { $search: req.query.search };
    if (req.query.subCategory) q.subCategory = req.query.subCategory;

    const [items, total] = await Promise.all([
      Product.find(q).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Product.countDocuments(q),
    ]);

    // ضمن URLs كاملة في الاستجابة
    const data = items.map((doc) => materializeImagesForResponse(doc, req));

    res.json({ page, limit, total, items: data });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.getProduct = async (req, res) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ message: 'Product not found' });
    res.json(materializeImagesForResponse(p, req));
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ message: 'Product not found' });

    const prevSub = p.subCategory ? String(p.subCategory) : null;

    if (req.body.name) p.name = req.body.name;
    if (req.body.sku) p.sku = req.body.sku;
    if (req.body.quantity != null) p.quantity = Math.max(0, Number(req.body.quantity));
    if (req.body.price != null) p.price = Number(req.body.price);
    if (req.body.costPrice != null) p.costPrice = Number(req.body.costPrice);
    if (req.body.discountPrice != null) p.discountPrice = Number(req.body.discountPrice);
    if (req.body.currency) p.currency = req.body.currency;
    if (req.body.description != null) p.description = req.body.description;
    if (req.body.brand) p.brand = req.body.brand;
    if (req.body.weight != null) p.weight = Number(req.body.weight);
    if (req.body.dimensions) p.dimensions = req.body.dimensions;

    // استبدال الصور لو أرسلت صور جديدة (files/body)
    const addedImages = normalizeImages(req, req.body, req.files);
    if (addedImages.length) p.images = addedImages;

    if (req.body.subCategory) p.subCategory = req.body.subCategory;

    await p.save();

    const newSub = p.subCategory ? String(p.subCategory) : null;
    if (prevSub && prevSub !== newSub) {
      await SubCategory.findByIdAndUpdate(prevSub, { $pull: { products: p._id } });
    }
    if (newSub && prevSub !== newSub) {
      await SubCategory.findByIdAndUpdate(newSub, { $addToSet: { products: p._id } });
    }

    res.json(materializeImagesForResponse(p, req));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (product.subCategory) {
      await SubCategory.findByIdAndUpdate(product.subCategory, { $pull: { products: product._id } });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

/* ------------------------------- Categories APIs --------------------------- */

exports.createCategory = async (req, res) => {
  try {
    const image = req.file
      ? toAbsoluteUploadUrl(req.file.filename, req)
      : toAbsoluteUploadUrl(req.body.image, req);

    const cat = await Category.create({
      name: req.body.name,
      description: req.body.description,
      image,
    });

    res.status(201).json(materializeImagesForResponse(cat, req));
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({ message: 'Duplicate key', keyValue: e.keyValue });
    }
    res.status(400).json({ message: e.message });
  }
};

exports.getAllCategories = async (req, res) => {
  try {
    const cats = await Category.find().sort({ createdAt: -1 });
    const data = cats.map((c) => materializeImagesForResponse(c, req));
    res.json(data);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.getCategoryById = async (req, res) => {
  try {
    const cat = await Category.findById(req.params.id).populate('subcategories');
    if (!cat) return res.status(404).json({ message: 'Category not found' });
    res.json(materializeImagesForResponse(cat, req));
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const update = {
      name: req.body.name,
      description: req.body.description,
    };

    if (req.file) {
      update.image = toAbsoluteUploadUrl(req.file.filename, req);
    } else if (req.body.image) {
      update.image = toAbsoluteUploadUrl(req.body.image, req);
    }

    const cat = await Category.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!cat) return res.status(404).json({ message: 'Category not found' });

    res.json(materializeImagesForResponse(cat, req));
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const cat = await Category.findByIdAndDelete(req.params.id);
    if (!cat) return res.status(404).json({ message: 'Category not found' });
    res.json({ message: 'Category deleted successfully' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
