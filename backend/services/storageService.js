const cloudinary = require('cloudinary').v2;

// Configure Cloudinary using separate environment variables.
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Determine Cloudinary resource type.
// Music/audio files use the "video" resource type.
// Posters/images use the "image" resource type.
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

    let publicId = url.split('/upload/')[1];

    if (!publicId) return;

    // Remove Cloudinary version, e.g. v123456789/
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