import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import ChatSession from '@/models/ChatSession';

export async function GET(req: NextRequest, { params }: { params: Promise<{ shareId: string }> }) {
  try {
    const { shareId } = await params;
    await connectDB();
    const chat = await ChatSession.findOne({ shareId, isShared: true })
      .populate('clientId', 'name')
      .select('-userId')
      .lean() as any;
    if (!chat) return NextResponse.json({ error: 'Shared chat not found' }, { status: 404 });
    return NextResponse.json({ chat });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
