import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Client from '@/models/Client';
import DocumentModel from '@/models/Document';
import { getUserFromRequest } from '@/lib/auth';
import { slugify } from '@/lib/utils';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    await connectDB();
    const client = await Client.findById(id).populate('createdBy', 'name email').lean();
    if (!client) return NextResponse.json({ error: 'Client not found' }, { status: 404 });
    const documents = await DocumentModel.find({ clientId: id }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ client, documents });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    await connectDB();
    const body = await req.json();
    const { name, description, contactPerson, companyEmail, notes } = body;
    const updateData: Record<string, string> = { description, contactPerson, companyEmail, notes };
    if (name) { updateData.name = name; updateData.slug = slugify(name); }
    const client = await Client.findByIdAndUpdate(id, updateData, { new: true });
    if (!client) return NextResponse.json({ error: 'Client not found' }, { status: 404 });
    return NextResponse.json({ client });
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
    await Client.findByIdAndDelete(id);
    return NextResponse.json({ message: 'Client deleted' });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
