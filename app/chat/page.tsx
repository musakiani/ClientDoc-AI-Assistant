'use client';
import { useEffect, useState, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { toast } from 'sonner';
import { Send, Plus, Trash2, Edit2, Copy, Check, Bot, User, ChevronDown, MessageSquare, Download, Share2 } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';

function ChatPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [authUser, setAuthUser] = useState<any>(null);
  const [clients, setClients] = useState<any[]>([]);
  const [chats, setChats] = useState<any[]>([]);
  const [selectedClient, setSelectedClient] = useState('');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);
  const [editingChat, setEditingChat] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [sidebarSearch, setSidebarSearch] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  useEffect(() => {
    const init = async () => {
      const res = await fetch('/api/auth/me');
      if (!res.ok) { router.push('/login'); return; }
      const { user } = await res.json();
      setAuthUser(user);
      const [cRes, chRes] = await Promise.all([fetch('/api/clients'), fetch('/api/chats')]);
      if (cRes.ok) { const d = await cRes.json(); setClients(d.clients || []); }
      if (chRes.ok) { const d = await chRes.json(); setChats(d.chats || []); }

      const qClient = searchParams.get('clientId');
      const qChat = searchParams.get('chatId');
      if (qClient) setSelectedClient(qClient);
      if (qChat) loadChat(qChat);
      setPageLoading(false);
    };
    init();
  }, [router]);

  const loadChat = async (chatId: string) => {
    const res = await fetch(`/api/chats/${chatId}`);
    if (!res.ok) return;
    const { chat } = await res.json();
    setActiveChatId(chatId);
    setMessages(chat.messages || []);
    setSelectedClient(chat.clientId?._id || chat.clientId);
  };

  const handleSend = async () => {
    if (!input.trim() || !selectedClient || loading) return;
    const userMsg = { role: 'user', content: input, createdAt: new Date() };
    setMessages(prev => [...prev, userMsg]);
    const q = input;
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chatId: activeChatId, clientId: selectedClient, message: q }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error); return; }
      setMessages(prev => [...prev, { role: 'assistant', content: data.answer, sources: data.sources || [], createdAt: new Date() }]);
      setActiveChatId(data.chatId);
      // Refresh chat list
      const chRes = await fetch('/api/chats');
      if (chRes.ok) { const d = await chRes.json(); setChats(d.chats || []); }
    } catch { toast.error('Failed to send message'); }
    finally { setLoading(false); }
  };

  const handleNewChat = () => { setActiveChatId(null); setMessages([]); setInput(''); };

  const handleDeleteChat = async (chatId: string) => {
    await fetch(`/api/chats/${chatId}`, { method: 'DELETE' });
    setChats(prev => prev.filter(c => c._id !== chatId));
    if (activeChatId === chatId) handleNewChat();
    toast.success('Chat deleted');
  };

  const handleRenameChat = async (chatId: string) => {
    if (!editTitle.trim()) return;
    await fetch(`/api/chats/${chatId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: editTitle }) });
    setChats(prev => prev.map(c => c._id === chatId ? { ...c, title: editTitle } : c));
    setEditingChat(null);
  };

  const handleShare = async () => {
    if (!activeChatId) return;
    const res = await fetch(`/api/chats/${activeChatId}/share`, { method: 'POST' });
    const data = await res.json();
    if (res.ok) {
      navigator.clipboard.writeText(window.location.origin + data.shareUrl);
      toast.success('Share link copied!');
    }
  };

  const handleDownload = () => {
    if (!activeChatId) return;
    window.open(`/api/chats/${activeChatId}/download?format=txt`, '_blank');
  };

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const filteredChats = chats.filter(c => c.title?.toLowerCase().includes(sidebarSearch.toLowerCase()));

  if (pageLoading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>;

  return (
    <DashboardLayout role={authUser?.role} userName={authUser?.name}>
      <div className="flex h-full overflow-hidden">
        {/* Chat Sidebar */}
        <div className="w-64 bg-white border-r border-gray-200 flex flex-col shrink-0">
          <div className="p-4 border-b border-gray-200">
            <button onClick={handleNewChat} className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
              <Plus className="h-4 w-4" /> New Chat
            </button>
          </div>
          <div className="p-3 border-b border-gray-100">
            <input value={sidebarSearch} onChange={e => setSidebarSearch(e.target.value)} placeholder="Search chats…" className="w-full text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {filteredChats.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm"><MessageSquare className="h-6 w-6 mx-auto mb-2 opacity-50" /><p>No chats yet</p></div>
            ) : filteredChats.map(chat => (
              <div key={chat._id} className={`group flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer mb-1 ${activeChatId === chat._id ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50'}`}
                onClick={() => loadChat(chat._id)}>
                <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                {editingChat === chat._id ? (
                  <input autoFocus value={editTitle} onChange={e => setEditTitle(e.target.value)}
                    onBlur={() => handleRenameChat(chat._id)} onKeyDown={e => e.key === 'Enter' && handleRenameChat(chat._id)}
                    className="flex-1 text-xs border border-blue-300 rounded px-1 py-0.5 outline-none" onClick={e => e.stopPropagation()} />
                ) : (
                  <span className="flex-1 text-xs truncate">{chat.title || 'Untitled'}</span>
                )}
                <div className="hidden group-hover:flex items-center gap-1">
                  <button onClick={e => { e.stopPropagation(); setEditingChat(chat._id); setEditTitle(chat.title); }} className="p-0.5 hover:text-blue-600"><Edit2 className="h-3 w-3" /></button>
                  <button onClick={e => { e.stopPropagation(); handleDeleteChat(chat._id); }} className="p-0.5 hover:text-red-500"><Trash2 className="h-3 w-3" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div>
                <p className="text-sm font-semibold text-gray-900">{activeChatId ? (chats.find(c => c._id === activeChatId)?.title || 'Chat') : 'New Chat'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Client Selector */}
              <div className="relative">
                <select value={selectedClient} onChange={e => setSelectedClient(e.target.value)}
                  className="appearance-none bg-white border border-gray-300 rounded-lg pl-3 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select a client…</option>
                  {clients.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
              {activeChatId && (
                <>
                  <button onClick={handleShare} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100" title="Share"><Share2 className="h-4 w-4" /></button>
                  <button onClick={handleDownload} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100" title="Download"><Download className="h-4 w-4" /></button>
                </>
              )}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center max-w-md">
                  <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Bot className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-lg mb-2">ClientDoc AI Assistant</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">Select a client and ask any question about their requirements. I'll answer based on the uploaded documents.</p>
                  <div className="mt-6 grid grid-cols-2 gap-2 text-left">
                    {['Summarize requirements', 'Generate dev plan', 'Create task list', 'Identify risks'].map(s => (
                      <button key={s} onClick={() => setInput(s)} className="text-xs bg-gray-50 border border-gray-200 rounded-lg p-2.5 hover:bg-blue-50 hover:border-blue-200 text-gray-600 text-left transition-colors">{s}</button>
                    ))}
                  </div>
                </div>
              </div>
            ) : messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0 mt-1">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                )}
                <div className={`max-w-[75%] ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-3' : 'bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm'}`}>
                  {msg.role === 'assistant' ? (
                    <>
                      <div className="prose prose-sm max-w-none text-gray-800">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                      </div>
                      {msg.sources?.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <p className="text-xs font-medium text-gray-400 mb-2">Sources</p>
                          <div className="space-y-1">
                            {msg.sources.map((s: any, si: number) => (
                              <div key={si} className="text-xs text-gray-500 bg-gray-50 rounded px-2 py-1">
                                📄 {s.documentTitle} — chunk {s.chunkIndex + 1}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      <button onClick={() => copyText(msg.content, `${i}`)} className="mt-2 flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600">
                        {copied === `${i}` ? <><Check className="h-3 w-3 text-green-500" /> Copied</> : <><Copy className="h-3 w-3" /> Copy</>}
                      </button>
                    </>
                  ) : (
                    <p className="text-sm">{msg.content}</p>
                  )}
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-lg bg-gray-200 flex items-center justify-center shrink-0 mt-1">
                    <User className="h-4 w-4 text-gray-600" />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0"><Bot className="h-4 w-4 text-white" /></div>
                <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                  <div className="flex gap-1.5 items-center h-5">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="bg-white border-t border-gray-200 p-4">
            {!selectedClient && (
              <p className="text-xs text-center text-amber-600 mb-2 bg-amber-50 rounded-lg py-1.5">Please select a client before asking a question</p>
            )}
            <div className="flex gap-3 items-end">
              <textarea value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder={selectedClient ? 'Ask about the client requirements…' : 'Select a client first…'}
                disabled={!selectedClient || loading}
                rows={1}
                className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-400 max-h-32 overflow-y-auto"
              />
              <button onClick={handleSend} disabled={!input.trim() || !selectedClient || loading}
                className="flex items-center justify-center w-11 h-11 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 shrink-0">
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>}>
      <ChatPageInner />
    </Suspense>
  );
}
