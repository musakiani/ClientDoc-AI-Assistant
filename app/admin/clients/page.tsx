'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, Building2, FileText, Eye } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';

export default function AdminClientsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: '', description: '', contactPerson: '', companyEmail: '', notes: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const init = async () => {
      const res = await fetch('/api/auth/me');
      if (!res.ok) { router.push('/login'); return; }
      const { user } = await res.json();
      if (user.role !== 'admin') { router.push('/dashboard'); return; }
      setUser(user);
      await loadClients();
      setLoading(false);
    };
    init();
  }, [router]);

  const loadClients = async () => {
    const res = await fetch('/api/admin/clients');
    if (res.ok) { const d = await res.json(); setClients(d.clients || []); }
  };

  const openCreate = () => { setEditing(null); setForm({ name: '', description: '', contactPerson: '', companyEmail: '', notes: '' }); setShowModal(true); };
  const openEdit = (c: any) => { setEditing(c); setForm({ name: c.name, description: c.description || '', contactPerson: c.contactPerson || '', companyEmail: c.companyEmail || '', notes: c.notes || '' }); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    setSaving(true);
    try {
      const url = editing ? `/api/admin/clients/${editing._id}` : '/api/admin/clients';
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error); return; }
      toast.success(editing ? 'Client updated' : 'Client created');
      setShowModal(false);
      await loadClients();
    } catch { toast.error('Something went wrong'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete client "${name}"? This cannot be undone.`)) return;
    await fetch(`/api/admin/clients/${id}`, { method: 'DELETE' });
    setClients(prev => prev.filter(c => c._id !== id));
    toast.success('Client deleted');
  };

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>;

  return (
    <DashboardLayout role="admin" userName={user?.name}>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
            <p className="text-gray-500 mt-1">{clients.length} client{clients.length !== 1 ? 's' : ''} total</p>
          </div>
          <button onClick={openCreate} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
            <Plus className="h-4 w-4" /> Add Client
          </button>
        </div>

        {clients.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
            <Building2 className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No clients yet</p>
            <button onClick={openCreate} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">Add first client</button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {clients.map(client => (
              <div key={client._id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => openEdit(client)} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"><Edit2 className="h-4 w-4" /></button>
                    <button onClick={() => handleDelete(client._id, client.name)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <h3 className="font-semibold text-gray-900">{client.name}</h3>
                {client.description && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{client.description}</p>}
                <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-4 text-xs text-gray-400">
                  {client.contactPerson && <span>👤 {client.contactPerson}</span>}
                  {client.companyEmail && <span>✉️ {client.companyEmail}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-5">{editing ? 'Edit Client' : 'Add Client'}</h2>
            <div className="space-y-4">
              {[
                { label: 'Name *', key: 'name', placeholder: 'Acme Corp', type: 'text' },
                { label: 'Description', key: 'description', placeholder: 'Brief description…', type: 'text' },
                { label: 'Contact Person', key: 'contactPerson', placeholder: 'John Doe', type: 'text' },
                { label: 'Company Email', key: 'companyEmail', placeholder: 'contact@acme.com', type: 'email' },
                { label: 'Notes', key: 'notes', placeholder: 'Any internal notes…', type: 'text' },
              ].map(({ label, key, placeholder, type }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input type={type} value={(form as any)[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} placeholder={placeholder}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60">
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Client'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
