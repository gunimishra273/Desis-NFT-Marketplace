const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary'); 

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'nft_marketplace',
    allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
    // Optimizes delivery: auto-format (WebP/AVIF) and auto-quality
    transformation: [
      { width: 1000, height: 1000, crop: 'limit' },
      { quality: 'auto', fetch_format: 'auto' }
    ],
  },
});

// Initialize multer with the Cloudinary storage
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit for high-res NFTs
});

module.exports = upload;