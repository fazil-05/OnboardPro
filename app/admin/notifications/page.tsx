'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import { Bell, Send, CheckCheck, Loader2, Plus, X } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';
import type { Notification } from '@/types';

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSendModal, setShowSendModal] = useState(false);
  const [sendForm, setSendForm] = useState({ title: '', message: '', type: 'info', target: 'all' });
  const [sending, setSending] = useState(false);

  const fetchNotifs = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30);

    setNotifications((data as Notification[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchNotifs();
  }, [fetchNotifs]);

  useRealtimeTables(['notifications'], fetchNotifs, 'admin-notifs');

  const sendNotification = async () => {
    setSending(true);
    const supabase = createClient();

    if (sendForm.target === 'all') {
      const { data: users } = await supabase.from('users').select('id').eq('role', 'employee');
      if (users) {
        await supabase.from('notifications').insert(
          users.map((u) => ({
            user_id: u.id,
            title: sendForm.title,
            message: sendForm.message,
            type: sendForm.type,
          }))
        );
      }
    }

    setSending(false);
    setShowSendModal(false);
    setSendForm({ title: '', message: '', type: 'info', target: 'all' });
    alert('Notification sent successfully!');
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">Send and manage notifications to employees</p>
        </div>
        <button onClick={() => setShowSendModal(true)} className="btn btn-primary">
          <Send className="w-4 h-4" /> Send Notification
        </button>
      </div>

      <div className="card">
        {notifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Bell className="w-8 h-8" /></div>
            <h3>No notifications</h3>
            <p>Send your first notification to employees.</p>
          </div>
        ) : (
          notifications.map((n, i) => (
            <div key={n.id} style={{
              padding: '16px 20px',
              borderBottom: i < notifications.length - 1 ? '1px solid #f1f5f9' : 'none',
              display: 'flex', gap: 12,
            }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Bell className="w-4 h-4" style={{ color: '#6366f1' }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>{n.title}</div>
                <div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>{n.message}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>{formatRelativeTime(n.created_at)}</div>
              </div>
            </div>
          ))
        )}
      </div>

      {showSendModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 style={{ fontWeight: 700, fontSize: 16 }}>Send Notification</h3>
              <button onClick={() => setShowSendModal(false)} className="btn btn-ghost btn-icon">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="label">Target</label>
                <select className="input" value={sendForm.target} onChange={(e) => setSendForm((p) => ({ ...p, target: e.target.value }))}>
                  <option value="all">All Employees</option>
                </select>
              </div>
              <div className="form-group">
                <label className="label">Type</label>
                <select className="input" value={sendForm.type} onChange={(e) => setSendForm((p) => ({ ...p, type: e.target.value }))}>
                  <option value="info">Info</option>
                  <option value="warning">Warning</option>
                  <option value="success">Success</option>
                  <option value="reminder">Reminder</option>
                </select>
              </div>
              <div className="form-group">
                <label className="label">Title *</label>
                <input type="text" className="input" placeholder="Notification title" value={sendForm.title}
                  onChange={(e) => setSendForm((p) => ({ ...p, title: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="label">Message *</label>
                <textarea className="input" placeholder="Notification message" value={sendForm.message}
                  onChange={(e) => setSendForm((p) => ({ ...p, message: e.target.value }))}
                  style={{ minHeight: 80 }} required />
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={() => setShowSendModal(false)} className="btn btn-secondary">Cancel</button>
              <button onClick={sendNotification} disabled={sending || !sendForm.title || !sendForm.message} className="btn btn-primary">
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
