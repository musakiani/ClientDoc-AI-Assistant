'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { MessageSquare, Trash2, Edit2, Download, Share2, Eye } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';

export default function HistoryPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  useEffect(() => {
    const init = async () => {
      const res = await fetch('/api/auth/me');
      if (!res.ok) { router.push('/login'); return; }
      const { user } = await res.json();
      setUser(user);
      const chRes = await fetch('/api/chats');
      if (chRes.ok) { const d = await chRes.json(); setChats(d.chats || []); }
      setLoading(false);
    };
    init();
  }, [router]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this chat?')) return;
    await fetch(`/api/chats/${id}`, { method: 'DELETE' });
    setChats(prev => prev.filter(c => c._id !== id));
    toast.success('Chat deleted');
  };

  const handleRename = async (id: string) => {
    if (!editTitle.trim()) return;
    const res = await fetch(`/api/chats/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: editTitle }) });
    if (res.ok) {
      setChats(prev => prev.map(c => c._id === id ? { ...c, title: editTitle } : c));
      toast.success('Chat renamed');
    }
    setEditingId(null);
  };

  const handleShare = async (id: string) => {
    const res = await fetch(`/api/chats/${id}/share`, { method: 'POST' });
    const data = await res.json();
    if (res.ok) { navigator.clipboard.writeText(window.location.origin + data.shareUrl); toast.success('Share link copied!'); }
  };

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>;

  return (
    <DashboardLayout role={user?.role} userName={user?.name}>
      <div className="p-8 max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Chat History</h1>
          <p className="text-gray-500 mt-1">Your private conversation history</p>
        </div>

        {chats.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
            <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No chats yet</p>
            <p className="text-gray-400 text-sm mt-1">Start a conversation in the Chat page</p>
            <Link href="/chat" className="mt-4 inline-block bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">Start chatting</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {chats.map(chat => (
              <div key={chat._id} className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4 hover:shadow-sm transition-shadow">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                  <MessageSquare className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  {editingId === chat._id ? (
                    <input autoFocus value={editTitle} onChange={e => setEditTitle(e.target.value)}
                      onBlur={() => handleRename(chat._id)} onKeyDown={e => e.key === 'Enter' && handleRename(chat._id)}
                      className="w-full text-sm font-medium border border-blue-300 rounded px-2 py-1 outline-none" />
                  ) : (
                    <p className="font-medium text-gray-900 truncate">{chat.title || 'Untitled'}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-0.5">
                    {chat.clientId?.name || 'Unknown client'} · {new Date(chat.updatedAt).toLocaleDateString()} · {chat.messages?.length || 0} messages
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link href={`/chat?chatId=${chat._id}`} className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors" title="Open"><Eye className="h-4 w-4" /></Link>
                  <button onClick={() => { setEditingId(chat._id); setEditTitle(chat.title); }} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors" title="Rename"><Edit2 className="h-4 w-4" /></button>
                  <button onClick={() => handleShare(chat._id)} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors" title="Share"><Share2 className="h-4 w-4" /></button>
                  <a href={`/api/chats/${chat._id}/download?format=txt`} target="_blank" className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors" title="Download"><Download className="h-4 w-4" /></a>
                  <button onClick={() => handleDelete(chat._id)} className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors" title="Delete"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
