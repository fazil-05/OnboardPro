'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { BarChart2, TrendingUp, Users, CheckCircle2, BookOpen, FileText, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#f43f5e', '#f59e0b', '#10b981', '#3b82f6'];

export default function AdminReportsPage() {
  const [stats, setStats] = useState({
    totalEmployees: 0, completed: 0, inProgress: 0, pending: 0,
    avgCompletion: 0, docsVerified: 0, trainingCompleted: 0,
  });
  const [loading, setLoading] = useState(true);
  const [deptData, setDeptData] = useState<{ name: string; count: number }[]>([]);
  const [statusData, setStatusData] = useState<{ name: string; value: number }[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const supabase = createClient();
      const { data: profiles } = await supabase
        .from('employee_profiles')
        .select('*, department:departments(name), employee_status, onboarding_completion, documents_completed, training_completed');

      const p = profiles || [];
      setStats({
        totalEmployees: p.length,
        completed: p.filter((x) => x.employee_status === 'completed' || x.employee_status === 'active').length,
        inProgress: p.filter((x) => x.employee_status === 'onboarding').length,
        pending: p.filter((x) => ['invited', 'profile_pending', 'pre_onboarding'].includes(x.employee_status)).length,
        avgCompletion: p.length > 0 ? Math.round(p.reduce((a, x) => a + (x.onboarding_completion || 0), 0) / p.length) : 0,
        docsVerified: p.filter((x) => x.documents_completed).length,
        trainingCompleted: p.filter((x) => x.training_completed).length,
      });

      // Dept breakdown
      const depts: Record<string, number> = {};
      p.forEach((x) => {
        const n = (x.department as { name?: string })?.name || 'Unknown';
        depts[n] = (depts[n] || 0) + 1;
      });
      setDeptData(Object.entries(depts).map(([name, count]) => ({ name, count })));

      // Status breakdown
      const statuses: Record<string, number> = {};
      p.forEach((x) => { statuses[x.employee_status] = (statuses[x.employee_status] || 0) + 1; });
      setStatusData(Object.entries(statuses).map(([name, value]) => ({ name: name.replace('_', ' '), value })));
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">Reports & Analytics</h1>
        <p className="page-subtitle">Overview of onboarding metrics and progress</p>
      </div>

      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Employees', value: stats.totalEmployees, icon: <Users className="w-5 h-5" />, color: '#6366f1', bg: '#eef2ff' },
          { label: 'Fully Onboarded', value: stats.completed, icon: <CheckCircle2 className="w-5 h-5" />, color: '#10b981', bg: '#f0fdf4' },
          { label: 'Avg Completion', value: `${stats.avgCompletion}%`, icon: <TrendingUp className="w-5 h-5" />, color: '#f59e0b', bg: '#fffbeb' },
          { label: 'Training Done', value: stats.trainingCompleted, icon: <BookOpen className="w-5 h-5" />, color: '#8b5cf6', bg: '#f5f3ff' },
          { label: 'Docs Verified', value: stats.docsVerified, icon: <FileText className="w-5 h-5" />, color: '#3b82f6', bg: '#eff6ff' },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <div className="stat-card-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div className="stat-card-value" style={{ fontSize: 28 }}>{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 700, fontSize: 15 }}>Employees by Department</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={deptData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 13 }} />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 700, fontSize: 15 }}>Status Distribution</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }: { name?: string; percent?: number }) => `${name || ''} ${((percent || 0) * 100).toFixed(0)}%`} labelLine={false}>
                  {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
