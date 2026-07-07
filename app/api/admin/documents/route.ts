import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import DocumentModel from '@/models/Document';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    await connectDB();
    const { searchParams } = new URL(req.url);
    const clientId = searchParams.get('clientId');
    const query = clientId ? { clientId } : {};
    const documents = await DocumentModel.find(query)
      .populate('clientId', 'name')
      .populate('uploadedBy', 'name')
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ documents });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
