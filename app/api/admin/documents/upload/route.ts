import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import connectDB from '@/lib/db';
import DocumentModel from '@/models/Document';
import Client from '@/models/Client';
import { getUserFromRequest } from '@/lib/auth';
import { sanitizeFilename } from '@/lib/utils';
import { QDRANT_COLLECTION } from '@/lib/qdrant';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const ALLOWED_TYPES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt'];

export async function POST(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const clientId = formData.get('clientId') as string;
    const title = formData.get('title') as string;

    if (!file || !clientId || !title) {
      return NextResponse.json({ error: 'File, clientId, and title are required' }, { status: 400 });
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File too large. Maximum size is 50MB' }, { status: 400 });
    }

    // Validate file type
    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return NextResponse.json({ error: 'Invalid file type. Allowed: PDF, DOCX, TXT' }, { status: 400 });
    }

    await connectDB();
    const client = await Client.findById(clientId);
    if (!client) return NextResponse.json({ error: 'Client not found' }, { status: 404 });

    // Save file
    const safeFilename = `${Date.now()}-${sanitizeFilename(file.name)}`;
    const uploadDir = path.join(process.cwd(), 'uploads');
    await mkdir(uploadDir, { recursive: true });
    const filePath = path.join(uploadDir, safeFilename);
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filePath, buffer);

    const fileType = ext.replace('.', '') as 'pdf' | 'docx' | 'txt';

    // Create document record
    const doc = await DocumentModel.create({
      clientId,
      uploadedBy: payload.userId,
      title,
      originalFilename: file.name,
      fileType,
      fileSize: file.size,
      storagePath: filePath,
      status: 'uploaded',
      qdrantCollectionName: QDRANT_COLLECTION,
    });

    // Process document asynchronously
    processDocument(doc._id.toString(), filePath, fileType, clientId, client.name, title, file.name);

    return NextResponse.json({ document: doc }, { status: 201 });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function processDocument(
  docId: string, filePath: string, fileType: string,
  clientId: string, clientName: string, title: string, originalFilename: string
) {
  try {
    const { parseDocument } = await import('@/lib/document-processing/parseDocument');
    const { chunkDocument } = await import('@/lib/document-processing/chunkDocument');
    const { embedChunks } = await import('@/lib/document-processing/embedDocument');
    const { indexDocumentChunks } = await import('@/lib/document-processing/indexDocument');

    await DocumentModel.findByIdAndUpdate(docId, { status: 'parsing' });
    const text = await parseDocument(filePath, fileType);

    await DocumentModel.findByIdAndUpdate(docId, { status: 'chunking', extractedText: text });
    const chunks = await chunkDocument(text);

    await DocumentModel.findByIdAndUpdate(docId, { status: 'embedding' });
    const embeddings = await embedChunks(chunks);

    await indexDocumentChunks({ documentId: docId, documentTitle: title, clientId, clientName, sourceFilename: originalFilename, chunks, embeddings });

    await DocumentModel.findByIdAndUpdate(docId, { status: 'indexed', chunkCount: chunks.length });
  } catch (err) {
    console.error('Document processing error:', err);
    await DocumentModel.findByIdAndUpdate(docId, { status: 'failed', errorMessage: String(err) });
  }
}
