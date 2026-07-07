import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import DocumentModel from '@/models/Document';
import Client from '@/models/Client';
import { getUserFromRequest } from '@/lib/auth';
import { deleteDocumentVectors } from '@/lib/qdrant';
import { parseDocument } from '@/lib/document-processing/parseDocument';
import { chunkDocument } from '@/lib/document-processing/chunkDocument';
import { embedChunks } from '@/lib/document-processing/embedDocument';
import { indexDocumentChunks } from '@/lib/document-processing/indexDocument';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await connectDB();

    const doc = await DocumentModel.findById(id);
    if (!doc) return NextResponse.json({ error: 'Document not found' }, { status: 404 });

    const client = await Client.findById(doc.clientId);
    if (!client) return NextResponse.json({ error: 'Client not found' }, { status: 404 });

    await DocumentModel.findByIdAndUpdate(id, { status: 'parsing', errorMessage: null, chunkCount: null });

    // Step 1: Delete old vectors
    console.log('[reindex] Step 1: deleting old vectors for doc', id);
    try { await deleteDocumentVectors(id); } catch (e) { console.warn('[reindex] deleteVectors warning:', e); }

    // Step 2: Parse
    console.log('[reindex] Step 2: parsing file', doc.storagePath);
    let text: string;
    try {
      text = await parseDocument(doc.storagePath, doc.fileType);
      console.log('[reindex] Parsed OK, chars:', text.length);
    } catch (e) {
      const msg = `Parse failed: ${e}`;
      console.error('[reindex]', msg);
      await DocumentModel.findByIdAndUpdate(id, { status: 'failed', errorMessage: msg });
      return NextResponse.json({ error: msg }, { status: 500 });
    }

    // Step 3: Chunk
    await DocumentModel.findByIdAndUpdate(id, { status: 'chunking', extractedText: text });
    console.log('[reindex] Step 3: chunking');
    let chunks: string[];
    try {
      chunks = await chunkDocument(text);
      console.log('[reindex] Chunks:', chunks.length);
    } catch (e) {
      const msg = `Chunk failed: ${e}`;
      console.error('[reindex]', msg);
      await DocumentModel.findByIdAndUpdate(id, { status: 'failed', errorMessage: msg });
      return NextResponse.json({ error: msg }, { status: 500 });
    }

    // Step 4: Embed
    await DocumentModel.findByIdAndUpdate(id, { status: 'embedding' });
    console.log('[reindex] Step 4: embedding', chunks.length, 'chunks');
    let embeddings: number[][];
    try {
      embeddings = await embedChunks(chunks);
      console.log('[reindex] Embeddings OK, dims:', embeddings[0]?.length);
    } catch (e) {
      const msg = `Embedding failed: ${e}`;
      console.error('[reindex]', msg);
      await DocumentModel.findByIdAndUpdate(id, { status: 'failed', errorMessage: msg });
      return NextResponse.json({ error: msg }, { status: 500 });
    }

    // Step 5: Index in Qdrant
    console.log('[reindex] Step 5: indexing in Qdrant');
    try {
      await indexDocumentChunks({
        documentId: id,
        documentTitle: doc.title,
        clientId: doc.clientId.toString(),
        clientName: client.name,
        sourceFilename: doc.originalFilename,
        chunks,
        embeddings,
      });
      console.log('[reindex] Qdrant index OK');
    } catch (e) {
      const msg = `Qdrant index failed: ${e}`;
      console.error('[reindex]', msg);
      await DocumentModel.findByIdAndUpdate(id, { status: 'failed', errorMessage: msg });
      return NextResponse.json({ error: msg }, { status: 500 });
    }

    const updated = await DocumentModel.findByIdAndUpdate(
      id,
      { status: 'indexed', chunkCount: chunks.length },
      { new: true }
    );

    console.log('[reindex] Done! chunks:', chunks.length);
    return NextResponse.json({ document: updated });

  } catch (err) {
    console.error('[reindex] Unexpected error:', err);
    await DocumentModel.findByIdAndUpdate(id, {
      status: 'failed',
      errorMessage: `Unexpected: ${err}`,
    }).catch(() => {});
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
