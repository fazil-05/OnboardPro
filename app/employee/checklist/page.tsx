'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import { CheckSquare, Square, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { ChecklistItem } from '@/types';

interface GroupedItems {
  category: string;
  items: ChecklistItem[];
}

export default function ChecklistPage() {
  const [grouped, setGrouped] = useState<GroupedItems[]>([]);
  const [completions, setCompletions] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [employeeId, setEmployeeId] = useState('');
  const [userId, setUserId] = useState('');
  const [stats, setStats] = useState({ done: 0, total: 0 });
  const [saving, setSaving] = useState<string | null>(null);

  const fetchChecklist = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    const { data: profile } = await supabase
      .from('employee_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single();
    if (!profile) return;
    setEmployeeId(profile.id);

    // Get employee's assigned checklist
    const { data: assignedChecklist } = await supabase
      .from('employee_checklists')
      .select('checklist_id')
      .eq('employee_id', profile.id)
      .single();

    if (!assignedChecklist) { setLoading(false); return; }

    const [{ data: items }, { data: completionsData }] = await Promise.all([
      supabase
        .from('checklist_items')
        .select('*')
        .eq('checklist_id', assignedChecklist.checklist_id)
        .order('category')
        .order('display_order'),
      supabase
        .from('checklist_completions')
        .select('*')
        .eq('employee_id', profile.id),
    ]);

    const checklist = (items as ChecklistItem[]) || [];
    const completionMap: Record<string, boolean> = {};
    (completionsData || []).forEach((c) => {
      completionMap[c.checklist_item_id] = c.completed;
    });

    // Group by category
    const groups = checklist.reduce((acc, item) => {
      const cat = item.category || 'General';
      const existing = acc.find((g) => g.category === cat);
      if (existing) { existing.items.push(item); }
      else { acc.push({ category: cat, items: [item] }); }
      return acc;
    }, [] as GroupedItems[]);

    setGrouped(groups);
    setCompletions(completionMap);
    setStats({
      done: Object.values(completionMap).filter(Boolean).length,
      total: checklist.length,
    });
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchChecklist();
  }, [fetchChecklist]);

  useRealtimeTables(['checklist_completions'], fetchChecklist, 'emp-check');

  const toggleItem = async (itemId: string) => {
    setSaving(itemId);
    const supabase = createClient();
    const newValue = !completions[itemId];

    await supabase.from('checklist_completions').upsert({
      employee_id: employeeId,
      checklist_item_id: itemId,
      completed: newValue,
      completed_at: newValue ? new Date().toISOString() : null,
    }, { onConflict: 'employee_id,checklist_item_id' });

    setCompletions((prev) => {
      const updated = { ...prev, [itemId]: newValue };
      setStats({
        done: Object.values(updated).filter(Boolean).length,
        total: Object.keys(updated).length,
      });
      return updated;
    });

    setSaving(null);

    // Log
    await supabase.from('audit_logs').insert({
      user_id: userId,
      action: newValue ? 'checklist_item_completed' : 'checklist_item_unchecked',
      entity_type: 'checklist_item',
      entity_id: itemId,
    });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
      </div>
    );
  }

  const percentage = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;
  const allDone = stats.done === stats.total && stats.total > 0;

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">Day-1 Checklist</h1>
        <p className="page-subtitle">Complete all items on your onboarding checklist</p>
      </div>

      {/* Progress overview */}
      <div className="card" style={{
        marginBottom: 24,
        background: allDone
          ? 'linear-gradient(135deg, #10b981, #059669)'
          : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
        border: 'none',
      }}>
        <div className="card-body" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'white' }}>
            <div>
              <div style={{ fontSize: 32, fontWeight: 900, marginBottom: 4 }}>{percentage}%</div>
              <div style={{ opacity: 0.85, fontSize: 15 }}>
                {stats.done} of {stats.total} items completed
              </div>
              {allDone && (
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
                  <CheckCircle2 className="w-5 h-5" /> All done! Great work! 🎉
                </div>
              )}
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 56, fontWeight: 900, opacity: 0.15, lineHeight: 1 }}>✓</div>
            </div>
          </div>
          <div style={{ marginTop: 16, height: 8, background: 'rgba(255,255,255,0.2)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${percentage}%`,
              background: 'rgba(255,255,255,0.8)', borderRadius: 99, transition: 'width 0.5s ease',
            }} />
          </div>
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <CheckSquare className="w-8 h-8" />
            </div>
            <h3>No checklist assigned</h3>
            <p>Your HR team will assign a checklist to you soon.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {grouped.map((group) => {
            const groupDone = group.items.filter((i) => completions[i.id]).length;
            return (
              <div key={group.category} className="card">
                <div className="card-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>{group.category}</h3>
                    <span style={{
                      background: groupDone === group.items.length ? '#f0fdf4' : '#f8fafc',
                      color: groupDone === group.items.length ? '#10b981' : '#64748b',
                      border: `1px solid ${groupDone === group.items.length ? '#bbf7d0' : '#e2e8f0'}`,
                      fontSize: 12, fontWeight: 700, padding: '2px 10px', borderRadius: 99,
                    }}>
                      {groupDone}/{group.items.length}
                    </span>
                  </div>
                </div>
                <div className="card-body" style={{ padding: '4px 24px' }}>
                  {group.items.map((item) => {
                    const isDone = completions[item.id] || false;
                    const isSaving = saving === item.id;
                    return (
                      <div key={item.id} className="checklist-item">
                        <button
                          onClick={() => toggleItem(item.id)}
                          disabled={isSaving}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0 }}
                        >
                          {isSaving ? (
                            <Loader2 className="w-5 h-5 animate-spin" style={{ color: '#6366f1' }} />
                          ) : isDone ? (
                            <CheckCircle2 className="w-5 h-5" style={{ color: '#10b981' }} />
                          ) : (
                            <div style={{
                              width: 20, height: 20, borderRadius: 5,
                              border: '2px solid #e2e8f0', background: 'white',
                              transition: 'all 0.15s',
                            }} />
                          )}
                        </button>
                        <div style={{ flex: 1 }}>
                          <div style={{
                            fontSize: 14, fontWeight: 600, color: isDone ? '#94a3b8' : '#0f172a',
                            textDecoration: isDone ? 'line-through' : 'none',
                            marginBottom: item.description ? 2 : 0,
                            transition: 'all 0.15s',
                          }}>
                            {item.title}
                            {item.is_mandatory && !isDone && (
                              <span style={{
                                marginLeft: 8, fontSize: 10, fontWeight: 700, color: '#ef4444',
                                background: '#fef2f2', padding: '1px 6px', borderRadius: 99,
                              }}>REQUIRED</span>
                            )}
                          </div>
                          {item.description && (
                            <div style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.5 }}>
                              {item.description}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
