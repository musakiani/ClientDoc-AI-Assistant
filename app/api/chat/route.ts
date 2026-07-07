import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import ChatSession from '@/models/ChatSession';
import Client from '@/models/Client';
import { getUserFromRequest } from '@/lib/auth';
import { runRAGGraph } from '@/lib/langgraph/graph';

export async function POST(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { chatId, clientId, message } = await req.json();
    if (!clientId || !message) return NextResponse.json({ error: 'clientId and message required' }, { status: 400 });

    const client = await Client.findById(clientId);
    if (!client) return NextResponse.json({ error: 'Client not found' }, { status: 404 });

    // Run RAG pipeline
    const result = await runRAGGraph({
      userId: payload.userId,
      clientId,
      clientName: client.name,
      query: message,
    });

    const answer = result.error
      ? `Error: ${result.error}`
      : result.answer || 'I could not find this information in the uploaded client document.';

    const sources = result.sources || [];

    // Save to chat session
    let session;
    if (chatId) {
      session = await ChatSession.findOne({ _id: chatId, userId: payload.userId });
    }

    if (!session) {
      session = new ChatSession({
        userId: payload.userId,
        clientId,
        title: message.slice(0, 60),
        messages: [],
      });
    }

    session.messages.push({ role: 'user', content: message, createdAt: new Date() });
    session.messages.push({ role: 'assistant', content: answer, sources, createdAt: new Date() });
    await session.save();

    return NextResponse.json({
      chatId: session._id,
      answer,
      sources,
      intent: result.intent,
    });
  } catch (err) {
    console.error('Chat error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
