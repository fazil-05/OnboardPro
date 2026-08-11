'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import { Megaphone, Plus, Pin, Trash2, Loader2, X, Send } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { Announcement } from '@/types';

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', targetType: 'everyone', isPinned: false });
  const [submitting, setSubmitting] = useState(false);

  const fetchAnnouncements = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from('announcements')
      .select('*')
      .order('is_pinned', { ascending: false })
      .order('published_at', { ascending: false });

    setAnnouncements((data as Announcement[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  useRealtimeTables(['announcements'], fetchAnnouncements, 'admin-announce');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const supabase = createClient();

    await supabase.from('announcements').insert({
      title: form.title,
      content: form.content,
      target_type: form.targetType,
      is_pinned: form.isPinned,
      published_at: new Date().toISOString(),
    });

    setSubmitting(false);
    setShowModal(false);
    setForm({ title: '', content: '', targetType: 'everyone', isPinned: false });
    fetchAnnouncements();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this announcement?')) return;
    const supabase = createClient();
    await supabase.from('announcements').delete().eq('id', id);
    fetchAnnouncements();
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 className="page-title">Company Announcements</h1>
          <p className="page-subtitle">Publish announcements visible to employees and new joiners</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <Plus className="w-4 h-4" /> New Announcement
        </button>
      </div>

      <div className="card">
        {announcements.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Megaphone className="w-8 h-8" /></div>
            <h3>No announcements</h3>
            <p>Publish your first company-wide announcement.</p>
          </div>
        ) : (
          <div className="card-body" style={{ padding: '8px 24px' }}>
            {announcements.map((ann, idx) => (
              <div key={ann.id} style={{
                display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
                padding: '16px 0', borderBottom: idx < announcements.length - 1 ? '1px solid #f8fafc' : 'none', gap: 16,
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    {ann.is_pinned && (
                      <span style={{
                        background: '#fef3c7', color: '#d97706', fontSize: 10, fontWeight: 700,
                        padding: '2px 8px', borderRadius: 4, display: 'inline-flex', alignItems: 'center', gap: 3,
                      }}>
                        <Pin className="w-3 h-3" /> PINNED
                      </span>
                    )}
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>{ann.title}</h3>
                  </div>
                  <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6, marginBottom: 6 }}>{ann.content}</p>
                  <span style={{ fontSize: 11, color: '#94a3b8' }}>
                    Target: {ann.target_type.replace('_', ' ')} • Published {formatDate(ann.published_at)}
                  </span>
                </div>
                <button onClick={() => handleDelete(ann.id)} className="btn btn-ghost btn-sm" style={{ color: '#ef4444' }}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 style={{ fontWeight: 700, fontSize: 16 }}>New Announcement</h3>
              <button onClick={() => setShowModal(false)} className="btn btn-ghost btn-icon"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="label">Title *</label>
                  <input type="text" className="input" placeholder="e.g. 🎉 Welcome to our new batch!" value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="label">Target Audience</label>
                  <select className="input" value={form.targetType} onChange={(e) => setForm((p) => ({ ...p, targetType: e.target.value }))}>
                    <option value="everyone">Everyone</option>
                    <option value="new_joiners">New Joiners Only</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="label">Content *</label>
                  <textarea className="input" placeholder="Announcement content..." value={form.content}
                    onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))} style={{ minHeight: 100 }} required />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
                  <input type="checkbox" id="pin" checked={form.isPinned} onChange={(e) => setForm((p) => ({ ...p, isPinned: e.target.checked }))} />
                  <label htmlFor="pin" style={{ fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>Pin this announcement to top</label>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Publish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
