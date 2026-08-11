'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import {
  BookOpen, CheckCircle2, Clock, Loader2,
  AlertCircle, Filter, TrendingUp, Users
} from 'lucide-react';
import { getInitials, getStatusColor, getStatusLabel, calculateProgressColor } from '@/lib/utils';
import type { TrainingAssignment, EmployeeProfile } from '@/types';

type TrainingRow = TrainingAssignment & {
  employee: EmployeeProfile;
  training: { title: string; duration_minutes: number };
};

export default function MentorTrainingPage() {
  const [assignments, setAssignments] = useState<TrainingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const fetchTrainingData = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profiles } = await supabase
      .from('employee_profiles')
      .select('id, first_name, last_name, employee_id, designation')
      .eq('mentor_id', user.id);

    if (!profiles || profiles.length === 0) {
      setAssignments([]);
      setLoading(false);
      return;
    }

    const empIds = profiles.map(p => p.id);
    const { data } = await supabase
      .from('training_assignments')
      .select(`*, training:training_modules(title, duration_minutes), employee:employee_profiles(first_name, last_name, employee_id, designation)`)
      .in('employee_id', empIds)
      .order('created_at', { ascending: false });

    setAssignments((data as unknown as TrainingRow[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchTrainingData(); }, [fetchTrainingData]);
  useRealtimeTables(['training_assignments'], fetchTrainingData, 'mentor-training');

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <div style={{ textAlign: 'center' }}>
        <Loader2 size={32} style={{ color: '#10b981', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
        <p style={{ color: '#94a3b8', fontSize: 14 }}>Loading training data…</p>
      </div>
    </div>
  );

  const statusFilters = [
    { key: 'all', label: 'All Modules', count: assignments.length },
    { key: 'completed', label: 'Completed', count: assignments.filter(a => a.status === 'completed').length },
    { key: 'in_progress', label: 'In Progress', count: assignments.filter(a => a.status === 'in_progress').length },
    { key: 'not_started', label: 'Not Started', count: assignments.filter(a => a.status === 'not_started').length },
    { key: 'overdue', label: 'Overdue', count: assignments.filter(a => a.status === 'overdue').length },
  ];

  const filtered = statusFilter === 'all' ? assignments : assignments.filter(a => a.status === statusFilter);

  // Summary stats
  const totalCompleted = assignments.filter(a => a.status === 'completed').length;
  const totalOverdue = assignments.filter(a => a.status === 'overdue').length;
  const avgProgress = assignments.length
    ? Math.round(assignments.reduce((acc, a) => acc + (a.progress || 0), 0) / assignments.length)
    : 0;

  // Group by employee for summary
  const byEmployee = assignments.reduce((acc, a) => {
    const key = a.employee?.first_name + ' ' + (a.employee?.last_name || '');
    if (!acc[key]) acc[key] = [];
    acc[key].push(a);
    return acc;
  }, {} as Record<string, TrainingRow[]>);

  return (
    <div style={{ maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(99,102,241,0.3)',
          }}>
            <BookOpen size={20} style={{ color: 'white' }} />
          </div>
          <div>
            <h1 className="page-title">Training Progress</h1>
            <p className="page-subtitle">Track course completions and assessment scores of your mentees</p>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      {assignments.length > 0 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: 14,
          marginBottom: 24,
        }}>
          {[
            { label: 'Total Modules', value: assignments.length, icon: BookOpen, color: '#6366f1', bg: '#eef2ff', border: '#c7d2fe' },
            { label: 'Completed', value: totalCompleted, icon: CheckCircle2, color: '#10b981', bg: '#f0fdf4', border: '#bbf7d0' },
            { label: 'Avg Progress', value: `${avgProgress}%`, icon: TrendingUp, color: '#3b82f6', bg: '#eff6ff', border: '#bfdbfe' },
            { label: 'Overdue', value: totalOverdue, icon: AlertCircle, color: '#ef4444', bg: '#fef2f2', border: '#fecaca' },
          ].map(s => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="stat-card" style={{ background: s.bg, border: `1px solid ${s.border}`, padding: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 8,
                    background: s.color + '20',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon size={18} style={{ color: s.color }} />
                  </div>
                </div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', lineHeight: 1, marginBottom: 3 }}>{s.value}</div>
                <div style={{ fontSize: 12, color: s.color, fontWeight: 600 }}>{s.label}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Filter tabs */}
      {assignments.length > 0 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          <Filter size={14} style={{ color: '#94a3b8' }} />
          {statusFilters.map(f => (
            <button
              key={f.key}
              onClick={() => setStatusFilter(f.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '6px 13px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                cursor: 'pointer', border: '1px solid',
                transition: 'all 0.15s',
                background: statusFilter === f.key ? '#6366f1' : 'white',
                color: statusFilter === f.key ? 'white' : '#64748b',
                borderColor: statusFilter === f.key ? '#6366f1' : '#e2e8f0',
              }}
            >
              {f.label}
              {f.count > 0 && (
                <span style={{
                  background: statusFilter === f.key ? 'rgba(255,255,255,0.2)' : '#f1f5f9',
                  color: statusFilter === f.key ? 'white' : '#64748b',
                  borderRadius: 99, fontSize: 11, fontWeight: 700,
                  padding: '1px 7px',
                }}>{f.count}</span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Main table */}
      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon" style={{ background: '#eef2ff', color: '#6366f1' }}>
              <BookOpen size={28} />
            </div>
            <h3>{assignments.length === 0 ? 'No training records found' : 'No modules in this category'}</h3>
            <p>{assignments.length === 0
              ? 'Training activity will show here once your mentees start modules.'
              : 'Try selecting a different filter above.'
            }</p>
          </div>
        ) : (
          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Mentee</th>
                  <th>Training Module</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Progress</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => {
                  const progress = a.progress || 0;
                  const progColor = calculateProgressColor(progress);
                  const isComplete = a.status === 'completed';
                  const isOverdue = a.status === 'overdue';

                  return (
                    <tr key={a.id} style={{ background: isOverdue ? '#fff5f5' : undefined }}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 34, height: 34, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #10b981, #059669)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'white', fontWeight: 700, fontSize: 12,
                            flexShrink: 0,
                          }}>
                            {getInitials(a.employee?.first_name, a.employee?.last_name)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>
                              {a.employee?.first_name} {a.employee?.last_name || ''}
                            </div>
                            <div style={{ fontSize: 11, color: '#94a3b8' }}>{a.employee?.designation || 'New Joiner'}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{
                            width: 30, height: 30, borderRadius: 7,
                            background: isComplete ? '#dcfce7' : '#eef2ff',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            flexShrink: 0,
                          }}>
                            <BookOpen size={13} style={{ color: isComplete ? '#10b981' : '#6366f1' }} />
                          </div>
                          <span style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{a.training?.title || '—'}</span>
                        </div>
                      </td>
                      <td style={{ fontSize: 12, color: '#64748b' }}>
                        {a.training?.duration_minutes
                          ? `${Math.round(a.training.duration_minutes / 60)}h ${a.training.duration_minutes % 60}m`
                          : '—'
                        }
                      </td>
                      <td>
                        <span className={`badge ${getStatusColor(a.status)}`}>
                          {isOverdue && <AlertCircle size={11} style={{ marginRight: 3 }} />}
                          {isComplete && <CheckCircle2 size={11} style={{ marginRight: 3 }} />}
                          {getStatusLabel(a.status)}
                        </span>
                      </td>
                      <td style={{ minWidth: 160 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ flex: 1 }}>
                            <div className="progress-bar" style={{ height: 7 }}>
                              <div
                                className="progress-bar-fill"
                                style={{
                                  width: `${progress}%`,
                                  background: isComplete
                                    ? 'linear-gradient(90deg, #10b981, #059669)'
                                    : isOverdue
                                    ? 'linear-gradient(90deg, #ef4444, #dc2626)'
                                    : `linear-gradient(90deg, ${progColor}, ${progColor}cc)`,
                                  transition: 'width 0.5s ease',
                                }}
                              />
                            </div>
                          </div>
                          <span style={{
                            fontSize: 12, fontWeight: 700, minWidth: 36, textAlign: 'right',
                            color: isComplete ? '#10b981' : isOverdue ? '#ef4444' : progColor,
                          }}>{progress}%</span>
                        </div>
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
