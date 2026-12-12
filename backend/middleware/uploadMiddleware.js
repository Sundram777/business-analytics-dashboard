import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const uploadDirectory = path.resolve(currentDirectory, '../uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (_request, _file, callback) => callback(null, uploadDirectory),
  filename: (_request, file, callback) => callback(null, `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`),
});

const acceptedMimeTypes = new Set([
  'text/csv',
  'application/csv',
  'application/vnd.ms-excel',
]);

export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    const isCsv = acceptedMimeTypes.has(file.mimetype)
      && path.extname(file.originalname).toLowerCase() === '.csv';
    if (isCsv) return callback(null, true);

    const error = new Error('Only CSV files are supported.');
    error.status = 400;
    return callback(error);
  },
});
