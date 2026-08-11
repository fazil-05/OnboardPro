'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import {
  LayoutDashboard, Users, BookOpen, FileText, CheckSquare,
  UserCheck, UserCheck2, BarChart2, Megaphone, Bell, Settings, LogOut,
  Menu, X, ChevronRight, Building2, ClipboardList,
} from 'lucide-react';
import { getInitials } from '@/lib/utils';
import type { User } from '@/types';

const mainNav = [
  { href: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/employees', icon: Users, label: 'New Joiners' },
  { href: '/admin/training', icon: BookOpen, label: 'Training' },
  { href: '/admin/documents', icon: FileText, label: 'Documents' },
  { href: '/admin/checklists', icon: CheckSquare, label: 'Checklists' },
  { href: '/admin/mentors', icon: UserCheck, label: 'Mentors' },
  { href: '/admin/reports', icon: BarChart2, label: 'Reports' },
];

const commsNav = [
  { href: '/admin/announcements', icon: Megaphone, label: 'Announcements' },
  { href: '/admin/notifications', icon: Bell, label: 'Notifications' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [notifCount, setNotifCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);

  const fetchUserData = useCallback(async () => {
    const supabase = createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return;

    const [{ data: userData }, { count: notifCnt }, { count: pendCnt }] = await Promise.all([
      supabase.from('users').select('*').eq('id', authUser.id).single(),
      supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', authUser.id).eq('is_read', false),
      supabase.from('users').select('id', { count: 'exact', head: true }).eq('status', 'pending_approval'),
    ]);

    if (userData) setUser(userData);
    setNotifCount(notifCnt || 0);
    setPendingCount(pendCnt || 0);
  }, []);

  useEffect(() => { fetchUserData(); }, [fetchUserData]);
  useRealtimeTables(['notifications', 'users'], fetchUserData, 'admin-layout');

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');
  const allNav = [...mainNav, ...commsNav, { href: '/admin/settings', icon: Settings, label: 'Settings' }];
  const currentPage = allNav.find(i => pathname.startsWith(i.href))?.label ?? 'Dashboard';

  return (
    <div className="app-layout">
      {sidebarOpen && (
        <div className="sidebar-overlay open" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Light glass sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <span style={{ fontSize: 17, fontWeight: 800 }}>O</span>
          </div>
          <div className="sidebar-logo-text">
            <strong>OnboardPro</strong>
            <span>Admin Portal</span>
          </div>
          <button
            className="btn btn-ghost btn-icon"
            style={{ marginLeft: 'auto', display: 'none' }}
            id="admin-sidebar-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={16} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Main Menu</div>

          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-item ${isActive(item.href) ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon size={16} />
              <span>{item.label}</span>
            </Link>
          ))}

          {/* Pending registrations item with live count */}
          <Link
            href="/admin/registrations"
            className={`sidebar-item ${isActive('/admin/registrations') ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            <ClipboardList size={16} />
            <span>Registrations</span>
            {pendingCount > 0 && (
              <span className="sidebar-badge" style={{ background: '#DC2626', color: 'white' }}>
                {pendingCount > 99 ? '99+' : pendingCount}
              </span>
            )}
          </Link>

          <div className="sidebar-section-label">Communications</div>

          {commsNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-item ${isActive(item.href) ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon size={16} />
              <span>{item.label}</span>
              {item.label === 'Notifications' && notifCount > 0 && (
                <span className="sidebar-badge">{notifCount > 99 ? '99+' : notifCount}</span>
              )}
            </Link>
          ))}

          <div className="sidebar-section-label">System</div>

          <Link
            href="/admin/settings"
            className={`sidebar-item ${isActive('/admin/settings') ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            <Settings size={16} />
            <span>Settings</span>
          </Link>
        </nav>

        {/* Footer user */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'linear-gradient(135deg, #4F46E5, #6366F1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 700, fontSize: 12, flexShrink: 0,
              boxShadow: '0 2px 8px rgba(79,70,229,0.30)',
            }}>
              {getInitials(user?.first_name, user?.last_name)}
            </div>
            <div className="sidebar-user-info">
              <strong>{user?.first_name} {user?.last_name}</strong>
              <span>{user?.role === 'super_admin' ? 'Super Admin' : 'Admin / HR'}</span>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="btn btn-ghost btn-icon"
              style={{ flexShrink: 0 }}
              onMouseEnter={e => (e.currentTarget.style.color = '#DC2626')}
              onMouseLeave={e => (e.currentTarget.style.color = '')}
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">
        {/* Topbar */}
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              className="mobile-menu-btn btn btn-ghost btn-icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            {/* Breadcrumb */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13 }}>
              <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Building2 size={13} /> Admin
              </span>
              <ChevronRight size={12} style={{ color: 'var(--text-muted)' }} />
              <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{currentPage}</span>
            </div>
          </div>

          <div className="topbar-actions">
            {/* Notifications */}
            <Link href="/admin/notifications" style={{ textDecoration: 'none' }}>
              <button
                className="btn btn-ghost btn-icon"
                style={{ position: 'relative' }}
                aria-label="Notifications"
              >
                <Bell size={17} />
                {notifCount > 0 && <span className="notification-dot" />}
              </button>
            </Link>

            {/* Divider */}
            <div style={{ width: 1, height: 22, background: 'var(--border)', margin: '0 2px' }} />

            {/* User pill */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '5px 10px 5px 5px',
              borderRadius: 99,
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              cursor: 'default',
              transition: 'all 0.15s',
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'linear-gradient(135deg, #4F46E5, #6366F1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontWeight: 700, fontSize: 11,
                boxShadow: '0 1px 4px rgba(79,70,229,0.30)',
              }}>
                {getInitials(user?.first_name, user?.last_name)}
              </div>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>
                  {user?.first_name} {user?.last_name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {user?.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          #admin-sidebar-close { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
