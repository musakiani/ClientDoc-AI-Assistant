import { Bot, User } from 'lucide-react';

async function getSharedChat(shareId: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const res = await fetch(`${baseUrl}/api/share/${shareId}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const { chat } = await res.json();
    return chat;
  } catch {
    return null;
  }
}

export default async function SharedChatPage({ params }: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await params;
  const chat = await getSharedChat(shareId);

  if (!chat) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Bot className="h-8 w-8 text-gray-400" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">Chat not found</h1>
          <p className="text-gray-500 mt-1 text-sm">This shared chat does not exist or is no longer available.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-blue-600 rounded-xl"><Bot className="h-5 w-5 text-white" /></div>
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Shared Chat</p>
              <h1 className="font-bold text-gray-900">{chat.title || 'Untitled Chat'}</h1>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span>Client: <strong className="text-gray-700">{chat.clientId?.name || 'Unknown'}</strong></span>
            <span>Date: {new Date(chat.createdAt).toLocaleDateString()}</span>
            <span>{chat.messages?.length || 0} messages</span>
          </div>
        </div>

        {/* Messages */}
        <div className="space-y-4">
          {(chat.messages || []).map((msg: any, i: number) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0 mt-1">
                  <Bot className="h-4 w-4 text-white" />
                </div>
              )}
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-white border border-gray-200 shadow-sm rounded-tl-sm'}`}>
                <p className={`text-sm whitespace-pre-wrap ${msg.role === 'assistant' ? 'text-gray-800' : ''}`}>{msg.content}</p>
                {msg.sources?.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-gray-100">
                    <p className="text-xs text-gray-400 mb-1">Sources</p>
                    {msg.sources.map((s: any, si: number) => (
                      <div key={si} className="text-xs text-gray-500">📄 {s.documentTitle}</div>
                    ))}
                  </div>
                )}
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-gray-200 flex items-center justify-center shrink-0 mt-1">
                  <User className="h-4 w-4 text-gray-600" />
                </div>
              )}
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-gray-400 mt-8">Shared via ClientDoc AI Assistant · Read-only view</p>
      </div>
    </div>
  );
}
