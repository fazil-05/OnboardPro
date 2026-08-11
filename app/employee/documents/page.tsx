'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import {
  Upload, FileText, CheckCircle2, XCircle, Clock, Eye, Trash2,
  AlertTriangle, RefreshCw, Loader2, CloudUpload, File, X,
} from 'lucide-react';
import { formatDate, getStatusColor, getStatusLabel, formatFileSize } from '@/lib/utils';
import type { EmployeeDocument } from '@/types';

const STATUS_ICONS: Record<string, React.ReactNode> = {
  pending: <Clock className="w-4 h-4" style={{ color: '#f59e0b' }} />,
  uploaded: <CloudUpload className="w-4 h-4" style={{ color: '#3b82f6' }} />,
  under_review: <Eye className="w-4 h-4" style={{ color: '#8b5cf6' }} />,
  verified: <CheckCircle2 className="w-4 h-4" style={{ color: '#10b981' }} />,
  rejected: <XCircle className="w-4 h-4" style={{ color: '#ef4444' }} />,
};

function DocumentCard({ doc, onUpload }: {
  doc: EmployeeDocument;
  onUpload: (docId: string, file: File) => Promise<void>;
}) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file) return;
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) { setError('File size exceeds 10MB limit'); return; }
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowed.includes(file.type)) { setError('Only PDF, JPG, and PNG files are allowed'); return; }

    setError('');
    setUploading(true);
    try {
      await onUpload(doc.id, file);
    } catch (e) {
      setError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const isUploadable = ['pending', 'rejected'].includes(doc.status);

  return (
    <div className="doc-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <h4 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>
            {doc.document_type_name}
          </h4>
          <span className={`badge ${getStatusColor(doc.status)}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            {STATUS_ICONS[doc.status]}
            {getStatusLabel(doc.status)}
          </span>
        </div>
        <div style={{ flexShrink: 0 }}>
          {doc.status === 'verified' && (
            <div style={{ fontSize: 24 }}>✅</div>
          )}
        </div>
      </div>

      {/* Rejection reason */}
      {doc.status === 'rejected' && doc.rejection_reason && (
        <div className="alert alert-danger" style={{ marginBottom: 12, fontSize: 12 }}>
          <AlertTriangle className="w-3 h-3 flex-shrink-0" />
          <span>{doc.rejection_reason}</span>
        </div>
      )}

      {/* Uploaded file info */}
      {doc.file_name && doc.status !== 'pending' && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px',
          background: '#f8fafc', borderRadius: 8, marginBottom: 10, fontSize: 12,
        }}>
          <File className="w-4 h-4" style={{ color: '#6366f1', flexShrink: 0 }} />
          <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#0f172a', fontWeight: 500 }}>
            {doc.file_name}
          </span>
          {doc.file_size && <span style={{ color: '#64748b', flexShrink: 0 }}>{formatFileSize(doc.file_size)}</span>}
        </div>
      )}

      {/* Upload area */}
      {isUploadable && (
        <div>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            style={{
              border: `2px dashed ${dragging ? '#6366f1' : error ? '#ef4444' : '#e2e8f0'}`,
              borderRadius: 10,
              padding: '20px 16px',
              textAlign: 'center',
              cursor: 'pointer',
              background: dragging ? '#eef2ff' : '#f8fafc',
              transition: 'all 0.15s',
            }}
          >
            {uploading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <Loader2 className="w-6 h-6 animate-spin" style={{ color: '#6366f1' }} />
                <span style={{ fontSize: 12, color: '#64748b' }}>Uploading...</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <CloudUpload className="w-6 h-6" style={{ color: '#94a3b8' }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>
                  {doc.status === 'rejected' ? 'Re-upload Document' : 'Upload Document'}
                </span>
                <span style={{ fontSize: 11, color: '#94a3b8' }}>
                  Drag & drop or click to browse
                </span>
                <span style={{ fontSize: 10, color: '#cbd5e1' }}>PDF, JPG, PNG — Max 10MB</span>
              </div>
            )}
          </div>
          {error && (
            <p style={{ fontSize: 12, color: '#ef4444', marginTop: 6 }}>{error}</p>
          )}
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            style={{ display: 'none' }}
            onChange={(e) => { const file = e.target.files?.[0]; if (file) handleFile(file); }}
          />
        </div>
      )}

      {/* View button for uploaded docs */}
      {doc.file_url && doc.status !== 'pending' && (
        <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
          <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
            <Eye className="w-4 h-4" /> View
          </a>
          {isUploadable && (
            <button onClick={() => inputRef.current?.click()} className="btn btn-ghost btn-sm" style={{ flex: 1 }}>
              <RefreshCw className="w-4 h-4" /> Replace
            </button>
          )}
        </div>
      )}

      {doc.verified_at && (
        <p style={{ fontSize: 11, color: '#64748b', marginTop: 8 }}>
          Verified on {formatDate(doc.verified_at)}
        </p>
      )}
    </div>
  );
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<EmployeeDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [employeeId, setEmployeeId] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [stats, setStats] = useState({ total: 0, pending: 0, uploaded: 0, verified: 0, rejected: 0 });

  const fetchDocuments = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    const { data: profile } = await supabase
      .from('employee_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (!profile) return;
    setEmployeeId(profile.id);

    const { data: docs } = await supabase
      .from('employee_documents')
      .select('*, document_type:document_types(*)')
      .eq('employee_id', profile.id)
      .order('created_at');

    const docList = (docs as EmployeeDocument[]) || [];
    setDocuments(docList);
    setStats({
      total: docList.length,
      pending: docList.filter((d) => d.status === 'pending').length,
      uploaded: docList.filter((d) => ['uploaded', 'under_review'].includes(d.status)).length,
      verified: docList.filter((d) => d.status === 'verified').length,
      rejected: docList.filter((d) => d.status === 'rejected').length,
    });
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  useRealtimeTables(['employee_documents'], fetchDocuments, 'emp-docs');

  const handleUpload = async (docId: string, file: File) => {
    const supabase = createClient();
    const fileName = `${userId}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

    const { error: uploadError } = await supabase.storage
      .from('employee-documents')
      .upload(fileName, file, { upsert: true });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('employee-documents')
      .getPublicUrl(fileName);

    const { error: updateError } = await supabase
      .from('employee_documents')
      .update({
        file_url: publicUrl,
        file_name: file.name,
        file_size: file.size,
        status: 'uploaded',
        uploaded_at: new Date().toISOString(),
        rejection_reason: null,
      })
      .eq('id', docId);

    if (updateError) throw updateError;

    // Audit log
    await supabase.from('audit_logs').insert({
      user_id: userId,
      action: 'document_uploaded',
      entity_type: 'employee_document',
      entity_id: docId,
      metadata: { file_name: file.name, file_size: file.size },
    });

    await fetchDocuments();
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">My Documents</h1>
        <p className="page-subtitle">Upload and manage your required onboarding documents</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Total', value: stats.total, color: '#64748b', bg: '#f8fafc' },
          { label: 'Pending', value: stats.pending, color: '#f59e0b', bg: '#fffbeb' },
          { label: 'Under Review', value: stats.uploaded, color: '#3b82f6', bg: '#eff6ff' },
          { label: 'Verified', value: stats.verified, color: '#10b981', bg: '#f0fdf4' },
          { label: 'Rejected', value: stats.rejected, color: '#ef4444', bg: '#fef2f2' },
        ].map((s) => (
          <div key={s.label} style={{
            background: s.bg, borderRadius: 10, padding: '14px 16px', border: `1px solid ${s.bg}`,
          }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Alert if rejected docs */}
      {stats.rejected > 0 && (
        <div className="alert alert-danger" style={{ marginBottom: 20 }}>
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>
            <strong>{stats.rejected} document{stats.rejected > 1 ? 's were' : ' was'} rejected.</strong> Please review the rejection reason and re-upload.
          </span>
        </div>
      )}

      {documents.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <FileText className="w-8 h-8" />
            </div>
            <h3>No documents required</h3>
            <p>Your HR team will set up required documents soon.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {documents.map((doc) => (
            <DocumentCard key={doc.id} doc={doc} onUpload={handleUpload} />
          ))}
        </div>
      )}
    </div>
  );
}
