import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import ChatSession from '@/models/ChatSession';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const payload = getUserFromRequest(req);
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();

    const chat = await ChatSession.findOne({ _id: id, userId: payload.userId })
      .populate('clientId', 'name')
      .lean() as any;
    if (!chat) return NextResponse.json({ error: 'Chat not found' }, { status: 404 });

    const { searchParams } = new URL(req.url);
    const format = searchParams.get('format') || 'txt';

    const clientName = chat.clientId?.name || 'Unknown Client';
    const title = chat.title || 'Chat Export';
    const date = new Date(chat.createdAt).toLocaleDateString();

    let content = `ClientDoc AI Assistant - Chat Export\n`;
    content += `${'='.repeat(50)}\n`;
    content += `Title: ${title}\n`;
    content += `Client: ${clientName}\n`;
    content += `Date: ${date}\n`;
    content += `${'='.repeat(50)}\n\n`;

    for (const msg of chat.messages) {
      const role = msg.role === 'user' ? 'You' : 'AI Assistant';
      const time = new Date(msg.createdAt).toLocaleTimeString();
      content += `[${role}] ${time}\n`;
      content += `${msg.content}\n\n`;
      if (msg.sources?.length) {
        content += `Sources:\n`;
        msg.sources.forEach((s: any) => {
          content += `  - ${s.documentTitle} (chunk ${s.chunkIndex})\n`;
        });
        content += '\n';
      }
      content += `${'-'.repeat(40)}\n\n`;
    }

    const filename = `chat-${id}.${format}`;
    return new NextResponse(content, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
