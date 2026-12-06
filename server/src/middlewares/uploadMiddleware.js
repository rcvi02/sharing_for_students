import fs from 'fs';
import path from 'path';
import multer from 'multer';
import env from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const uploadDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const MIME_TO_FILE_TYPE = {
  'application/pdf': 'pdf',
  'application/msword': 'docx',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.ms-powerpoint': 'pptx',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
  'application/vnd.ms-excel': 'spreadsheet',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'spreadsheet',
  'text/csv': 'spreadsheet',
  'text/plain': 'text',
  'text/markdown': 'text',
  'application/json': 'code',
  'text/javascript': 'code',
  'application/javascript': 'code',
  'text/x-python': 'code',
  'application/zip': 'archive',
  'application/x-zip-compressed': 'archive',
  'image/png': 'image',
  'image/jpeg': 'image',
  'image/webp': 'image',
  'image/gif': 'image',
  'image/svg+xml': 'image',
  'audio/mpeg': 'audio',
  'audio/wav': 'audio',
  'audio/webm': 'audio',
  'audio/ogg': 'audio',
  'video/mp4': 'video',
  'video/webm': 'video',
};

const EXT_TO_FILE_TYPE = {
  '.pdf': 'pdf',
  '.doc': 'docx',
  '.docx': 'docx',
  '.ppt': 'pptx',
  '.pptx': 'pptx',
  '.xls': 'spreadsheet',
  '.xlsx': 'spreadsheet',
  '.csv': 'spreadsheet',
  '.txt': 'text',
  '.md': 'text',
  '.rtf': 'text',
  '.js': 'code',
  '.jsx': 'code',
  '.ts': 'code',
  '.py': 'code',
  '.java': 'code',
  '.cpp': 'code',
  '.c': 'code',
  '.json': 'code',
  '.ipynb': 'code',
  '.html': 'code',
  '.css': 'code',
  '.png': 'image',
  '.jpg': 'image',
  '.jpeg': 'image',
  '.webp': 'image',
  '.gif': 'image',
  '.svg': 'image',
  '.zip': 'archive',
  '.rar': 'archive',
  '.7z': 'archive',
  '.mp3': 'audio',
  '.wav': 'audio',
  '.mp4': 'video',
  '.webm': 'video',
};

const BLOCKED_EXTENSIONS = new Set(['.exe', '.bat', '.cmd', '.msi', '.dll', '.vbs', '.ps1', '.sh']);

export function resolveFileType(mimeType, originalName = '') {
  if (MIME_TO_FILE_TYPE[mimeType]) {
    return MIME_TO_FILE_TYPE[mimeType];
  }
  const ext = path.extname(originalName).toLowerCase();
  if (BLOCKED_EXTENSIONS.has(ext)) return null;
  return EXT_TO_FILE_TYPE[ext] || 'other';
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}-${base}${ext}`);
  },
});

export const uploadNoteFile = multer({
  storage,
  limits: { fileSize: env.maxFileSizeBytes * 2 }, // up to 50MB for video/archives
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (BLOCKED_EXTENSIONS.has(ext)) {
      return cb(new ApiError(400, 'Executable or script files are blocked for security'));
    }
    return cb(null, true);
  },
});
