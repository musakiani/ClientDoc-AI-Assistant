import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Client from '@/models/Client';
import DocumentModel from '@/models/Document';
import User from '@/models/User';
import ChatSession from '@/models/ChatSession';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    await connectDB();
    const [totalClients, totalDocuments, totalUsers, totalChats, recentDocuments] = await Promise.all([
      Client.countDocuments(),
      DocumentModel.countDocuments(),
      User.countDocuments(),
      ChatSession.countDocuments(),
      DocumentModel.find({}).sort({ createdAt: -1 }).limit(5).populate('clientId', 'name').populate('uploadedBy', 'name').lean(),
    ]);
    return NextResponse.json({ totalClients, totalDocuments, totalUsers, totalChats, recentDocuments });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
