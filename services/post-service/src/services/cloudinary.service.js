const cloudinary = require('cloudinary').v2;
const config = require('../config');

// Configure Cloudinary
if (config.cloudinary.cloudName && config.cloudinary.apiKey && config.cloudinary.apiSecret) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret
  });
}

/**
 * Upload image to Cloudinary
 * @param {string} base64Image - Base64 encoded image
 * @param {string} folder - Folder name in Cloudinary
 * @returns {Promise<string>} - URL of uploaded image
 */
async function uploadImage(base64Image, folder = 'posts') {
  try {
    if (!base64Image) {
      throw new Error('No image provided');
    }

    const result = await cloudinary.uploader.upload(base64Image, {
      folder: `pawcare/${folder}`,
      transformation: [
        { width: 1200, height: 630, crop: 'limit' },
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    });

    return result.secure_url;
  } catch (error) {
    console.error('[CLOUDINARY ERROR]', error);
    throw new Error('Lỗi khi upload ảnh');
  }
}

/**
 * Delete image from Cloudinary
 * @param {string} publicId - Public ID of the image
 */
async function deleteImage(publicId) {
  try {
    await cloudinary.uploader.destroy(publicId);
    return true;
  } catch (error) {
    console.error('[CLOUDINARY DELETE ERROR]', error);
    return false;
  }
}

/**
 * Extract public ID from Cloudinary URL
 * @param {string} url - Cloudinary URL
 * @returns {string} - Public ID
 */
function extractPublicId(url) {
  if (!url || !url.includes('cloudinary.com')) {
    return null;
  }

  const parts = url.split('/');
  const uploadIndex = parts.indexOf('upload');
  if (uploadIndex === -1) {
    return null;
  }

  const pathParts = parts.slice(uploadIndex + 2);
  const publicIdWithExt = pathParts.join('/');
  const publicId = publicIdWithExt.substring(0, publicIdWithExt.lastIndexOf('.'));
  
  return publicId;
}

module.exports = {
  uploadImage,
  deleteImage,
  extractPublicId
};
