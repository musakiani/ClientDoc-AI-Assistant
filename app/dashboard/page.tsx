'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { MessageSquare, History, Building2, Plus, ArrowRight, Bot } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [clients, setClients] = useState<any[]>([]);
  const [recentChats, setRecentChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const res = await fetch('/api/auth/me');
      if (!res.ok) { router.push('/login'); return; }
      const { user } = await res.json();
      if (user.role === 'admin') { router.push('/admin'); return; }
      setUser(user);
      const [cRes, chRes] = await Promise.all([fetch('/api/clients'), fetch('/api/chats')]);
      if (cRes.ok) { const d = await cRes.json(); setClients(d.clients || []); }
      if (chRes.ok) { const d = await chRes.json(); setRecentChats((d.chats || []).slice(0, 5)); }
      setLoading(false);
    };
    init();
  }, [router]);

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>;

  return (
    <DashboardLayout role="user" userName={user?.name}>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-gray-500 mt-1">What would you like to do today?</p>
        </div>

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            { href: '/chat', icon: MessageSquare, label: 'Ask AI', desc: 'Chat about requirements', color: 'blue' },
            { href: '/chat', icon: Plus, label: 'New Chat', desc: 'Start fresh conversation', color: 'green' },
            { href: '/history', icon: History, label: 'History', desc: 'View past chats', color: 'purple' },
            { href: '/chat', icon: Bot, label: 'Dev Plan', desc: 'Generate a dev plan', color: 'orange' },
          ].map(({ href, icon: Icon, label, desc, color }) => (
            <Link key={label} href={href}
              className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-blue-200 transition-all group">
              <div className={`w-10 h-10 rounded-lg bg-${color}-50 flex items-center justify-center mb-3`}>
                <Icon className={`h-5 w-5 text-${color}-600`} />
              </div>
              <p className="font-semibold text-gray-900 text-sm">{label}</p>
              <p className="text-gray-500 text-xs mt-0.5">{desc}</p>
            </Link>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Chats */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Recent Chats</h2>
              <Link href="/history" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {recentChats.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No chats yet. Start a conversation!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentChats.map((chat: any) => (
                  <Link key={chat._id} href={`/chat?chatId=${chat._id}`}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                      <MessageSquare className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate">{chat.title}</p>
                      <p className="text-xs text-gray-400">{chat.clientId?.name} · {new Date(chat.updatedAt).toLocaleDateString()}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Available Clients */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Available Clients</h2>
              <span className="text-xs text-gray-400">{clients.length} total</span>
            </div>
            {clients.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Building2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No clients yet. Ask an admin to add some.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {clients.slice(0, 6).map((client: any) => (
                  <Link key={client._id} href={`/chat?clientId=${client._id}`}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                      <Building2 className="h-4 w-4 text-slate-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{client.name}</p>
                      {client.description && <p className="text-xs text-gray-400 truncate">{client.description}</p>}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
