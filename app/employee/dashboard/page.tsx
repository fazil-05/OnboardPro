'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import {
  Calendar, Building2, User, Briefcase, UserCheck, MapPin,
  BookOpen, FileText, CheckSquare, AlertTriangle, ArrowRight,
  Clock, CheckCircle2, Circle, PlayCircle, Loader2, Bell,
  ClipboardList, Package,
} from 'lucide-react';
import { formatDate, daysUntilJoining } from '@/lib/utils';
import type { EmployeeProfile, TrainingAssignment, Notification, Announcement } from '@/types';

function ProgressSection({ label, value, icon, href }: { label: string; value: number; icon: React.ReactNode; href: string }) {
  const color = value >= 100 ? '#10b981' : value >= 60 ? '#6366f1' : value >= 30 ? '#f59e0b' : '#ef4444';
  return (
    <Link href={href} style={{ textDecoration: 'none' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '12px 0', borderBottom: '1px solid #f1f5f9',
        cursor: 'pointer',
        transition: 'all 0.15s',
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 9,
          background: value >= 100 ? '#f0fdf4' : '#f8fafc',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: value >= 100 ? '#10b981' : '#94a3b8',
          flexShrink: 0,
        }}>
          {value >= 100 ? <CheckCircle2 className="w-5 h-5" /> : icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{label}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color }}>
              {value >= 100 ? '✓ Done' : `${value}%`}
            </span>
          </div>
          <div style={{ height: 5, background: '#e2e8f0', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${value}%`, background: color, borderRadius: 99, transition: 'width 0.5s ease' }} />
          </div>
        </div>
        <ArrowRight style={{ width: 14, height: 14, color: '#cbd5e1', flexShrink: 0 }} />
      </div>
    </Link>
  );
}

export default function EmployeeDashboard() {
  const [profile, setProfile] = useState<EmployeeProfile | null>(null);
  const [trainings, setTrainings] = useState<TrainingAssignment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingDocs, setPendingDocs] = useState(0);
  const [pendingChecklist, setPendingChecklist] = useState({ done: 0, total: 0 });

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [{ data: profileData }, { data: trainingData }, { data: notifData }, { data: announceData }] = await Promise.all([
        supabase.from('employee_profiles').select(`
          *,
          department:departments(name, color),
          office:offices(name, city),
          mentor:users!employee_profiles_mentor_id_fkey(first_name, last_name),
          manager:users!employee_profiles_manager_id_fkey(first_name, last_name)
        `).eq('user_id', user.id).single(),
        supabase.from('training_assignments').select(`
          *, training:training_modules(id, title, content_type, duration_minutes, is_mandatory)
        `).eq('employee_id', (await supabase.from('employee_profiles').select('id').eq('user_id', user.id).single()).data?.id || '').order('status'),
        supabase.from('notifications').select('*').eq('user_id', user.id).eq('is_read', false).order('created_at', { ascending: false }).limit(5),
        supabase.from('announcements').select('*').lte('published_at', new Date().toISOString()).order('is_pinned', { ascending: false }).order('published_at', { ascending: false }).limit(3),
      ]);

      if (profileData) {
        setProfile(profileData as EmployeeProfile);

        // Docs pending
        const { count: pendingCount } = await supabase
          .from('employee_documents')
          .select('id', { count: 'exact', head: true })
          .eq('employee_id', profileData.id)
          .in('status', ['pending', 'rejected']);
        setPendingDocs(pendingCount || 0);

        // Checklist progress
        const { data: clItems } = await supabase.from('checklist_completions')
          .select('completed')
          .eq('employee_id', profileData.id);
        if (clItems) {
          setPendingChecklist({
            done: clItems.filter((i) => i.completed).length,
            total: clItems.length,
          });
        }
      }

      setTrainings((trainingData as TrainingAssignment[]) || []);
      setNotifications((notifData as Notification[]) || []);
      setAnnouncements((announceData as Announcement[]) || []);
      setLoading(false);
    };

    fetchData();
  }, []);

  const refreshData = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profileData } = await supabase
      .from('employee_profiles')
      .select(`*, department:departments(name), office:offices(name)`)
      .eq('user_id', user.id)
      .single();

    if (!profileData) return;
    setProfile(profileData as EmployeeProfile);

    const [{ data: trainingData }, { data: notifData }, { data: announceData }] = await Promise.all([
      supabase.from('training_assignments').select(`*, training:training_modules(*)`).eq('employee_id', profileData.id),
      supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5),
      supabase.from('announcements').select('*').order('is_pinned', { ascending: false }).limit(5),
    ]);

    setTrainings((trainingData as TrainingAssignment[]) || []);
    setNotifications((notifData as Notification[]) || []);
    setAnnouncements((announceData as Announcement[]) || []);
  }, []);

  useRealtimeTables(['employee_profiles', 'training_assignments', 'employee_documents', 'checklist_completions', 'notifications', 'announcements'], refreshData, 'emp-dash');

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
      </div>
    );
  }

  const daysLeft = profile?.joining_date ? daysUntilJoining(profile.joining_date) : null;
  const joiningDate = profile?.joining_date ? formatDate(profile.joining_date, 'dd MMMM yyyy') : null;
  const completedTraining = trainings.filter((t) => t.status === 'completed').length;
  const inProgressTraining = trainings.find((t) => t.status === 'in_progress');
  const notStartedTrainings = trainings.filter((t) => t.status === 'not_started').slice(0, 3);
  const displayName = profile?.preferred_name || profile?.first_name || 'Employee';

  // Pending actions
  const pendingActions = [
    ...(profile?.profile_completed ? [] : [{ label: 'Complete your profile', href: '/employee/profile', icon: <User className="w-4 h-4" /> }]),
    ...(pendingDocs > 0 ? [{ label: `Upload ${pendingDocs} pending document${pendingDocs > 1 ? 's' : ''}`, href: '/employee/documents', icon: <FileText className="w-4 h-4" /> }] : []),
    ...(trainings.some((t) => t.status === 'not_started') ? [{ label: 'Start mandatory training', href: '/employee/training', icon: <BookOpen className="w-4 h-4" /> }] : []),
    ...(pendingChecklist.total > pendingChecklist.done ? [{ label: `Complete Day-1 checklist (${pendingChecklist.done}/${pendingChecklist.total})`, href: '/employee/checklist', icon: <CheckSquare className="w-4 h-4" /> }] : []),
  ];

  return (
    <div>
      {/* Welcome banner */}
      <div className="welcome-banner" style={{ marginBottom: 24 }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 800, color: 'white', marginBottom: 4 }}>
                Welcome, {displayName} 👋
              </h1>
              <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 15 }}>
                {daysLeft !== null && daysLeft > 0
                  ? `${daysLeft} day${daysLeft !== 1 ? 's' : ''} to go before joining`
                  : daysLeft === 0
                    ? '🎉 Today is your joining day! Welcome aboard!'
                    : 'Your onboarding journey is in progress'}
              </p>

              {joiningDate && (
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  background: 'rgba(255,255,255,0.15)', borderRadius: 8,
                  padding: '6px 14px', marginTop: 12, fontSize: 14,
                  color: 'white', border: '1px solid rgba(255,255,255,0.2)',
                }}>
                  <Calendar className="w-4 h-4" />
                  Joining: {joiningDate}
                  {daysLeft !== null && daysLeft > 0 && (
                    <span style={{
                      background: 'rgba(255,255,255,0.2)', borderRadius: 99,
                      padding: '1px 8px', fontSize: 12, fontWeight: 700,
                    }}>
                      {daysLeft} days
                    </span>
                  )}
                </div>
              )}
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 90, height: 90,
                background: 'rgba(255,255,255,0.1)',
                border: '3px solid rgba(255,255,255,0.3)',
                borderRadius: '50%',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                backdropFilter: 'blur(8px)',
              }}>
                <span style={{ fontSize: 28, fontWeight: 900, color: 'white', lineHeight: 1 }}>
                  {profile?.onboarding_completion || 0}%
                </span>
              </div>
              <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 6, fontWeight: 600 }}>
                Complete
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Joining info + Quick actions */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Joining info */}
        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>Joining Information</h3>
          </div>
          <div className="card-body" style={{ padding: '16px 20px' }}>
            {[
              { icon: <Briefcase className="w-4 h-4" />, label: 'Designation', value: profile?.designation || '—' },
              { icon: <Building2 className="w-4 h-4" />, label: 'Department', value: (profile?.department as { name?: string })?.name || '—' },
              { icon: <MapPin className="w-4 h-4" />, label: 'Office', value: (profile?.office as { name?: string })?.name || '—' },
              { icon: <User className="w-4 h-4" />, label: 'Reporting Manager', value: profile?.manager ? `${(profile.manager as { first_name?: string })?.first_name} ${(profile.manager as { last_name?: string })?.last_name || ''}` : '—' },
              { icon: <UserCheck className="w-4 h-4" />, label: 'Mentor', value: profile?.mentor ? `${(profile.mentor as { first_name?: string })?.first_name} ${(profile.mentor as { last_name?: string })?.last_name || ''}` : 'Not assigned' },
              { icon: <Calendar className="w-4 h-4" />, label: 'Joining Date', value: profile?.joining_date ? formatDate(profile.joining_date) : '—' },
            ].map((item) => (
              <div key={item.label} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px 0', borderBottom: '1px solid #f8fafc',
              }}>
                <div style={{ color: '#94a3b8', flexShrink: 0 }}>{item.icon}</div>
                <span style={{ fontSize: 13, color: '#64748b', width: 140, flexShrink: 0 }}>{item.label}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', flex: 1 }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Onboarding progress breakdown */}
        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>Onboarding Progress</h3>
            <span style={{ fontSize: 22, fontWeight: 800, color: '#6366f1' }}>
              {profile?.onboarding_completion || 0}%
            </span>
          </div>
          <div className="card-body" style={{ padding: '8px 20px' }}>
            <ProgressSection label="My Profile" value={profile?.profile_completed ? 100 : 30} icon={<User className="w-4 h-4" />} href="/employee/profile" />
            <ProgressSection label="Documents" value={pendingDocs === 0 && profile?.documents_completed ? 100 : Math.max(0, 100 - pendingDocs * 20)} icon={<FileText className="w-4 h-4" />} href="/employee/documents" />
            <ProgressSection label="Training" value={trainings.length > 0 ? Math.round((completedTraining / trainings.length) * 100) : 0} icon={<BookOpen className="w-4 h-4" />} href="/employee/training" />
            <ProgressSection label="Policies" value={profile?.policies_completed ? 100 : 0} icon={<ClipboardList className="w-4 h-4" />} href="/employee/policies" />
            <ProgressSection
              label="Day-1 Checklist"
              value={pendingChecklist.total > 0 ? Math.round((pendingChecklist.done / pendingChecklist.total) * 100) : 0}
              icon={<CheckSquare className="w-4 h-4" />}
              href="/employee/checklist"
            />
          </div>
        </div>
      </div>

      {/* Pending actions */}
      {pendingActions.length > 0 && (
        <div className="card" style={{ marginBottom: 24, border: '1px solid #fef3c7' }}>
          <div className="card-header" style={{ background: '#fffbeb' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle className="w-5 h-5" style={{ color: '#f59e0b' }} />
              <h3 style={{ fontWeight: 700, fontSize: 15, color: '#92400e' }}>
                {pendingActions.length} Pending Action{pendingActions.length > 1 ? 's' : ''}
              </h3>
            </div>
          </div>
          <div className="card-body" style={{ padding: '8px 20px' }}>
            {pendingActions.map((action, i) => (
              <Link key={i} href={action.href} style={{ textDecoration: 'none' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 0', borderBottom: i < pendingActions.length - 1 ? '1px solid #fef3c7' : 'none',
                }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 7,
                    background: '#fef3c7', color: '#f59e0b',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    {action.icon}
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#0f172a', flex: 1 }}>
                    {action.label}
                  </span>
                  <ArrowRight className="w-4 h-4" style={{ color: '#f59e0b' }} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Training progress + Announcements */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Training */}
        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>My Training</h3>
            <Link href="/employee/training" className="btn btn-ghost btn-sm">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="card-body" style={{ padding: '8px 20px' }}>
            {trainings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 0', color: '#94a3b8', fontSize: 14 }}>
                No training assigned yet
              </div>
            ) : (
              <>
                {inProgressTraining && (
                  <div style={{
                    background: '#eef2ff', borderRadius: 10, padding: '12px 14px', marginBottom: 12,
                    border: '1px solid #e0e7ff',
                  }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#6366f1', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      ▶ In Progress
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a', marginBottom: 6 }}>
                      {(inProgressTraining.training as { title?: string })?.title}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, height: 5, background: '#e0e7ff', borderRadius: 99, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${inProgressTraining.progress}%`, background: '#6366f1', borderRadius: 99 }} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#6366f1' }}>{inProgressTraining.progress}%</span>
                    </div>
                    <Link href={`/employee/training/${inProgressTraining.training_id}`} className="btn btn-primary btn-sm" style={{ marginTop: 10, width: '100%', justifyContent: 'center' }}>
                      Continue Learning
                    </Link>
                  </div>
                )}

                {trainings.slice(0, 4).map((t) => (
                  <div key={t.id} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 0', borderBottom: '1px solid #f8fafc',
                  }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: 7, flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: t.status === 'completed' ? '#f0fdf4' : t.status === 'in_progress' ? '#eef2ff' : '#f8fafc',
                      color: t.status === 'completed' ? '#10b981' : t.status === 'in_progress' ? '#6366f1' : '#94a3b8',
                    }}>
                      {t.status === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : t.status === 'in_progress' ? <PlayCircle className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: 13, fontWeight: 500, color: '#0f172a',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}>
                        {(t.training as { title?: string })?.title}
                      </div>
                    </div>
                    <span style={{
                      fontSize: 11, fontWeight: 600,
                      color: t.status === 'completed' ? '#10b981' : t.status === 'in_progress' ? '#6366f1' : '#94a3b8',
                    }}>
                      {t.status === 'completed' ? 'Done' : t.status === 'in_progress' ? `${t.progress}%` : 'Start'}
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Announcements */}
        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>Announcements</h3>
          </div>
          <div className="card-body" style={{ padding: '8px 20px' }}>
            {announcements.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 0', color: '#94a3b8', fontSize: 14 }}>
                No announcements yet
              </div>
            ) : (
              announcements.map((ann, i) => (
                <div key={ann.id} style={{
                  padding: '12px 0', borderBottom: i < announcements.length - 1 ? '1px solid #f8fafc' : 'none',
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 4 }}>
                    {ann.is_pinned && (
                      <span style={{
                        background: '#fef3c7', color: '#d97706', fontSize: 10, fontWeight: 700,
                        padding: '1px 6px', borderRadius: 4, flexShrink: 0, marginTop: 2,
                      }}>
                        PINNED
                      </span>
                    )}
                    <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', lineHeight: 1.4 }}>
                      {ann.title}
                    </h4>
                  </div>
                  <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.6 }}>
                    {ann.content.slice(0, 150)}{ann.content.length > 150 ? '...' : ''}
                  </p>
                  <span style={{ fontSize: 11, color: '#94a3b8', marginTop: 4, display: 'block' }}>
                    {formatDate(ann.published_at, 'dd MMM')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick access */}
      <div className="card">
        <div className="card-header">
          <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>Quick Access</h3>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 12 }}>
            {[
              { href: '/employee/documents', icon: <FileText className="w-6 h-6" />, label: 'Documents', color: '#6366f1', bg: '#eef2ff' },
              { href: '/employee/training', icon: <BookOpen className="w-6 h-6" />, label: 'Training', color: '#8b5cf6', bg: '#f5f3ff' },
              { href: '/employee/checklist', icon: <CheckSquare className="w-6 h-6" />, label: 'Checklist', color: '#10b981', bg: '#f0fdf4' },
              { href: '/employee/office', icon: <Building2 className="w-6 h-6" />, label: 'Office', color: '#f59e0b', bg: '#fffbeb' },
              { href: '/employee/digital-id', icon: <User className="w-6 h-6" />, label: 'Digital ID', color: '#f43f5e', bg: '#fff1f2' },
              { href: '/employee/policies', icon: <ClipboardList className="w-6 h-6" />, label: 'Policies', color: '#3b82f6', bg: '#eff6ff' },
              { href: '/employee/onboarding-kit', icon: <Package className="w-6 h-6" />, label: 'Kit', color: '#14b8a6', bg: '#f0fdfa' },
              { href: '/employee/support', icon: <Bell className="w-6 h-6" />, label: 'Support', color: '#94a3b8', bg: '#f8fafc' },
            ].map((item) => (
              <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }}>
                <div style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  gap: 8, padding: '16px 8px',
                  background: item.bg, borderRadius: 12, border: `1px solid ${item.bg}`,
                  cursor: 'pointer', transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; (e.currentTarget as HTMLDivElement).style.transform = 'none'; }}
                >
                  <div style={{ color: item.color }}>{item.icon}</div>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#0f172a', textAlign: 'center' }}>{item.label}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
