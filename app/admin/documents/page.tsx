'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useDropzone } from 'react-dropzone';
import { toast } from 'sonner';
import { Upload, FileText, Trash2, RefreshCw, CheckCircle, Clock, AlertCircle, X } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { formatBytes } from '@/lib/utils';

const STATUS_CONFIG: Record<string, { icon: any; color: string; label: string }> = {
  indexed: { icon: CheckCircle, color: 'text-green-600', label: 'Indexed' },
  failed: { icon: AlertCircle, color: 'text-red-600', label: 'Failed' },
  uploaded: { icon: Clock, color: 'text-yellow-600', label: 'Uploaded' },
  parsing: { icon: Clock, color: 'text-blue-600', label: 'Parsing…' },
  chunking: { icon: Clock, color: 'text-blue-600', label: 'Chunking…' },
  embedding: { icon: Clock, color: 'text-blue-600', label: 'Embedding…' },
};

export default function AdminDocumentsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [documents, setDocuments] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadClient, setUploadClient] = useState('');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [filterClient, setFilterClient] = useState('');

  const onDrop = useCallback((files: File[]) => {
    if (files[0]) { setUploadFile(files[0]); if (!uploadTitle) setUploadTitle(files[0].name.replace(/\.[^/.]+$/, '')); }
  }, [uploadTitle]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'application/pdf': ['.pdf'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'], 'text/plain': ['.txt'] }, maxFiles: 1 });

  useEffect(() => {
    const init = async () => {
      const res = await fetch('/api/auth/me');
      if (!res.ok) { router.push('/login'); return; }
      const { user } = await res.json();
      if (user.role !== 'admin') { router.push('/dashboard'); return; }
      setUser(user);
      await Promise.all([loadDocuments(), loadClients()]);
      setLoading(false);
    };
    init();
  }, [router]);

  const loadDocuments = async (clientId?: string) => {
    const url = clientId ? `/api/admin/documents?clientId=${clientId}` : '/api/admin/documents';
    const res = await fetch(url);
    if (res.ok) { const d = await res.json(); setDocuments(d.documents || []); }
  };

  const loadClients = async () => {
    const res = await fetch('/api/admin/clients');
    if (res.ok) { const d = await res.json(); setClients(d.clients || []); }
  };

  const handleUpload = async () => {
    if (!uploadFile || !uploadClient || !uploadTitle) { toast.error('Please fill all fields and select a file'); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', uploadFile);
      fd.append('clientId', uploadClient);
      fd.append('title', uploadTitle);
      const res = await fetch('/api/admin/documents/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error); return; }
      toast.success('Document uploaded and processing started');
      setShowUpload(false);
      setUploadFile(null); setUploadTitle(''); setUploadClient('');
      await loadDocuments(filterClient || undefined);
    } catch { toast.error('Upload failed'); }
    finally { setUploading(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this document?')) return;
    await fetch(`/api/admin/documents/${id}`, { method: 'DELETE' });
    setDocuments(prev => prev.filter(d => d._id !== id));
    toast.success('Document deleted');
  };

  const handleReindex = async (id: string) => {
    toast.info('Reindexing started…');
    const res = await fetch(`/api/admin/documents/${id}/reindex`, { method: 'POST' });
    if (res.ok) { toast.success('Reindexed successfully'); await loadDocuments(filterClient || undefined); }
    else toast.error('Reindex failed');
  };

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>;

  return (
    <DashboardLayout role="admin" userName={user?.name}>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
            <p className="text-gray-500 mt-1">{documents.length} document{documents.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={() => setShowUpload(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
            <Upload className="h-4 w-4" /> Upload Document
          </button>
        </div>

        {/* Filter */}
        <div className="mb-6">
          <select value={filterClient} onChange={async e => { setFilterClient(e.target.value); await loadDocuments(e.target.value || undefined); }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="">All Clients</option>
            {clients.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>

        {documents.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No documents yet</p>
            <button onClick={() => setShowUpload(true)} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">Upload first document</button>
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Title', 'Client', 'Type', 'Size', 'Chunks', 'Status', 'Uploaded', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {documents.map(doc => {
                  const s = STATUS_CONFIG[doc.status] || STATUS_CONFIG.uploaded;
                  const SIcon = s.icon;
                  return (
                    <tr key={doc._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900 max-w-[200px]"><p className="truncate">{doc.title}</p><p className="text-xs text-gray-400 truncate">{doc.originalFilename}</p></td>
                      <td className="px-4 py-3 text-gray-600">{doc.clientId?.name}</td>
                      <td className="px-4 py-3"><span className="uppercase text-xs font-medium bg-gray-100 px-2 py-0.5 rounded">{doc.fileType}</span></td>
                      <td className="px-4 py-3 text-gray-500">{formatBytes(doc.fileSize)}</td>
                      <td className="px-4 py-3 text-gray-500">{doc.chunkCount ?? '—'}</td>
                      <td className="px-4 py-3"><span className={`flex items-center gap-1.5 ${s.color}`}><SIcon className="h-3.5 w-3.5" />{s.label}</span></td>
                      <td className="px-4 py-3 text-gray-500">{new Date(doc.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleReindex(doc._id)} className="p-1.5 text-gray-400 hover:text-blue-600 rounded hover:bg-blue-50" title="Reindex"><RefreshCw className="h-3.5 w-3.5" /></button>
                          <button onClick={() => handleDelete(doc._id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded hover:bg-red-50" title="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-900">Upload Document</h2>
              <button onClick={() => setShowUpload(false)} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Client *</label>
                <select value={uploadClient} onChange={e => setUploadClient(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select client…</option>
                  {clients.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Document Title *</label>
                <input value={uploadTitle} onChange={e => setUploadTitle(e.target.value)} placeholder="e.g. Project Requirements v1.0" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">File * (PDF, DOCX, TXT · max 50MB)</label>
                <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${isDragActive ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'}`}>
                  <input {...getInputProps()} />
                  {uploadFile ? (
                    <div className="flex items-center justify-center gap-2 text-sm text-gray-700">
                      <FileText className="h-5 w-5 text-blue-600" />
                      <span className="font-medium">{uploadFile.name}</span>
                      <span className="text-gray-400">({formatBytes(uploadFile.size)})</span>
                    </div>
                  ) : (
                    <div>
                      <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">{isDragActive ? 'Drop here…' : 'Drag & drop or click to select'}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowUpload(false)} className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
              <button onClick={handleUpload} disabled={uploading || !uploadFile || !uploadClient || !uploadTitle}
                className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60">
                {uploading ? 'Uploading…' : 'Upload & Process'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
