const cloudinary = require('cloudinary').v2;

// Cloudinary uses CLOUDINARY_URL from your environment variables.
// Example:
// CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME

if (!process.env.CLOUDINARY_URL) {
  console.warn('WARNING: CLOUDINARY_URL is not configured.');
}

// Determine Cloudinary resource type.
// Music/audio files are uploaded as "video" resources by Cloudinary.
// Posters/images are uploaded as "image" resources.
function getResourceType(folder) {
  return folder === 'music' ? 'video' : 'image';
}

// save(buffer, folder, ext) -> Cloudinary secure URL
async function save(buffer, folder, ext) {
  const resourceType = getResourceType(folder);

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `eldersveil/${folder}`,
        resource_type: resourceType,
        use_filename: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          return reject(error);
        }

        resolve(result.secure_url);
      }
    );

    uploadStream.end(buffer);
  });
}

// remove(url) -> deletes the corresponding Cloudinary file
async function remove(url) {
  try {
    if (!url || !url.includes('res.cloudinary.com')) return;

    const resourceType = url.includes('/video/upload/')
      ? 'video'
      : 'image';

    // Extract the path after /upload/
    let publicId = url.split('/upload/')[1];

    if (!publicId) return;

    // Remove version segment such as v123456789/
    publicId = publicId.replace(/^v\d+\//, '');

    // Remove file extension
    publicId = publicId.replace(/\.[^/.]+$/, '');

    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      type: 'upload',
    });
  } catch (error) {
    console.error('Cloudinary delete error:', error.message);
  }
}

module.exports = {
  save,
  remove,
};