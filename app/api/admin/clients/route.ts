import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Client from '@/models/Client';
import { getUserFromRequest } from '@/lib/auth';
import { slugify } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    await connectDB();
    const clients = await Client.find({}).populate('createdBy', 'name email').sort({ createdAt: -1 }).lean();
    return NextResponse.json({ clients });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    await connectDB();
    const body = await req.json();
    const { name, description, contactPerson, companyEmail, notes } = body;
    if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    const slug = slugify(name);
    const existing = await Client.findOne({ slug });
    if (existing) return NextResponse.json({ error: 'Client with this name already exists' }, { status: 409 });
    const client = await Client.create({ name, slug, description, contactPerson, companyEmail, notes, createdBy: payload.userId });
    return NextResponse.json({ client }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
