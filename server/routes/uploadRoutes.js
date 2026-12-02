const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect } = require('../middleware/authMiddleware');

const getUploadDir = (folder) => {
  const baseDir = process.env.VERCEL
    ? path.join('/tmp', 'uploads', folder)
    : path.join(__dirname, '..', 'uploads', folder);
  fs.mkdirSync(baseDir, { recursive: true });
  return baseDir;
};

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const isFeatured = req.path.includes('featured');
    const folder = isFeatured ? 'featured' : 'content';
    cb(null, getUploadDir(folder));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedExtensions = /jpeg|jpg|png|webp/;
  const ext = allowedExtensions.test(path.extname(file.originalname).toLowerCase());
  const mime = allowedExtensions.test(file.mimetype);

  if (ext && mime) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, JPG, PNG, and WebP image formats are allowed.'), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter,
});

const handleUpload = (folder) => (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please provide an image file' });
    }

    const imageUrl = `/uploads/${folder}/${req.file.filename}`;
    return res.status(200).json({
      success: true,
      message: `${folder === 'featured' ? 'Featured' : 'Content'} image uploaded successfully`,
      imageUrl,
    });
  });
};

// @desc    Upload featured image
// @route   POST /api/upload/featured
// @access  Private (Admin)
router.post('/featured', protect, handleUpload('featured'));

// @desc    Upload content inline image
// @route   POST /api/upload/content
// @access  Private (Admin)
router.post('/content', protect, handleUpload('content'));

module.exports = router;
