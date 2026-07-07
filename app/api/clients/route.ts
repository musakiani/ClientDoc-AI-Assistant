import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Client from '@/models/Client';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();
    const clients = await Client.find({}).sort({ name: 1 }).lean();
    return NextResponse.json({ clients });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
