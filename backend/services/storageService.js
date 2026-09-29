// Storage layer. Only this file knows WHERE files live.
// To use S3/R2/Supabase/Cloudinary later, keep the same two functions: save() and remove().
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..', '..', 'uploads');

// save(buffer, folder, ext) -> public URL, e.g. "/uploads/music/ab12.mp3"
async function save(buffer, folder, ext) {
  const name = crypto.randomBytes(12).toString('hex') + ext;
  await fs.mkdir(path.join(ROOT, folder), { recursive: true });
  await fs.writeFile(path.join(ROOT, folder, name), buffer);
  return `/uploads/${folder}/${name}`;
}

// remove(url) -> deletes the file behind a URL (never throws)
async function remove(url) {
  try {
    if (!url || !url.startsWith('/uploads/')) return;
    const file = path.resolve(ROOT, url.replace('/uploads/', ''));
    if (!file.startsWith(ROOT)) return; // safety: stay inside uploads
    await fs.unlink(file);
  } catch (e) { /* already gone */ }
}

module.exports = { save, remove, ROOT };
