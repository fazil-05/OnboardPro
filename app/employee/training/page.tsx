'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
  BookOpen, Clock, CheckCircle2, PlayCircle, Circle,
  Lock, ArrowRight, Award, Loader2, Filter,
} from 'lucide-react';
import type { TrainingAssignment } from '@/types';

const CONTENT_TYPE_ICONS: Record<string, string> = {
  video: '🎬',
  pdf: '📄',
  text: '📝',
  quiz: '❓',
  document: '📋',
  presentation: '📊',
  audio: '🎧',
  external_url: '🔗',
};

export default function TrainingPage() {
  const [assignments, setAssignments] = useState<TrainingAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [employeeId, setEmployeeId] = useState('');

  useEffect(() => {
    const fetchTraining = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('employee_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();
      if (!profile) return;
      setEmployeeId(profile.id);

      const { data } = await supabase
        .from('training_assignments')
        .select(`
          *,
          training:training_modules(*)
        `)
        .eq('employee_id', profile.id)
        .order('status');

      setAssignments((data as TrainingAssignment[]) || []);
      setLoading(false);
    };
    fetchTraining();
  }, []);

  const filtered = filter === 'all' ? assignments : assignments.filter((a) => a.status === filter);
  const completed = assignments.filter((a) => a.status === 'completed').length;
  const inProgress = assignments.filter((a) => a.status === 'in_progress').length;
  const notStarted = assignments.filter((a) => a.status === 'not_started').length;

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">My Training</h1>
        <p className="page-subtitle">Complete your assigned training modules to progress your onboarding</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Completed', value: completed, color: '#10b981', bg: '#f0fdf4', icon: <CheckCircle2 className="w-5 h-5" /> },
          { label: 'In Progress', value: inProgress, color: '#6366f1', bg: '#eef2ff', icon: <PlayCircle className="w-5 h-5" /> },
          { label: 'Not Started', value: notStarted, color: '#94a3b8', bg: '#f8fafc', icon: <Circle className="w-5 h-5" /> },
        ].map((s) => (
          <div key={s.label} style={{
            background: s.bg, borderRadius: 12, padding: '16px 20px',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <div style={{ color: s.color }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: 26, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Overall progress */}
      {assignments.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-body" style={{ padding: '16px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>Overall Training Progress</span>
              <span style={{ fontSize: 20, fontWeight: 800, color: '#6366f1' }}>
                {Math.round((completed / assignments.length) * 100)}%
              </span>
            </div>
            <div className="progress-bar" style={{ height: 10 }}>
              <div
                className="progress-bar-fill"
                style={{ width: `${Math.round((completed / assignments.length) * 100)}%` }}
              />
            </div>
            <p style={{ fontSize: 12, color: '#64748b', marginTop: 6 }}>
              {completed} of {assignments.length} training modules completed
            </p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {[
          { value: 'all', label: 'All' },
          { value: 'not_started', label: 'Not Started' },
          { value: 'in_progress', label: 'In Progress' },
          { value: 'completed', label: 'Completed' },
        ].map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            style={{
              padding: '6px 14px', borderRadius: 99, fontSize: 13, fontWeight: 600,
              border: '1px solid', cursor: 'pointer', transition: 'all 0.15s',
              borderColor: filter === f.value ? '#6366f1' : '#e2e8f0',
              background: filter === f.value ? '#eef2ff' : 'white',
              color: filter === f.value ? '#6366f1' : '#64748b',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Training list */}
      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <BookOpen className="w-8 h-8" />
            </div>
            <h3>No training in this category</h3>
            <p>Switch to a different filter to view your training modules.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((assignment, idx) => {
            const training = (assignment.training as any) || {};
            const isLocked = idx > 0 && assignments[idx - 1]?.status === 'not_started' && assignment.status === 'not_started';

            return (
              <div key={assignment.id} className="card" style={{
                opacity: isLocked ? 0.6 : 1,
                transition: 'box-shadow 0.15s',
              }}>
                <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
                  {/* Status icon */}
                  <div style={{
                    width: 52, height: 52, borderRadius: 14, flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
                    background: assignment.status === 'completed' ? '#f0fdf4' : assignment.status === 'in_progress' ? '#eef2ff' : '#f8fafc',
                  }}>
                    {CONTENT_TYPE_ICONS[(training?.content_type as string) || 'text']}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
                        {(training?.title as string) || 'Training Module'}
                      </h3>
                      {training?.is_mandatory && (
                        <span style={{
                          fontSize: 10, fontWeight: 700, color: '#ef4444',
                          background: '#fef2f2', padding: '2px 7px', borderRadius: 99, border: '1px solid #fecaca',
                        }}>
                          MANDATORY
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: 13, color: '#64748b', marginBottom: 8, lineHeight: 1.5 }}>
                      {(training?.description as string)?.slice(0, 120)}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 12, color: '#94a3b8' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock className="w-3 h-3" />
                        {training?.duration_minutes as number} min
                      </span>
                      <span style={{ textTransform: 'capitalize' }}>
                        {(training?.content_type as string)?.replace('_', ' ')}
                      </span>
                      {(training?.passing_score as number) > 0 && (
                        <span>Pass: {training?.passing_score as number}%</span>
                      )}
                    </div>

                    {/* Progress for in-progress */}
                    {assignment.status === 'in_progress' && (
                      <div style={{ marginTop: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12, color: '#64748b' }}>
                          <span>Progress</span>
                          <span style={{ fontWeight: 700, color: '#6366f1' }}>{assignment.progress}%</span>
                        </div>
                        <div className="progress-bar" style={{ height: 5 }}>
                          <div className="progress-bar-fill" style={{ width: `${assignment.progress}%` }} />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action button */}
                  <div style={{ flexShrink: 0 }}>
                    {assignment.status === 'completed' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                        <div style={{
                          width: 40, height: 40, borderRadius: '50%',
                          background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <CheckCircle2 className="w-5 h-5" style={{ color: '#10b981' }} />
                        </div>
                        <Link href={`/employee/training/${assignment.training_id}`} className="btn btn-ghost btn-sm">
                          Review
                        </Link>
                      </div>
                    ) : isLocked ? (
                      <div style={{ textAlign: 'center' }}>
                        <Lock className="w-5 h-5" style={{ color: '#cbd5e1', margin: '0 auto 4px' }} />
                        <span style={{ fontSize: 11, color: '#94a3b8' }}>Locked</span>
                      </div>
                    ) : (
                      <Link
                        href={`/employee/training/${assignment.training_id}`}
                        className="btn btn-primary"
                      >
                        {assignment.status === 'in_progress' ? (
                          <><PlayCircle className="w-4 h-4" /> Continue</>
                        ) : (
                          <><PlayCircle className="w-4 h-4" /> Start</>
                        )}
                      </Link>
                    )}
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
