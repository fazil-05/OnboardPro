'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ClipboardList, CheckCircle2, Clock, Loader2, AlertCircle } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { Task } from '@/types';

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('employee_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();
      if (!profile) return;

      const { data } = await supabase
        .from('tasks')
        .select('*')
        .eq('employee_id', profile.id)
        .order('due_date', { ascending: true });

      setTasks((data as Task[]) || []);
      setLoading(false);
    };
    fetchTasks();
  }, []);

  const toggleTask = async (taskId: string, currentStatus: string) => {
    const supabase = createClient();
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';

    await supabase.from('tasks').update({
      status: newStatus,
      completed_at: newStatus === 'completed' ? new Date().toISOString() : null,
    }).eq('id', taskId);

    setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, status: newStatus as Task['status'] } : t));
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">My Tasks</h1>
        <p className="page-subtitle">Tasks assigned to you during your onboarding period</p>
      </div>

      <div className="card">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><ClipboardList className="w-8 h-8" /></div>
            <h3>No pending tasks</h3>
            <p>Your HR team or manager will assign specific onboarding tasks here.</p>
          </div>
        ) : (
          <div className="card-body" style={{ padding: '8px 24px' }}>
            {tasks.map((task, idx) => {
              const isDone = task.status === 'completed';
              return (
                <div key={task.id} style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '14px 0', borderBottom: idx < tasks.length - 1 ? '1px solid #f8fafc' : 'none',
                }}>
                  <button
                    onClick={() => toggleTask(task.id, task.status)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5" style={{ color: '#10b981' }} />
                    ) : (
                      <div style={{
                        width: 20, height: 20, borderRadius: 5, border: '2px solid #cbd5e1', background: 'white',
                      }} />
                    )}
                  </button>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: 14, fontWeight: 600, color: isDone ? '#94a3b8' : '#0f172a',
                      textDecoration: isDone ? 'line-through' : 'none',
                    }}>
                      {task.title}
                    </div>
                    {task.description && (
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{task.description}</div>
                    )}
                  </div>
                  {task.due_date && (
                    <span style={{ fontSize: 12, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock className="w-3 h-3" /> Due {formatDate(task.due_date)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
