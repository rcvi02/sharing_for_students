import fs from 'fs/promises';
import pdfParse from 'pdf-parse';
import logger from '../config/logger.js';

/**
 * Extracts searchable plain text from uploaded PDFs, text, markdown, CSV, and code files.
 */
export async function extractTextFromFile(filePath, fileType) {
  if (!filePath) return '';

  try {
    if (fileType === 'pdf') {
      const buffer = await fs.readFile(filePath);
      const parsed = await pdfParse(buffer);
      return (parsed?.text || '').replace(/\s+/g, ' ').trim().slice(0, 80000);
    }

    if (fileType === 'text' || fileType === 'code' || fileType === 'spreadsheet') {
      const raw = await fs.readFile(filePath, 'utf8');
      return raw.replace(/\s+/g, ' ').trim().slice(0, 80000);
    }

    return '';
  } catch (error) {
    logger.warn('File text extraction skipped', { filePath, fileType, reason: error.message });
    return '';
  }
}
