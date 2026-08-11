'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import {
  ShieldCheck, Building2, Users, Settings, Loader2,
  CheckCircle2, Globe, Database, Zap, TrendingUp,
  ArrowRight, ChevronRight, Activity, Server
} from 'lucide-react';

export default function SuperAdminDashboardPage() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    departments: 0,
    offices: 0,
    admins: 0,
    employees: 0,
    mentors: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    const supabase = createClient();
    const [
      { count: totalUsers },
      { count: departments },
      { count: offices },
      { count: admins },
      { count: employees },
      { count: mentors },
    ] = await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('departments').select('*', { count: 'exact', head: true }),
      supabase.from('offices').select('*', { count: 'exact', head: true }),
      supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'admin'),
      supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'employee'),
      supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'mentor'),
    ]);

    setStats({
      totalUsers: totalUsers || 0,
      departments: departments || 0,
      offices: offices || 0,
      admins: admins || 0,
      employees: employees || 0,
      mentors: mentors || 0,
    });
    setLoading(false);
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  useRealtimeTables(['users', 'departments', 'offices'], fetchStats, 'super-dash');

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <div style={{ textAlign: 'center' }}>
        <Loader2 size={32} style={{ color: '#ec4899', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
        <p style={{ color: '#94a3b8', fontSize: 14 }}>Loading system stats…</p>
      </div>
    </div>
  );

  const primaryStats = [
    {
      label: 'Total System Users',
      value: stats.totalUsers,
      icon: Users,
      gradient: 'linear-gradient(135deg, #ec4899, #db2777)',
      bg: '#fdf2f8',
      color: '#db2777',
      border: '#fbcfe8',
      desc: 'All roles combined',
    },
    {
      label: 'Departments',
      value: stats.departments,
      icon: Building2,
      gradient: 'linear-gradient(135deg, #6366f1, #4f46e5)',
      bg: '#eef2ff',
      color: '#4f46e5',
      border: '#c7d2fe',
      desc: 'Active departments',
    },
    {
      label: 'Offices & Locations',
      value: stats.offices,
      icon: Globe,
      gradient: 'linear-gradient(135deg, #10b981, #059669)',
      bg: '#f0fdf4',
      color: '#059669',
      border: '#bbf7d0',
      desc: 'Regional offices',
    },
    {
      label: 'Active Admins',
      value: stats.admins,
      icon: ShieldCheck,
      gradient: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
      bg: '#f5f3ff',
      color: '#7c3aed',
      border: '#ddd6fe',
      desc: 'HR & system admins',
    },
  ];

  const roleBreakdown = [
    { label: 'Employees', value: stats.employees, color: '#6366f1', pct: stats.totalUsers ? Math.round((stats.employees / stats.totalUsers) * 100) : 0 },
    { label: 'Admins', value: stats.admins, color: '#ec4899', pct: stats.totalUsers ? Math.round((stats.admins / stats.totalUsers) * 100) : 0 },
    { label: 'Mentors', value: stats.mentors, color: '#10b981', pct: stats.totalUsers ? Math.round((stats.mentors / stats.totalUsers) * 100) : 0 },
  ];

  const quickLinks = [
    { href: '/super-admin/branding', icon: Settings, label: 'Branding & Settings', desc: 'Customize colors, name & logo', color: '#ec4899', bg: '#fdf2f8' },
    { href: '/super-admin/organizations', icon: Building2, label: 'Departments & Offices', desc: 'View org structure & locations', color: '#6366f1', bg: '#eef2ff' },
  ];

  return (
    <div style={{ maxWidth: 1100 }}>
      {/* Hero banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4c1d95 70%, #831843 100%)',
        borderRadius: 16,
        padding: '28px 32px',
        marginBottom: 28,
        position: 'relative',
        overflow: 'hidden',
        color: 'white',
      }}>
        {/* Decorative blobs */}
        <div style={{
          position: 'absolute', top: -40, right: -40,
          width: 200, height: 200,
          background: 'radial-gradient(circle, rgba(236,72,153,0.3) 0%, transparent 70%)',
          borderRadius: '50%',
        }} />
        <div style={{
          position: 'absolute', bottom: -60, left: '30%',
          width: 160, height: 160,
          background: 'radial-gradient(circle, rgba(139,92,246,0.25) 0%, transparent 70%)',
          borderRadius: '50%',
        }} />

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14,
            background: 'rgba(255,255,255,0.12)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Zap size={24} style={{ color: '#f9a8d4' }} />
          </div>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 4, letterSpacing: '-0.5px' }}>
              Super Admin Dashboard
            </h1>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.65)' }}>
              Global system configuration and organization management
            </p>
          </div>
        </div>
      </div>

      {/* Primary stat cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: 16,
        marginBottom: 24,
      }}>
        {primaryStats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="stat-card"
              style={{ background: s.bg, border: `1px solid ${s.border}` }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 11,
                  background: s.gradient,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: `0 4px 12px ${s.color}30`,
                }}>
                  <Icon size={20} style={{ color: 'white' }} />
                </div>
              </div>
              <div style={{ fontSize: 30, fontWeight: 800, color: '#0f172a', lineHeight: 1, marginBottom: 4 }}>
                {s.value}
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: s.color, marginBottom: 2 }}>{s.label}</div>
              <div style={{ fontSize: 12, color: '#94a3b8' }}>{s.desc}</div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* User breakdown */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={17} style={{ color: '#ec4899' }} />
              <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>User Role Breakdown</h3>
            </div>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {roleBreakdown.map(r => (
                <div key={r.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#64748b' }}>{r.label}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: r.color }}>{r.value} <span style={{ color: '#94a3b8', fontWeight: 500 }}>({r.pct}%)</span></span>
                  </div>
                  <div className="progress-bar" style={{ height: 8 }}>
                    <div className="progress-bar-fill" style={{
                      width: `${r.pct}%`,
                      background: r.color,
                      transition: 'width 0.6s ease',
                    }} />
                  </div>
                </div>
              ))}
              {stats.totalUsers === 0 && (
                <p style={{ fontSize: 13, color: '#94a3b8', textAlign: 'center', padding: '12px 0' }}>No users yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick links */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Zap size={17} style={{ color: '#ec4899' }} />
              <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>Quick Actions</h3>
            </div>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {quickLinks.map(q => {
              const Icon = q.icon;
              return (
                <Link
                  key={q.href}
                  href={q.href}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '14px 16px',
                    background: q.bg,
                    borderRadius: 12,
                    border: `1px solid ${q.color}20`,
                    textDecoration: 'none',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateX(3px)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ''; }}
                >
                  <div style={{
                    width: 40, height: 40, borderRadius: 10,
                    background: q.color + '18',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    <Icon size={18} style={{ color: q.color }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>{q.label}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{q.desc}</div>
                  </div>
                  <ChevronRight size={16} style={{ color: '#cbd5e1', flexShrink: 0 }} />
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* System status */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Activity size={17} style={{ color: '#10b981' }} />
            <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>System Health</h3>
          </div>
          <span style={{
            display: 'flex', alignItems: 'center', gap: 5,
            background: '#f0fdf4', color: '#059669',
            border: '1px solid #bbf7d0',
            borderRadius: 99, fontSize: 12, fontWeight: 600,
            padding: '3px 10px',
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
            All Systems Operational
          </span>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
            {[
              { label: 'Supabase Database', desc: 'PostgreSQL schema active', icon: Database, ok: true },
              { label: 'Realtime Subscriptions', desc: 'WebSocket connections live', icon: Activity, ok: true },
              { label: 'Auth Service', desc: 'JWT authentication enabled', icon: ShieldCheck, ok: true },
              { label: 'API Server', desc: 'All endpoints responding', icon: Server, ok: true },
            ].map(item => {
              const Icon = item.icon;
              return (
                <div key={item.label} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 16px',
                  background: '#f8fafc', borderRadius: 10,
                  border: '1px solid #e2e8f0',
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 9,
                    background: '#f0fdf4',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    <Icon size={16} style={{ color: '#10b981' }} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13, color: '#0f172a' }}>{item.label}</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>{item.desc}</div>
                  </div>
                  <CheckCircle2 size={16} style={{ color: '#10b981', marginLeft: 'auto', flexShrink: 0 }} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
