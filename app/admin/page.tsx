'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Building2, FileText, Users, MessageSquare, Plus, ArrowRight, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const res = await fetch('/api/auth/me');
      if (!res.ok) { router.push('/login'); return; }
      const { user } = await res.json();
      if (user.role !== 'admin') { router.push('/dashboard'); return; }
      setUser(user);
      const sRes = await fetch('/api/admin/stats');
      if (sRes.ok) { const d = await sRes.json(); setStats(d); }
      setLoading(false);
    };
    init();
  }, [router]);

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>;

  const statCards = [
    { label: 'Total Clients', value: stats?.totalClients ?? 0, icon: Building2, color: 'blue', href: '/admin/clients' },
    { label: 'Total Documents', value: stats?.totalDocuments ?? 0, icon: FileText, color: 'green', href: '/admin/documents' },
    { label: 'Total Users', value: stats?.totalUsers ?? 0, icon: Users, color: 'purple', href: '/admin/users' },
    { label: 'Total Chats', value: stats?.totalChats ?? 0, icon: MessageSquare, color: 'orange', href: '/chat' },
  ];

  const statusIcon = (status: string) => {
    if (status === 'indexed') return <CheckCircle className="h-3.5 w-3.5 text-green-500" />;
    if (status === 'failed') return <AlertCircle className="h-3.5 w-3.5 text-red-500" />;
    return <Clock className="h-3.5 w-3.5 text-yellow-500" />;
  };

  return (
    <DashboardLayout role="admin" userName={user?.name}>
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500 mt-1">Overview of your ClientDoc AI platform</p>
          </div>
          <Link href="/admin/documents" className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
            <Plus className="h-4 w-4" /> Upload Document
          </Link>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {statCards.map(({ label, value, icon: Icon, color, href }) => (
            <Link key={label} href={href} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow group">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-10 h-10 rounded-lg bg-${color}-50 flex items-center justify-center`}>
                  <Icon className={`h-5 w-5 text-${color}-600`} />
                </div>
                <ArrowRight className="h-4 w-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{value}</p>
              <p className="text-sm text-gray-500 mt-1">{label}</p>
            </Link>
          ))}
        </div>

        {/* Recent Documents */}
        <div className="bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Documents</h2>
            <Link href="/admin/documents" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {!stats?.recentDocuments?.length ? (
            <div className="text-center py-12 text-gray-400">
              <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No documents uploaded yet</p>
              <Link href="/admin/documents" className="mt-3 inline-block text-sm text-blue-600 hover:underline">Upload first document</Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {stats.recentDocuments.map((doc: any) => (
                <div key={doc._id} className="flex items-center gap-4 px-6 py-4">
                  <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
                    <FileText className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{doc.title}</p>
                    <p className="text-xs text-gray-400">{doc.clientId?.name} · {doc.uploadedBy?.name} · {new Date(doc.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {statusIcon(doc.status)}
                    <span className="text-xs text-gray-500 capitalize">{doc.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
