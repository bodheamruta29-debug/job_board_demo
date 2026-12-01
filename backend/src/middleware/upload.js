const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const MAX_MB = Number(process.env.MAX_RESUME_SIZE_MB || 5);
const MAX_BYTES = MAX_MB * 1024 * 1024;

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.doc', '.docx']);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

function getUploadDir() {
  const configured = process.env.UPLOAD_DIR || './uploads/resumes';
  const resolved = path.resolve(process.cwd(), configured);
  if (!fs.existsSync(resolved)) {
    fs.mkdirSync(resolved, { recursive: true });
  }
  return resolved;
}

function hasValidMagicBytes(buffer, ext) {
  if (!buffer || buffer.length < 8) return false;

  if (ext === '.pdf') {
    // %PDF-
    return (
      buffer[0] === 0x25 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x44 &&
      buffer[3] === 0x46 &&
      buffer[4] === 0x2d
    );
  }

  if (ext === '.doc') {
    // OLE2 Compound File: D0 CF 11 E0 A1 B1 1A E1
    const docSig = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
    return docSig.every((byte, idx) => buffer[idx] === byte);
  }

  if (ext === '.docx') {
    // ZIP container: PK\x03\x04
    return (
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04
    );
  }

  return false;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_BYTES,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return cb(new Error('Only PDF, DOC, and DOCX files are allowed.'));
    }
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(new Error('Invalid resume file MIME type.'));
    }
    return cb(null, true);
  },
});

function handleResumeUpload(req, res, next) {
  upload.single('resume')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return res
          .status(400)
          .json({ error: `Resume file must be ${MAX_MB} MB or smaller.` });
      }
      return res.status(400).json({ error: err.message || 'Invalid file upload.' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Resume file is required.' });
    }

    const ext = path.extname(req.file.originalname || '').toLowerCase();
    if (!hasValidMagicBytes(req.file.buffer, ext)) {
      return res.status(400).json({
        error: 'Uploaded file failed signature validation. Please upload a valid PDF, DOC, or DOCX.',
      });
    }

    const storedName = `${crypto.randomUUID()}${ext}`;
    const uploadDir = getUploadDir();
    const targetPath = path.join(uploadDir, storedName);

    try {
      fs.writeFileSync(targetPath, req.file.buffer);
      req.savedResume = {
        originalName: path.basename(req.file.originalname).slice(0, 250),
        storedName,
        mimeType: req.file.mimetype,
        size: req.file.size,
        fullPath: targetPath,
      };
      return next();
    } catch (writeErr) {
      return res.status(500).json({ error: 'Failed to store uploaded resume.' });
    }
  });
}

function removeSavedResume(filePath) {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // Ignore cleanup failure
  }
}

module.exports = {
  getUploadDir,
  handleResumeUpload,
  removeSavedResume,
  hasValidMagicBytes,
};
