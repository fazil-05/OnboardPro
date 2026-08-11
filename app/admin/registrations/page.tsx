'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import {
  UserCheck, UserX, Loader2, Search, Building2,
  Calendar, Mail, Phone, Briefcase, Clock,
  CheckCircle2, XCircle, AlertCircle, Users,
  RefreshCw, ChevronDown,
} from 'lucide-react';
import { formatDate, formatRelativeTime, getInitials } from '@/lib/utils';

type PendingUser = {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  designation: string | null;
  expected_joining_date: string | null;
  created_at: string;
  department: { id: string; name: string } | null;
};

type ActionState = { userId: string; action: 'approve' | 'reject' } | null;

export default function AdminRegistrationsPage() {
  const [pending, setPending] = useState<PendingUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [actionState, setActionState] = useState<ActionState>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchPending = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/admin/registrations');
    const json = await res.json();
    setPending(json.data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchPending(); }, [fetchPending]);
  useRealtimeTables(['users'], fetchPending, 'admin-registrations');

  const filtered = pending.filter(u => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      u.first_name?.toLowerCase().includes(q) ||
      u.last_name?.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.designation?.toLowerCase().includes(q) ||
      u.department?.name.toLowerCase().includes(q)
    );
  });

  const handleAction = async (userId: string, action: 'approve' | 'reject') => {
    if (action === 'reject' && !actionState) {
      setActionState({ userId, action });
      setRejectionReason('');
      return;
    }

    setActionLoading(userId);
    try {
      const res = await fetch('/api/admin/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, action, rejectionReason: rejectionReason || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Action failed', 'error');
      } else {
        showToast(data.message, 'success');
        setActionState(null);
        fetchPending();
      }
    } catch {
      showToast('An error occurred. Please try again.', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div style={{ maxWidth: 1100 }}>
      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', top: 80, right: 24, zIndex: 200,
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '13px 18px',
          background: toast.type === 'success' ? '#F0FDF4' : '#FEF2F2',
          border: `1px solid ${toast.type === 'success' ? '#BBF7D0' : '#FECACA'}`,
          borderLeft: `3px solid ${toast.type === 'success' ? '#16A34A' : '#DC2626'}`,
          borderRadius: 10,
          boxShadow: 'var(--shadow-lg)',
          fontSize: 13.5, fontWeight: 600,
          color: toast.type === 'success' ? '#15803D' : '#991B1B',
          animation: 'slideDown 0.2s ease',
          maxWidth: 380,
        }}>
          {toast.type === 'success'
            ? <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
            : <AlertCircle size={16} style={{ flexShrink: 0 }} />
          }
          {toast.msg}
        </div>
      )}

      {/* Rejection reason modal */}
      {actionState?.action === 'reject' && (
        <div className="modal-overlay" onClick={() => setActionState(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 9,
                  background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <UserX size={18} style={{ color: '#DC2626' }} />
                </div>
                <div>
                  <h3 style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-primary)' }}>Reject Registration</h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>This will permanently delete the account</p>
                </div>
              </div>
              <button
                className="btn btn-ghost btn-icon"
                onClick={() => setActionState(null)}
              >
                <XCircle size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="label">Reason for rejection <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                <textarea
                  className="input"
                  placeholder="e.g. Incomplete information, position no longer available…"
                  value={rejectionReason}
                  onChange={e => setRejectionReason(e.target.value)}
                  rows={3}
                  style={{ resize: 'vertical' }}
                />
                <span style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 5, display: 'block' }}>
                  This reason will be recorded in the audit log for future reference.
                </span>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setActionState(null)}>
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={() => handleAction(actionState.userId, 'reject')}
                disabled={actionLoading === actionState.userId}
              >
                {actionLoading === actionState.userId
                  ? <><Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> Rejecting…</>
                  : <><UserX size={14} /> Confirm Rejection</>
                }
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 42, height: 42, borderRadius: 11,
              background: 'linear-gradient(135deg, #4F46E5, #6366F1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(79,70,229,0.28)',
            }}>
              <UserCheck size={20} style={{ color: 'white' }} />
            </div>
            <div>
              <h1 className="page-title">Pending Registrations</h1>
              <p className="page-subtitle">Review and approve new joiner self-registrations</p>
            </div>
          </div>
          <button
            className="btn btn-secondary"
            onClick={() => fetchPending()}
            style={{ gap: 7, flexShrink: 0 }}
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats strip */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 9,
          background: '#EEF2FF', border: '1px solid #C7D2FE',
          borderRadius: 10, padding: '10px 16px',
        }}>
          <Clock size={15} style={{ color: '#4F46E5' }} />
          <span style={{ fontWeight: 800, fontSize: 18, color: '#4338CA', lineHeight: 1 }}>{pending.length}</span>
          <span style={{ fontSize: 13, color: '#6366F1', fontWeight: 500 }}>Awaiting Review</span>
        </div>
        {pending.length === 0 && !loading && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 9,
            background: '#F0FDF4', border: '1px solid #BBF7D0',
            borderRadius: 10, padding: '10px 16px',
          }}>
            <CheckCircle2 size={15} style={{ color: '#16A34A' }} />
            <span style={{ fontSize: 13, color: '#15803D', fontWeight: 600 }}>All caught up — no pending registrations!</span>
          </div>
        )}
      </div>

      {/* Search */}
      <div style={{ marginBottom: 18 }}>
        <div className="search-bar" style={{ maxWidth: 380 }}>
          <Search size={15} />
          <input
            type="text"
            className="input"
            placeholder="Search by name, email, or designation…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: 38 }}
          />
        </div>
      </div>

      {/* Table / Content */}
      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 280 }}>
          <div style={{ textAlign: 'center' }}>
            <Loader2 size={30} style={{ color: 'var(--primary)', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading pending registrations…</p>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <Users size={26} />
            </div>
            <h3>{search ? 'No results found' : 'No pending registrations'}</h3>
            <p>
              {search
                ? `No registrations match "${search}". Try a different search.`
                : 'When new joiners register via the public form, they will appear here for your review.'}
            </p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(user => (
            <div
              key={user.id}
              className="card"
              style={{ transition: 'box-shadow 0.15s, transform 0.15s' }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow)';
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.boxShadow = '';
                (e.currentTarget as HTMLElement).style.transform = '';
              }}
            >
              <div style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                {/* Avatar */}
                <div style={{
                  width: 48, height: 48, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #4F46E5, #6366F1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontWeight: 700, fontSize: 16, flexShrink: 0,
                  boxShadow: '0 2px 8px rgba(79,70,229,0.28)',
                }}>
                  {getInitials(user.first_name || '', user.last_name || '')}
                </div>

                {/* User info */}
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)', marginBottom: 3 }}>
                    {user.first_name} {user.last_name}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Mail size={11} style={{ color: 'var(--text-muted)' }} />
                      {user.email}
                    </span>
                    {user.phone && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Phone size={11} style={{ color: 'var(--text-muted)' }} />
                        {user.phone}
                      </span>
                    )}
                  </div>
                </div>

                {/* Meta tags */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', flex: 1, minWidth: 240 }}>
                  {user.designation && (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 5,
                      background: '#F8FAFC', border: '1px solid var(--border)',
                      borderRadius: 7, padding: '4px 10px',
                      fontSize: 12, color: 'var(--text-primary)', fontWeight: 600,
                    }}>
                      <Briefcase size={11} style={{ color: 'var(--text-muted)' }} />
                      {user.designation}
                    </div>
                  )}
                  {user.department && (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 5,
                      background: '#EEF2FF', border: '1px solid #C7D2FE',
                      borderRadius: 7, padding: '4px 10px',
                      fontSize: 12, color: '#4F46E5', fontWeight: 600,
                    }}>
                      <Building2 size={11} />
                      {user.department.name}
                    </div>
                  )}
                  {user.expected_joining_date && (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 5,
                      background: '#FFFBEB', border: '1px solid #FDE68A',
                      borderRadius: 7, padding: '4px 10px',
                      fontSize: 12, color: '#D97706', fontWeight: 600,
                    }}>
                      <Calendar size={11} />
                      {formatDate(user.expected_joining_date)}
                    </div>
                  )}
                </div>

                {/* Registered time */}
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', textAlign: 'right', flexShrink: 0, minWidth: 110 }}>
                  <Clock size={11} style={{ display: 'inline', marginRight: 4 }} />
                  {formatRelativeTime(user.created_at)}
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <button
                    className="btn btn-sm"
                    onClick={() => handleAction(user.id, 'reject')}
                    disabled={actionLoading === user.id}
                    style={{
                      background: '#FEF2F2', color: '#DC2626',
                      border: '1px solid #FECACA',
                      gap: 5,
                    }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLElement).style.background = '#DC2626';
                      (e.currentTarget as HTMLElement).style.color = 'white';
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLElement).style.background = '#FEF2F2';
                      (e.currentTarget as HTMLElement).style.color = '#DC2626';
                    }}
                  >
                    <UserX size={13} />
                    Reject
                  </button>
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => handleAction(user.id, 'approve')}
                    disabled={actionLoading === user.id}
                    style={{ gap: 5 }}
                  >
                    {actionLoading === user.id
                      ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} />
                      : <UserCheck size={13} />
                    }
                    {actionLoading === user.id ? 'Processing…' : 'Approve'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
