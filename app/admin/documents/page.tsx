'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import {
  Search, Eye, CheckCircle2, XCircle, Clock, AlertTriangle,
  Filter, Loader2, Download, FileText,
} from 'lucide-react';
import { formatDate, getStatusColor, getStatusLabel, getInitials } from '@/lib/utils';
import type { EmployeeDocument } from '@/types';

const STATUS_OPTIONS = ['', 'pending', 'uploaded', 'under_review', 'verified', 'rejected'];

export default function AdminDocumentsPage() {
  const [documents, setDocuments] = useState<(EmployeeDocument & { employee: Record<string, unknown> })[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('uploaded');
  const [reviewModal, setReviewModal] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();

    let query = supabase
      .from('employee_documents')
      .select(`
        *,
        employee:employee_profiles(id, first_name, last_name, employee_id, designation)
      `)
      .order('uploaded_at', { ascending: false, nullsFirst: false });

    if (statusFilter) query = query.eq('status', statusFilter);

    const { data } = await query.limit(50);
    let docs = (data as (EmployeeDocument & { employee: Record<string, unknown> })[]) || [];

    if (search) {
      docs = docs.filter((d) => {
        const emp = d.employee as { first_name?: string; last_name?: string; employee_id?: string };
        return (
          `${emp.first_name} ${emp.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
          emp.employee_id?.toLowerCase().includes(search.toLowerCase()) ||
          d.document_type_name.toLowerCase().includes(search.toLowerCase())
        );
      });
    }

    setDocuments(docs);
    setLoading(false);
  }, [search, statusFilter]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  useRealtimeTables(['employee_documents'], fetchDocuments, 'admin-docs');

  const handleAction = async (docId: string, action: 'verify' | 'reject' | 'request_reupload') => {
    if (action === 'reject' && !rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/documents/${docId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, rejectionReason }),
      });
      if (res.ok) {
        setReviewModal(null);
        setRejectionReason('');
        await fetchDocuments();
      }
    } finally {
      setActionLoading(false);
    }
  };

  const selectedDoc = documents.find((d) => d.id === reviewModal);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">Document Review</h1>
        <p className="page-subtitle">Review and verify employee-submitted documents</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Pending Upload', status: 'pending', color: '#f59e0b', bg: '#fffbeb' },
          { label: 'Awaiting Review', status: 'uploaded', color: '#3b82f6', bg: '#eff6ff' },
          { label: 'Under Review', status: 'under_review', color: '#8b5cf6', bg: '#f5f3ff' },
          { label: 'Verified', status: 'verified', color: '#10b981', bg: '#f0fdf4' },
          { label: 'Rejected', status: 'rejected', color: '#ef4444', bg: '#fef2f2' },
        ].map((s) => (
          <div key={s.status} style={{
            background: s.bg, borderRadius: 10, padding: '14px 16px',
            cursor: 'pointer', border: `2px solid ${statusFilter === s.status ? s.color : 'transparent'}`,
          }}
          onClick={() => setStatusFilter(statusFilter === s.status ? '' : s.status)}>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>—</div>
            <div style={{ fontSize: 11, color: '#64748b', fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body" style={{ padding: 16 }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <div className="search-bar" style={{ flex: 1 }}>
              <Search style={{ width: 16, height: 16 }} />
              <input type="text" className="input" placeholder="Search by employee name, ID, or document type..."
                value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className="input" style={{ width: 180 }} value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s ? getStatusLabel(s) : 'All Statuses'}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Documents table */}
      <div className="card">
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
            <Loader2 className="w-6 h-6 animate-spin" style={{ color: '#6366f1' }} />
          </div>
        ) : documents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FileText className="w-8 h-8" /></div>
            <h3>No documents found</h3>
            <p>Try adjusting your filters to see more documents.</p>
          </div>
        ) : (
          <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Document</th>
                  <th>File</th>
                  <th>Uploaded</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => {
                  const emp = doc.employee as { first_name?: string; last_name?: string; employee_id?: string; designation?: string };
                  return (
                    <tr key={doc.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
                            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'white', fontSize: 13, fontWeight: 700,
                          }}>
                            {getInitials(emp.first_name, emp.last_name)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>{emp.first_name} {emp.last_name}</div>
                            <div style={{ fontSize: 11, color: '#94a3b8' }}>{emp.employee_id}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontWeight: 500, fontSize: 14 }}>{doc.document_type_name}</td>
                      <td>
                        {doc.file_name ? (
                          <a href={doc.file_url || '#'} target="_blank" rel="noopener noreferrer"
                            style={{ fontSize: 13, color: '#6366f1', textDecoration: 'none', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Eye className="w-3 h-3" />
                            {doc.file_name.slice(0, 20)}{doc.file_name.length > 20 ? '...' : ''}
                          </a>
                        ) : (
                          <span style={{ fontSize: 12, color: '#94a3b8' }}>No file</span>
                        )}
                      </td>
                      <td style={{ fontSize: 13, color: '#64748b' }}>
                        {doc.uploaded_at ? formatDate(doc.uploaded_at, 'dd MMM yyyy') : '—'}
                      </td>
                      <td>
                        <span className={`badge ${getStatusColor(doc.status)}`} style={{ fontSize: 11 }}>
                          {getStatusLabel(doc.status)}
                        </span>
                        {doc.rejection_reason && (
                          <div style={{ fontSize: 11, color: '#ef4444', marginTop: 2, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {doc.rejection_reason}
                          </div>
                        )}
                      </td>
                      <td>
                        {doc.status === 'uploaded' || doc.status === 'under_review' ? (
                          <button className="btn btn-primary btn-sm" onClick={() => { setReviewModal(doc.id); setRejectionReason(''); }}>
                            Review
                          </button>
                        ) : doc.status === 'verified' ? (
                          <span style={{ fontSize: 12, color: '#10b981', fontWeight: 600 }}>✓ Verified</span>
                        ) : doc.status === 'rejected' ? (
                          <button className="btn btn-ghost btn-sm" style={{ color: '#ef4444' }}
                            onClick={() => { setReviewModal(doc.id); setRejectionReason(doc.rejection_reason || ''); }}>
                            Edit
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {reviewModal && selectedDoc && (
        <div className="modal-overlay" onClick={() => setReviewModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontWeight: 700, fontSize: 16 }}>Review Document</h3>
              <button onClick={() => setReviewModal(null)} className="btn btn-ghost btn-icon">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ marginBottom: 16, padding: '12px 16px', background: '#f8fafc', borderRadius: 10 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{selectedDoc.document_type_name}</div>
                {selectedDoc.file_url && (
                  <a href={selectedDoc.file_url} target="_blank" rel="noopener noreferrer"
                    style={{ fontSize: 13, color: '#6366f1', display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, textDecoration: 'none' }}>
                    <Eye className="w-4 h-4" /> View Document File
                  </a>
                )}
              </div>

              <div className="form-group">
                <label className="label">Rejection Reason (required if rejecting)</label>
                <textarea
                  className="input"
                  placeholder="Provide a reason for rejection or notes for re-upload..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  style={{ minHeight: 80 }}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={() => setReviewModal(null)} className="btn btn-secondary">Cancel</button>
              <button onClick={() => handleAction(reviewModal, 'request_reupload')} disabled={actionLoading} className="btn btn-ghost" style={{ color: '#f59e0b' }}>
                Request Re-upload
              </button>
              <button onClick={() => handleAction(reviewModal, 'reject')} disabled={actionLoading || !rejectionReason.trim()} className="btn btn-danger">
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                Reject
              </button>
              <button onClick={() => handleAction(reviewModal, 'verify')} disabled={actionLoading} className="btn btn-success">
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Verify
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
