'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import { LayoutDashboard, Building, Settings, ShieldCheck, LogOut, Menu, X, Zap } from 'lucide-react';
import { getInitials } from '@/lib/utils';
import type { User } from '@/types';

const navItems = [
  { href: '/super-admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/super-admin/branding', icon: Settings, label: 'Branding & Settings' },
  { href: '/super-admin/organizations', icon: Building, label: 'Departments & Offices' },
];

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const fetchUserData = useCallback(async () => {
    const supabase = createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) { router.push('/login'); return; }
    const { data: userData } = await supabase.from('users').select('*').eq('id', authUser.id).single();
    if (userData) setUser(userData);
  }, [router]);

  useEffect(() => { fetchUserData(); }, [fetchUserData]);
  useRealtimeTables(['users', 'company_settings'], fetchUserData, 'super-layout');

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');

  return (
    <div className="app-layout">
      {sidebarOpen && (
        <div className="sidebar-overlay open" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon" style={{
            background: 'linear-gradient(135deg, #7C3AED, #A855F7)',
            boxShadow: '0 4px 12px rgba(124,58,237,0.30)',
          }}>
            <Zap size={16} style={{ color: 'white' }} />
          </div>
          <div className="sidebar-logo-text">
            <strong>OnboardPro</strong>
            <span>Super Admin</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Master Control</div>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-item ${isActive(item.href) ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
              style={isActive(item.href) ? {
                background: '#F5F3FF',
                color: '#7C3AED',
                borderColor: 'rgba(124,58,237,0.12)',
              } : {}}
            >
              {isActive(item.href) && (
                <span style={{
                  position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
                  width: 3, height: 18, background: '#7C3AED', borderRadius: '0 3px 3px 0',
                }} />
              )}
              <item.icon size={15} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Super admin badge */}
        <div style={{ padding: '0 10px 10px' }}>
          <div style={{
            background: '#F5F3FF',
            border: '1px solid #DDD6FE',
            borderRadius: 9,
            padding: '10px 12px',
            display: 'flex', alignItems: 'center', gap: 9,
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: 7,
              background: '#EDE9FE',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <ShieldCheck size={13} style={{ color: '#7C3AED' }} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#7C3AED', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Super Admin</div>
              <div style={{ fontSize: 11, color: '#A78BFA' }}>Full system access</div>
            </div>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'linear-gradient(135deg, #7C3AED, #A855F7)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 700, fontSize: 12, flexShrink: 0,
              boxShadow: '0 2px 8px rgba(124,58,237,0.28)',
            }}>
              {getInitials(user?.first_name, user?.last_name)}
            </div>
            <div className="sidebar-user-info">
              <strong>{user?.first_name} {user?.last_name}</strong>
              <span>Super Admin</span>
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

      <div className="main-content">
        <header className="topbar">
          <button
            className="mobile-menu-btn btn btn-ghost btn-icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div style={{ flex: 1 }} />
          <div className="topbar-actions">
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: '#F5F3FF', border: '1px solid #DDD6FE',
              borderRadius: 99, padding: '4px 11px',
              fontSize: 12, fontWeight: 600, color: '#7C3AED',
            }}>
              <ShieldCheck size={12} />
              <span>Super Admin</span>
            </div>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'linear-gradient(135deg, #7C3AED, #A855F7)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 700, fontSize: 12,
              boxShadow: '0 2px 8px rgba(124,58,237,0.28)',
            }}>
              {getInitials(user?.first_name, user?.last_name)}
            </div>
          </div>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
