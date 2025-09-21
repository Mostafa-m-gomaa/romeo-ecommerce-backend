// const multer = require("multer");
// const path = require("path");

// // إعداد مكان الحفظ
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, "uploads/"); // احفظ الصور في مجلد uploads
//   },
//   filename: (req, file, cb) => {
//     cb(null, `${Date.now()}-${file.originalname}`);
//   },
// });

// // فلتر الصيغ
// const fileFilter = (req, file, cb) => {
//   const ext = path.extname(file.originalname).toLowerCase();
//   if ([".png", ".jpg", ".jpeg", ".webp"].includes(ext)) {
//     cb(null, true);
//   } else {
//     cb(new Error("Only images are allowed"));
//   }
// };

// const upload = multer({
//   storage,
//   fileFilter,
//   limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
// });

// module.exports = upload;
// utils/upload.js
const multer = require("multer");
const path = require("path");

// مكان الحفظ
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`)
});

// فلتر الصيغ (أكثر قوة)
const allowedExt = new Set([".png", ".jpg", ".jpeg", ".webp"]); // يفضّل الإبقاء عليها
const fileFilter = (req, file, cb) => {
  const extOk = allowedExt.has(path.extname(file.originalname).toLowerCase());
  const mimeOk = file.mimetype && file.mimetype.startsWith("image/");

  if (extOk || mimeOk) return cb(null, true);
  // رجّع Error لمولتر عشان يطلع الرسالة دي
  return cb(new Error("Only images are allowed"));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

module.exports = upload;
