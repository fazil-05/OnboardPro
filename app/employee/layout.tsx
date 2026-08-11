'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import {
  LayoutDashboard, User, FileText, BookOpen, Package, FileCheck,
  CheckSquare, ClipboardList, Building2, Users, CreditCard,
  Bell, HelpCircle, LogOut, Menu, X, ChevronRight,
} from 'lucide-react';
import { getInitials } from '@/lib/utils';
import type { User as AppUser, EmployeeProfile } from '@/types';

const navGroups = [
  {
    label: 'Overview',
    items: [
      { href: '/employee/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { href: '/employee/profile', icon: User, label: 'My Profile' },
    ],
  },
  {
    label: 'Onboarding',
    items: [
      { href: '/employee/documents', icon: FileText, label: 'My Documents' },
      { href: '/employee/training', icon: BookOpen, label: 'Training' },
      { href: '/employee/onboarding-kit', icon: Package, label: 'Onboarding Kit' },
      { href: '/employee/checklist', icon: CheckSquare, label: 'Day-1 Checklist' },
      { href: '/employee/tasks', icon: ClipboardList, label: 'My Tasks' },
    ],
  },
  {
    label: 'Resources',
    items: [
      { href: '/employee/policies', icon: FileCheck, label: 'Policies' },
      { href: '/employee/dos-donts', icon: ClipboardList, label: "Do's & Don'ts" },
      { href: '/employee/office', icon: Building2, label: 'Office Details' },
      { href: '/employee/directory', icon: Users, label: 'Directory' },
    ],
  },
  {
    label: 'Profile & More',
    items: [
      { href: '/employee/digital-id', icon: CreditCard, label: 'Digital ID' },
      { href: '/employee/certificates', icon: FileCheck, label: 'Certificates' },
      { href: '/employee/notifications', icon: Bell, label: 'Notifications' },
      { href: '/employee/support', icon: HelpCircle, label: 'Help & Support' },
    ],
  },
];

// Flat list for active check
const allNavItems = navGroups.flatMap(g => g.items);

export default function EmployeeLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState<AppUser | null>(null);
  const [profile, setProfile] = useState<EmployeeProfile | null>(null);
  const [unreadNotifs, setUnreadNotifs] = useState(0);

  const fetchUserData = useCallback(async () => {
    const supabase = createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return;

    const [{ data: userData }, { data: profileData }, { count }] = await Promise.all([
      supabase.from('users').select('*').eq('id', authUser.id).single(),
      supabase.from('employee_profiles').select(`*, department:departments(name), office:offices(name)`)
        .eq('user_id', authUser.id).single(),
      supabase.from('notifications').select('id', { count: 'exact', head: true })
        .eq('user_id', authUser.id).eq('is_read', false),
    ]);

    if (userData) setUser(userData);
    if (profileData) setProfile(profileData as EmployeeProfile);
    setUnreadNotifs(count || 0);
  }, []);

  useEffect(() => { fetchUserData(); }, [fetchUserData]);
  useRealtimeTables(['notifications', 'employee_profiles'], fetchUserData, 'emp-layout');

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');
  const displayName = profile?.preferred_name || profile?.first_name || user?.first_name || 'Employee';
  const currentPage = allNavItems.find(i => pathname.startsWith(i.href))?.label ?? 'Dashboard';
  const progress = profile?.onboarding_completion || 0;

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
            <span>Employee Portal</span>
          </div>
        </div>

        {/* Onboarding progress widget */}
        {profile && (
          <div style={{
            margin: '10px 10px 4px',
            background: 'linear-gradient(135deg, #EEF2FF, #E0E7FF)',
            border: '1px solid rgba(79,70,229,0.15)',
            borderRadius: 10,
            padding: '12px 13px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ color: '#4F46E5', fontSize: 11.5, fontWeight: 700 }}>Onboarding Progress</span>
              <span style={{ color: '#4338CA', fontSize: 13, fontWeight: 800 }}>{progress}%</span>
            </div>
            <div style={{ height: 5, background: 'rgba(79,70,229,0.15)', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #4F46E5, #6366F1)',
                borderRadius: 99,
                transition: 'width 0.5s cubic-bezier(0.4,0,0.2,1)',
              }} />
            </div>
            {progress === 100 && (
              <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 600, marginTop: 5 }}>
                🎉 Onboarding complete!
              </div>
            )}
          </div>
        )}

        {/* Navigation groups */}
        <nav className="sidebar-nav">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="sidebar-section-label">{group.label}</div>
              {group.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`sidebar-item ${isActive(item.href) ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon size={15} />
                  <span>{item.label}</span>
                  {item.label === 'Notifications' && unreadNotifs > 0 && (
                    <span className="sidebar-badge">{unreadNotifs > 99 ? '99+' : unreadNotifs}</span>
                  )}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'linear-gradient(135deg, #4F46E5, #6366F1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 700, fontSize: 12, flexShrink: 0,
              boxShadow: '0 2px 8px rgba(79,70,229,0.28)',
            }}>
              {getInitials(profile?.first_name, profile?.last_name)}
            </div>
            <div className="sidebar-user-info">
              <strong>{displayName}</strong>
              <span>{profile?.designation || 'New Joiner'}</span>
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

            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13 }}>
              <span style={{ color: 'var(--text-muted)' }}>Employee</span>
              <ChevronRight size={12} style={{ color: 'var(--text-muted)' }} />
              <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{currentPage}</span>
            </div>
          </div>

          <div className="topbar-actions">
            {/* Notifications */}
            <Link href="/employee/notifications" style={{ textDecoration: 'none' }}>
              <button
                className="btn btn-ghost btn-icon"
                style={{ position: 'relative' }}
                aria-label="Notifications"
              >
                <Bell size={17} />
                {unreadNotifs > 0 && (
                  <span style={{
                    position: 'absolute', top: -3, right: -3,
                    background: 'var(--danger)', color: 'white', borderRadius: '50%',
                    width: 16, height: 16, fontSize: 9, fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: '1.5px solid white',
                  }}>{unreadNotifs > 9 ? '9+' : unreadNotifs}</span>
                )}
              </button>
            </Link>

            <div style={{ width: 1, height: 22, background: 'var(--border)' }} />

            {/* User pill */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '5px 10px 5px 5px',
              borderRadius: 99,
              border: '1px solid var(--border)',
              background: 'var(--surface)',
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'linear-gradient(135deg, #4F46E5, #6366F1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontWeight: 700, fontSize: 11,
              }}>
                {getInitials(profile?.first_name, profile?.last_name)}
              </div>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>
                  {displayName}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {profile?.designation || 'New Joiner'}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
