'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import { Bell, CheckCheck, Loader2, Info, AlertTriangle, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';
import type { Notification } from '@/types';

const TYPE_ICONS: Record<string, React.ReactNode> = {
  info: <Info className="w-4 h-4" style={{ color: '#3b82f6' }} />,
  warning: <AlertTriangle className="w-4 h-4" style={{ color: '#f59e0b' }} />,
  success: <CheckCircle2 className="w-4 h-4" style={{ color: '#10b981' }} />,
  error: <XCircle className="w-4 h-4" style={{ color: '#ef4444' }} />,
  reminder: <Clock className="w-4 h-4" style={{ color: '#8b5cf6' }} />,
};

const TYPE_BG: Record<string, string> = {
  info: '#eff6ff',
  warning: '#fffbeb',
  success: '#f0fdf4',
  error: '#fef2f2',
  reminder: '#f5f3ff',
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  const fetchNotifications = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);

    setNotifications((data as Notification[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  useRealtimeTables(['notifications'], fetchNotifications, 'emp-notifs');

  const markAsRead = async (id: string) => {
    const supabase = createClient();
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
  };

  const markAllRead = async () => {
    setMarkingAll(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setMarkingAll(false);
  };

  const unread = notifications.filter((n) => !n.is_read).length;

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">
            {unread > 0 ? `${unread} unread notification${unread > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} disabled={markingAll} className="btn btn-secondary">
            {markingAll ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCheck className="w-4 h-4" />}
            Mark All Read
          </button>
        )}
      </div>

      <div className="card">
        {notifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Bell className="w-8 h-8" />
            </div>
            <h3>No notifications</h3>
            <p>You're all caught up! Notifications about your onboarding activities will appear here.</p>
          </div>
        ) : (
          <div>
            {notifications.map((notif, i) => (
              <div
                key={notif.id}
                onClick={() => !notif.is_read && markAsRead(notif.id)}
                style={{
                  display: 'flex', gap: 14, padding: '16px 20px',
                  borderBottom: i < notifications.length - 1 ? '1px solid #f1f5f9' : 'none',
                  background: notif.is_read ? 'transparent' : `${TYPE_BG[notif.type] || '#f8fafc'}`,
                  cursor: notif.is_read ? 'default' : 'pointer',
                  transition: 'background 0.15s',
                }}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                  background: TYPE_BG[notif.type] || '#f8fafc',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: `1px solid ${notif.is_read ? '#e2e8f0' : 'transparent'}`,
                }}>
                  {TYPE_ICONS[notif.type] || <Bell className="w-4 h-4" style={{ color: '#6366f1' }} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <h4 style={{
                      fontSize: 14, fontWeight: notif.is_read ? 500 : 700,
                      color: '#0f172a', marginBottom: 4, lineHeight: 1.4,
                    }}>
                      {notif.title}
                    </h4>
                    {!notif.is_read && (
                      <div style={{
                        width: 8, height: 8, borderRadius: '50%',
                        background: '#6366f1', flexShrink: 0, marginTop: 4,
                      }} />
                    )}
                  </div>
                  <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6, marginBottom: 4 }}>
                    {notif.message}
                  </p>
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>
                    {formatRelativeTime(notif.created_at)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
