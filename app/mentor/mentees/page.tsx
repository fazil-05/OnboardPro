'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import {
  Users, Calendar, Building2, Loader2, CheckCircle2,
  Clock, AlertCircle, Target, TrendingUp
} from 'lucide-react';
import { formatDate, getInitials, getStatusColor, getStatusLabel, calculateProgressColor } from '@/lib/utils';
import type { EmployeeProfile } from '@/types';

export default function MentorMenteesPage() {
  const [mentees, setMentees] = useState<EmployeeProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'in_progress' | 'completed' | 'not_started'>('all');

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
  useRealtimeTables(['employee_profiles'], fetchMentees, 'mentor-mentees');

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <div style={{ textAlign: 'center' }}>
        <Loader2 size={32} style={{ color: '#10b981', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
        <p style={{ color: '#94a3b8', fontSize: 14 }}>Loading mentees…</p>
      </div>
    </div>
  );

  const filters = [
    { key: 'all', label: 'All', count: mentees.length },
    { key: 'in_progress', label: 'In Progress', count: mentees.filter(m => (m.onboarding_completion || 0) > 0 && (m.onboarding_completion || 0) < 100).length },
    { key: 'completed', label: 'Completed', count: mentees.filter(m => m.onboarding_completion === 100).length },
    { key: 'not_started', label: 'Not Started', count: mentees.filter(m => !m.onboarding_completion || m.onboarding_completion === 0).length },
  ] as const;

  const filtered = filter === 'all' ? mentees
    : filter === 'completed' ? mentees.filter(m => m.onboarding_completion === 100)
    : filter === 'in_progress' ? mentees.filter(m => (m.onboarding_completion || 0) > 0 && (m.onboarding_completion || 0) < 100)
    : mentees.filter(m => !m.onboarding_completion || m.onboarding_completion === 0);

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
            <Users size={20} style={{ color: 'white' }} />
          </div>
          <div>
            <h1 className="page-title">My Assigned Mentees</h1>
            <p className="page-subtitle">Support and guide new team members through their onboarding journey</p>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      {mentees.length > 0 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {filters.map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '7px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                cursor: 'pointer', border: '1px solid',
                transition: 'all 0.15s',
                background: filter === f.key ? '#10b981' : 'white',
                color: filter === f.key ? 'white' : '#64748b',
                borderColor: filter === f.key ? '#10b981' : '#e2e8f0',
              }}
            >
              {f.label}
              <span style={{
                background: filter === f.key ? 'rgba(255,255,255,0.2)' : '#f1f5f9',
                color: filter === f.key ? 'white' : '#64748b',
                borderRadius: 99, fontSize: 11, fontWeight: 700,
                padding: '1px 7px', minWidth: 22, textAlign: 'center',
              }}>{f.count}</span>
            </button>
          ))}
        </div>
      )}

      {/* Mentee Cards */}
      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon" style={{ background: '#f0fdf4', color: '#10b981' }}>
              <Users size={28} />
            </div>
            <h3>{mentees.length === 0 ? 'No mentees assigned yet' : 'No mentees in this category'}</h3>
            <p>{mentees.length === 0
              ? 'You will see new joiners listed here once assigned by the HR team.'
              : 'Try selecting a different filter above.'
            }</p>
          </div>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: 20,
        }}>
          {filtered.map((m) => {
            const progress = m.onboarding_completion || 0;
            const progColor = calculateProgressColor(progress);
            const isComplete = progress === 100;
            const isNotStarted = progress === 0;

            return (
              <div
                key={m.id}
                className="card"
                style={{
                  padding: 0,
                  overflow: 'hidden',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  cursor: 'default',
                  border: isComplete ? '1px solid #bbf7d0' : '1px solid #e2e8f0',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.10)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.transform = '';
                  (e.currentTarget as HTMLElement).style.boxShadow = '';
                }}
              >
                {/* Card top accent */}
                <div style={{
                  height: 4,
                  background: isComplete
                    ? 'linear-gradient(90deg, #10b981, #059669)'
                    : isNotStarted
                    ? 'linear-gradient(90deg, #e2e8f0, #cbd5e1)'
                    : `linear-gradient(90deg, ${progColor}, ${progColor}99)`,
                }} />

                <div style={{ padding: 20 }}>
                  {/* Header row */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 16 }}>
                    <div style={{
                      width: 52, height: 52, borderRadius: '50%',
                      background: 'linear-gradient(135deg, #10b981, #059669)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white', fontWeight: 800, fontSize: 18,
                      flexShrink: 0, boxShadow: '0 4px 12px rgba(16,185,129,0.3)',
                    }}>
                      {getInitials(m.first_name, m.last_name)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>
                        {m.first_name} {m.last_name || ''}
                      </h3>
                      <div style={{ fontSize: 13, color: '#64748b', marginBottom: 6 }}>{m.designation || 'New Joiner'}</div>
                      <span className={`badge ${getStatusColor(m.employee_status)}`}>
                        {getStatusLabel(m.employee_status)}
                      </span>
                    </div>
                    {isComplete && (
                      <div title="Onboarding Complete" style={{
                        width: 32, height: 32, borderRadius: '50%',
                        background: '#f0fdf4', border: '1px solid #bbf7d0',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                      }}>
                        <CheckCircle2 size={16} style={{ color: '#10b981' }} />
                      </div>
                    )}
                    {isNotStarted && (
                      <div title="Not started yet" style={{
                        width: 32, height: 32, borderRadius: '50%',
                        background: '#fffbeb', border: '1px solid #fde68a',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                      }}>
                        <AlertCircle size={16} style={{ color: '#f59e0b' }} />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div style={{
                    background: '#f8fafc', borderRadius: 8, padding: '12px 14px',
                    fontSize: 13, color: '#64748b',
                    display: 'flex', flexDirection: 'column', gap: 8,
                    marginBottom: 16,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Building2 size={14} style={{ color: '#94a3b8', flexShrink: 0 }} />
                      <span style={{ fontWeight: 500 }}>
                        {(m.department as { name?: string })?.name || '—'}
                        {(m.office as { name?: string })?.name && ` • ${(m.office as { name?: string })?.name}`}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Calendar size={14} style={{ color: '#94a3b8', flexShrink: 0 }} />
                      <span>Joined: {m.joining_date ? formatDate(m.joining_date) : '—'}</span>
                    </div>
                  </div>

                  {/* Progress */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>Onboarding Progress</span>
                      <span style={{ fontSize: 13, fontWeight: 800, color: progColor }}>{progress}%</span>
                    </div>
                    <div className="progress-bar" style={{ height: 8 }}>
                      <div
                        className="progress-bar-fill"
                        style={{
                          width: `${progress}%`,
                          background: isComplete
                            ? 'linear-gradient(90deg, #10b981, #059669)'
                            : `linear-gradient(90deg, ${progColor}, ${progColor}cc)`,
                          transition: 'width 0.6s ease',
                        }}
                      />
                    </div>
                    <div style={{ marginTop: 8, fontSize: 11, color: '#94a3b8' }}>
                      {isComplete ? '🎉 Onboarding complete!' : isNotStarted ? 'Onboarding not yet started' : `${100 - progress}% remaining`}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
