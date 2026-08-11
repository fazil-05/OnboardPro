'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import {
  Users, UserPlus, Clock, Calendar, AlertTriangle,
  BookOpen, FileText, CheckSquare, TrendingUp, Award,
  ArrowRight, Eye, RefreshCw, Loader2,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { formatDate, getStatusColor, getStatusLabel } from '@/lib/utils';
import type { EmployeeProfile, AdminDashboardStats } from '@/types';

const JOINING_CHART_DATA = [
  { month: 'Mar', joiners: 12 },
  { month: 'Apr', joiners: 18 },
  { month: 'May', joiners: 15 },
  { month: 'Jun', joiners: 22 },
  { month: 'Jul', joiners: 28 },
  { month: 'Aug', joiners: 35 },
];

const COMPLETION_DATA = [
  { name: 'Profile', value: 88, color: '#6366f1' },
  { name: 'Documents', value: 74, color: '#8b5cf6' },
  { name: 'Training', value: 61, color: '#f59e0b' },
  { name: 'Policies', value: 82, color: '#10b981' },
  { name: 'Checklist', value: 55, color: '#f43f5e' },
];

function StatCard({
  icon, label, value, color, bg, trend, trendLabel, href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
  bg: string;
  trend?: number;
  trendLabel?: string;
  href?: string;
}) {
  const content = (
    <div className="stat-card" style={{ cursor: href ? 'pointer' : 'default' }}>
      <div className="stat-card-icon" style={{ background: bg, color }}>
        {icon}
      </div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-label">{label}</div>
      {trend !== undefined && (
        <div className={`stat-card-trend ${trend >= 0 ? 'up' : 'down'}`}>
          <TrendingUp style={{ width: 12, height: 12 }} />
          <span>{Math.abs(trend)}% {trendLabel}</span>
        </div>
      )}
    </div>
  );

  if (href) return <Link href={href} style={{ textDecoration: 'none' }}>{content}</Link>;
  return content;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [recentJoiners, setRecentJoiners] = useState<EmployeeProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    const supabase = createClient();

    const today = new Date().toISOString().split('T')[0];
    const weekFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const monthFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // Fetch all profiles
    const { data: allProfiles } = await supabase
      .from('employee_profiles')
      .select('*, department:departments(name), office:offices(name)')
      .order('created_at', { ascending: false });

    const profiles = allProfiles || [];

    const statsData: AdminDashboardStats = {
      totalJoiners: profiles.length,
      joiningToday: profiles.filter((p) => p.joining_date === today).length,
      joiningThisWeek: profiles.filter((p) => p.joining_date && p.joining_date >= today && p.joining_date <= weekFromNow).length,
      joiningThisMonth: profiles.filter((p) => p.joining_date && p.joining_date >= today && p.joining_date <= monthFromNow).length,
      preJoiningPending: profiles.filter((p) => ['invited', 'profile_pending', 'pre_onboarding'].includes(p.employee_status)).length,
      onboardingInProgress: profiles.filter((p) => p.employee_status === 'onboarding').length,
      trainingPending: profiles.filter((p) => p.employee_status === 'training_pending').length,
      trainingCompleted: profiles.filter((p) => p.training_completed).length,
      documentsPending: profiles.filter((p) => p.employee_status === 'documents_pending').length,
      documentsVerified: profiles.filter((p) => p.documents_completed).length,
      fullyOnboarded: profiles.filter((p) => p.employee_status === 'completed' || p.employee_status === 'active').length,
      overdueTasks: 0,
      averageCompletionRate: profiles.length > 0
        ? Math.round(profiles.reduce((acc, p) => acc + (p.onboarding_completion || 0), 0) / profiles.length)
        : 0,
    };

    setStats(statsData);
    setRecentJoiners(profiles.slice(0, 8) as EmployeeProfile[]);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useRealtimeTables(['employee_profiles', 'employee_documents'], fetchData, 'admin-dash');

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
      </div>
    );
  }

  const dateStr = formatDate(new Date(), 'EEEE, MMMM d, yyyy');

  return (
    <div>
      {/* Page header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <p style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500, marginBottom: 4 }}>
            {dateStr}
          </p>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">
            {stats?.joiningToday
              ? `🎉 ${stats.joiningToday} new joiner${stats.joiningToday > 1 ? 's' : ''} joining today!`
              : 'Monitor onboarding progress across your organization'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleRefresh} className="btn btn-secondary" disabled={refreshing}>
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link href="/admin/employees/new" className="btn btn-primary">
            <UserPlus className="w-4 h-4" />
            Add New Joiner
          </Link>
        </div>
      </div>

      {/* Stats grid */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <StatCard
          icon={<Users className="w-5 h-5" />}
          label="Total Employees"
          value={stats?.totalJoiners || 0}
          color="#6366f1" bg="#eef2ff"
          trend={12} trendLabel="this month"
          href="/admin/employees"
        />
        <StatCard
          icon={<Clock className="w-5 h-5" />}
          label="Joining Today"
          value={stats?.joiningToday || 0}
          color="#f43f5e" bg="#fff1f2"
          href="/admin/employees?filter=today"
        />
        <StatCard
          icon={<Calendar className="w-5 h-5" />}
          label="Joining This Week"
          value={stats?.joiningThisWeek || 0}
          color="#f59e0b" bg="#fffbeb"
          href="/admin/employees?filter=week"
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5" />}
          label="Pre-Joining Pending"
          value={stats?.preJoiningPending || 0}
          color="#ef4444" bg="#fef2f2"
          href="/admin/employees?status=pre_onboarding"
        />
        <StatCard
          icon={<BookOpen className="w-5 h-5" />}
          label="Training Pending"
          value={stats?.trainingPending || 0}
          color="#8b5cf6" bg="#f5f3ff"
          href="/admin/training"
        />
        <StatCard
          icon={<FileText className="w-5 h-5" />}
          label="Documents Pending"
          value={stats?.documentsPending || 0}
          color="#3b82f6" bg="#eff6ff"
          href="/admin/documents"
        />
        <StatCard
          icon={<CheckSquare className="w-5 h-5" />}
          label="Fully Onboarded"
          value={stats?.fullyOnboarded || 0}
          color="#10b981" bg="#f0fdf4"
          trend={8} trendLabel="this month"
        />
        <StatCard
          icon={<Award className="w-5 h-5" />}
          label="Avg. Completion"
          value={`${stats?.averageCompletionRate || 0}%`}
          color="#f59e0b" bg="#fffbeb"
        />
      </div>

      {/* Charts row */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Joiners trend */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>New Joiners Trend</h3>
              <p style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>Monthly new joiners over time</p>
            </div>
          </div>
          <div className="card-body" style={{ padding: '16px 24px' }}>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={JOINING_CHART_DATA}>
                <defs>
                  <linearGradient id="joinerGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}
                  labelStyle={{ fontWeight: 700 }}
                />
                <Area
                  type="monotone"
                  dataKey="joiners"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fill="url(#joinerGrad)"
                  dot={{ fill: '#6366f1', strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Completion breakdown */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Onboarding Completion</h3>
              <p style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>Average completion per category</p>
            </div>
          </div>
          <div className="card-body" style={{ padding: '16px 24px' }}>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={COMPLETION_DATA} layout="vertical" barSize={16}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={70} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}
                  formatter={(v) => [`${v}%`, 'Completion']}
                />
                <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                  {COMPLETION_DATA.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent joiners table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Recent & Upcoming Joiners</h3>
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>New joiners sorted by joining date</p>
          </div>
          <Link href="/admin/employees" className="btn btn-secondary btn-sm">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {recentJoiners.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Users className="w-8 h-8" />
            </div>
            <h3>No employees yet</h3>
            <p>Create your first new joiner to get started with onboarding.</p>
            <Link href="/admin/employees/new" className="btn btn-primary">
              <UserPlus className="w-4 h-4" />
              Add New Joiner
            </Link>
          </div>
        ) : (
          <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Employee ID</th>
                  <th>Department</th>
                  <th>Joining Date</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentJoiners.map((emp) => (
                  <tr key={emp.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 36, height: 36,
                          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                          borderRadius: '50%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: 'white', fontWeight: 700, fontSize: 13, flexShrink: 0,
                        }}>
                          {(emp.first_name?.[0] || '?').toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: '#0f172a', fontSize: 14 }}>
                            {emp.first_name} {emp.last_name}
                          </div>
                          <div style={{ fontSize: 12, color: '#64748b' }}>{emp.designation || 'N/A'}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: '#64748b', fontSize: 13 }}>{emp.employee_id || '—'}</td>
                    <td style={{ fontSize: 13, color: '#64748b' }}>
                      {(emp.department as { name?: string })?.name || '—'}
                    </td>
                    <td style={{ fontSize: 13, color: '#64748b' }}>
                      {emp.joining_date ? formatDate(emp.joining_date) : '—'}
                    </td>
                    <td>
                      <span className={`badge ${getStatusColor(emp.employee_status)}`}>
                        {getStatusLabel(emp.employee_status)}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 100 }}>
                        <div className="progress-bar" style={{ flex: 1 }}>
                          <div
                            className={`progress-bar-fill ${emp.onboarding_completion >= 80 ? 'green' : emp.onboarding_completion >= 50 ? 'amber' : 'red'}`}
                            style={{ width: `${emp.onboarding_completion || 0}%` }}
                          />
                        </div>
                        <span style={{ fontSize: 12, color: '#64748b', width: 32, textAlign: 'right', fontWeight: 600 }}>
                          {emp.onboarding_completion || 0}%
                        </span>
                      </div>
                    </td>
                    <td>
                      <Link href={`/admin/employees/${emp.id}`} className="btn btn-ghost btn-sm">
                        <Eye className="w-4 h-4" />
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
