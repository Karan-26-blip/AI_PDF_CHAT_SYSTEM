import fs from 'node:fs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import config from '../config.js';

export const fail = (status, message) => Object.assign(new Error(message), { status, expose: true });

export function auth(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    req.userId = jwt.verify(token, config.jwtSecret).id;
    next();
  } catch { next(fail(401, 'Please log in again')); }
}

fs.mkdirSync('uploads', { recursive: true });
export const upload = multer({
  storage: multer.diskStorage({
    destination: 'uploads',
    filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}.pdf`)
  }),
  limits: { fileSize: config.maxFileMb * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) =>
    file.mimetype === 'application/pdf' ? cb(null, true) : cb(fail(400, 'Only PDF files are allowed'))
});

export function errorHandler(err, req, res, next) {
  console.error(err.message);
  if (err instanceof multer.MulterError) return res.status(400).json({ message: err.message });
  if (err.name === 'CastError') return res.status(404).json({ message: 'Not found' });
  res.status(err.expose ? err.status : 500).json({ message: err.expose ? err.message : 'Something went wrong' });
}
