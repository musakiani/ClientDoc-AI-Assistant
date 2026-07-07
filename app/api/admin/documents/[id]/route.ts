import { NextRequest, NextResponse } from 'next/server';
import { unlink } from 'fs/promises';
import connectDB from '@/lib/db';
import DocumentModel from '@/models/Document';
import { getUserFromRequest } from '@/lib/auth';
import { deleteDocumentVectors } from '@/lib/qdrant';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    await connectDB();
    const doc = await DocumentModel.findById(id).populate('clientId', 'name').populate('uploadedBy', 'name').lean();
    if (!doc) return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    return NextResponse.json({ document: doc });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    await connectDB();
    const doc = await DocumentModel.findById(id);
    if (!doc) return NextResponse.json({ error: 'Document not found' }, { status: 404 });

    // Delete from Qdrant
    try { await deleteDocumentVectors(id); } catch {}
    // Delete file
    try { await unlink(doc.storagePath); } catch {}
    // Delete record
    await DocumentModel.findByIdAndDelete(id);
    return NextResponse.json({ message: 'Document deleted' });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
