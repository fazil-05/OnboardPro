'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import {
  Users, CheckCircle2, Clock, Loader2, ArrowRight,
  TrendingUp, UserCheck, Target, ChevronRight, AlertCircle
} from 'lucide-react';
import { getInitials, getStatusColor, getStatusLabel, calculateProgressColor } from '@/lib/utils';
import type { EmployeeProfile } from '@/types';

export default function MentorDashboardPage() {
  const [mentees, setMentees] = useState<EmployeeProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMentees = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('employee_profiles')
      .select(`*, department:departments(name), office:offices(name), user:users(email)`)
      .eq('mentor_id', user.id);

    setMentees((data as EmployeeProfile[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchMentees(); }, [fetchMentees]);
  useRealtimeTables(['employee_profiles', 'training_assignments'], fetchMentees, 'mentor-dash');

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <div style={{ textAlign: 'center' }}>
        <Loader2 size={32} style={{ color: '#10b981', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
        <p style={{ color: '#94a3b8', fontSize: 14 }}>Loading your mentees…</p>
      </div>
    </div>
  );

  const completed = mentees.filter(m => m.onboarding_completion === 100).length;
  const inProgress = mentees.filter(m => (m.onboarding_completion || 0) < 100 && (m.onboarding_completion || 0) > 0).length;
  const notStarted = mentees.filter(m => !m.onboarding_completion || m.onboarding_completion === 0).length;
  const avgProgress = mentees.length
    ? Math.round(mentees.reduce((acc, m) => acc + (m.onboarding_completion || 0), 0) / mentees.length)
    : 0;

  const stats = [
    {
      label: 'Assigned Mentees',
      value: mentees.length,
      icon: Users,
      gradient: 'linear-gradient(135deg, #10b981, #059669)',
      bg: '#f0fdf4',
      color: '#059669',
      border: '#bbf7d0',
      desc: 'Total new joiners',
    },
    {
      label: 'Completed',
      value: completed,
      icon: CheckCircle2,
      gradient: 'linear-gradient(135deg, #6366f1, #4f46e5)',
      bg: '#eef2ff',
      color: '#4f46e5',
      border: '#c7d2fe',
      desc: '100% onboarding done',
    },
    {
      label: 'In Progress',
      value: inProgress,
      icon: Clock,
      gradient: 'linear-gradient(135deg, #f59e0b, #d97706)',
      bg: '#fffbeb',
      color: '#d97706',
      border: '#fde68a',
      desc: 'Actively onboarding',
    },
    {
      label: 'Avg Progress',
      value: `${avgProgress}%`,
      icon: TrendingUp,
      gradient: 'linear-gradient(135deg, #3b82f6, #2563eb)',
      bg: '#eff6ff',
      color: '#2563eb',
      border: '#bfdbfe',
      desc: 'Across all mentees',
    },
  ];

  return (
    <div style={{ maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: 'linear-gradient(135deg, #10b981, #059669)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(16,185,129,0.3)',
          }}>
            <UserCheck size={20} style={{ color: 'white' }} />
          </div>
          <div>
            <h1 className="page-title">Mentor Dashboard</h1>
            <p className="page-subtitle">Track and guide your assigned new joiners</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: 16,
        marginBottom: 28,
      }}>
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="stat-card"
              style={{ border: `1px solid ${s.border}`, background: s.bg }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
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

      {/* Mentees Table */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Users size={18} style={{ color: '#10b981' }} />
            <h3 style={{ fontWeight: 700, fontSize: 16, color: '#0f172a' }}>My Mentees</h3>
            {mentees.length > 0 && (
              <span style={{
                background: '#f0fdf4', color: '#059669', border: '1px solid #bbf7d0',
                borderRadius: 99, fontSize: 12, fontWeight: 700,
                padding: '2px 10px',
              }}>{mentees.length}</span>
            )}
          </div>
          {mentees.length > 0 && (
            <Link href="/mentor/mentees" style={{
              display: 'flex', alignItems: 'center', gap: 4,
              fontSize: 13, fontWeight: 600, color: '#10b981', textDecoration: 'none',
            }}>
              View All <ChevronRight size={14} />
            </Link>
          )}
        </div>

        {mentees.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon" style={{ background: '#f0fdf4', color: '#10b981' }}>
              <Users size={28} />
            </div>
            <h3>No mentees assigned yet</h3>
            <p>HR will assign new joiners to you as their onboarding begins. Check back soon!</p>
          </div>
        ) : (
          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Mentee</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Onboarding Progress</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {mentees.map((m) => {
                  const progress = m.onboarding_completion || 0;
                  const progColor = calculateProgressColor(progress);
                  return (
                    <tr key={m.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{
                            width: 38, height: 38, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #10b981, #059669)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'white', fontWeight: 700, fontSize: 13,
                            flexShrink: 0, boxShadow: '0 2px 6px rgba(16,185,129,0.3)',
                          }}>
                            {getInitials(m.first_name, m.last_name)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>
                              {m.first_name} {m.last_name || ''}
                            </div>
                            <div style={{ fontSize: 12, color: '#94a3b8' }}>{m.designation || 'New Joiner'}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontSize: 13, color: '#64748b' }}>
                        {(m.department as { name?: string })?.name || '—'}
                      </td>
                      <td>
                        <span className={`badge ${getStatusColor(m.employee_status)}`}>
                          {getStatusLabel(m.employee_status)}
                        </span>
                      </td>
                      <td style={{ minWidth: 180 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ flex: 1 }}>
                            <div className="progress-bar">
                              <div
                                className="progress-bar-fill"
                                style={{
                                  width: `${progress}%`,
                                  background: `linear-gradient(90deg, ${progColor}, ${progColor}cc)`,
                                }}
                              />
                            </div>
                          </div>
                          <span style={{
                            fontSize: 12, fontWeight: 700, minWidth: 36, textAlign: 'right',
                            color: progColor,
                          }}>{progress}%</span>
                        </div>
                      </td>
                      <td>
                        {progress < 100 && (
                          <div style={{
                            display: 'flex', alignItems: 'center', gap: 4,
                            fontSize: 12, color: '#94a3b8',
                          }}>
                            {notStarted > 0 && progress === 0 && (
                              <span style={{ color: '#f59e0b', display: 'flex', alignItems: 'center', gap: 3 }}>
                                <AlertCircle size={13} /> Needs attention
                              </span>
                            )}
                          </div>
                        )}
                        {progress === 100 && (
                          <CheckCircle2 size={16} style={{ color: '#10b981' }} />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
