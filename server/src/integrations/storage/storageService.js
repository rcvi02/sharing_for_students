import fs from 'fs/promises';
import path from 'path';

export function buildPublicFileUrl(filename) {
  return `/uploads/${filename}`;
}

export function resolveLocalFilePath(fileUrl) {
  const cleanName = path.basename(fileUrl || '');
  return path.resolve(process.cwd(), 'uploads', cleanName);
}

export async function deleteStoredFile(fileUrl) {
  if (!fileUrl) return;
  try {
    await fs.unlink(resolveLocalFilePath(fileUrl));
  } catch {
    // Ignore missing file on disk
  }
}
