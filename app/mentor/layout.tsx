'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import { LayoutDashboard, Users, BookOpen, LogOut, Menu, X, Award } from 'lucide-react';
import { getInitials } from '@/lib/utils';
import type { User } from '@/types';

const navItems = [
  { href: '/mentor/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/mentor/mentees', icon: Users, label: 'My Mentees' },
  { href: '/mentor/training', icon: BookOpen, label: 'Training Progress' },
];

export default function MentorLayout({ children }: { children: React.ReactNode }) {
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
  useRealtimeTables(['users', 'employee_profiles'], fetchUserData, 'mentor-layout');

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
            background: 'linear-gradient(135deg, #059669, #10B981)',
            boxShadow: '0 4px 12px rgba(16,185,129,0.30)',
          }}>
            <Award size={16} style={{ color: 'white' }} />
          </div>
          <div className="sidebar-logo-text">
            <strong>OnboardPro</strong>
            <span>Mentor Portal</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Navigation</div>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-item ${isActive(item.href) ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
              style={isActive(item.href) ? {
                background: '#ECFDF5',
                color: '#059669',
                borderColor: 'rgba(5,150,105,0.15)',
              } : {}}
            >
              {isActive(item.href) && (
                <span style={{
                  position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
                  width: 3, height: 18, background: '#059669', borderRadius: '0 3px 3px 0',
                }} />
              )}
              <item.icon size={15} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Mentor role badge */}
        <div style={{ padding: '0 10px 10px' }}>
          <div style={{
            background: '#ECFDF5',
            border: '1px solid #BBF7D0',
            borderRadius: 9,
            padding: '10px 12px',
            display: 'flex', alignItems: 'center', gap: 9,
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: 7,
              background: '#D1FAE5',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Users size={13} style={{ color: '#059669' }} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#059669', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Mentor</div>
              <div style={{ fontSize: 11, color: '#6EE7B7' }}>Guiding new joiners</div>
            </div>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'linear-gradient(135deg, #059669, #10B981)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 700, fontSize: 12, flexShrink: 0,
              boxShadow: '0 2px 8px rgba(16,185,129,0.28)',
            }}>
              {getInitials(user?.first_name, user?.last_name)}
            </div>
            <div className="sidebar-user-info">
              <strong>{user?.first_name} {user?.last_name}</strong>
              <span>Mentor</span>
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
              background: '#ECFDF5', border: '1px solid #BBF7D0',
              borderRadius: 99, padding: '4px 11px',
              fontSize: 12, fontWeight: 600, color: '#059669',
            }}>
              <Award size={12} />
              <span>Mentor</span>
            </div>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'linear-gradient(135deg, #059669, #10B981)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 700, fontSize: 12,
              boxShadow: '0 2px 8px rgba(16,185,129,0.28)',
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
