import fs from 'fs';
import path from 'path';

export async function parseDocument(filePath: string, fileType: string): Promise<string> {
  const absolutePath = path.isAbsolute(filePath) ? filePath : path.join(process.cwd(), filePath);

  if (!fs.existsSync(absolutePath)) {
    throw new Error(`File not found: ${absolutePath}`);
  }

  switch (fileType.toLowerCase()) {
    case 'pdf':
      return await parsePDF(absolutePath);
    case 'docx':
      return await parseDOCX(absolutePath);
    case 'txt':
      return parseTXT(absolutePath);
    default:
      throw new Error(`Unsupported file type: ${fileType}`);
  }
}

async function parsePDF(filePath: string): Promise<string> {
  // pdf-parse@1.1.1 — default export is the function
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pdfParse = require('pdf-parse');
  const fn = typeof pdfParse === 'function' ? pdfParse : pdfParse.default;
  const buffer = fs.readFileSync(filePath);
  const data = await fn(buffer);
  return data.text || '';
}

async function parseDOCX(filePath: string): Promise<string> {
  const mammoth = await import('mammoth');
  const buffer = fs.readFileSync(filePath);
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

function parseTXT(filePath: string): string {
  return fs.readFileSync(filePath, 'utf-8');
}
