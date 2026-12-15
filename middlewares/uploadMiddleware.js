const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png'];
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB

function createUploader(subFolder, prefix) {
  const destinationDir = path.resolve(__dirname, '..', 'uploads', subFolder);
  fs.mkdirSync(destinationDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, destinationDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
      cb(null, `${prefix}-${uniqueSuffix}${ext}`);
    },
  });

  const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype) || !ALLOWED_EXTENSIONS.includes(ext)) {
      const err = new Error('Format berkas harus berupa gambar JPG atau PNG');
      err.statusCode = 400;
      return cb(err, false);
    }
    return cb(null, true);
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: MAX_FILE_SIZE,
    },
  });
}

const uploadLapanganFoto = createUploader('lapangan', 'lapangan').single('foto');
const uploadBuktiTransfer = createUploader('bukti', 'bukti').single('bukti_transfer');

module.exports = {
  uploadLapanganFoto,
  uploadBuktiTransfer,
};