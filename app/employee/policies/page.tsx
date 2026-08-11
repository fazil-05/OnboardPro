'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { FileCheck, Eye, CheckCircle2, Loader2, Clock } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { Policy, PolicyAcknowledgement } from '@/types';

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<(Policy & { acknowledged: boolean })[]>([]);
  const [loading, setLoading] = useState(true);
  const [employeeId, setEmployeeId] = useState('');
  const [acknowledging, setAcknowledging] = useState<string | null>(null);

  useEffect(() => {
    const fetchPolicies = async () => {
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

      const [{ data: policiesData }, { data: acksData }] = await Promise.all([
        supabase.from('policies').select('*').lte('published_at', new Date().toISOString()).order('category').order('published_at', { ascending: false }),
        supabase.from('policy_acknowledgements').select('policy_id').eq('employee_id', profile.id),
      ]);

      const acknowledgedIds = new Set((acksData || []).map((a: { policy_id: string }) => a.policy_id));
      setPolicies((policiesData || []).map((p: Policy) => ({ ...p, acknowledged: acknowledgedIds.has(p.id) })));
      setLoading(false);
    };
    fetchPolicies();
  }, []);

  const acknowledgePolicy = async (policyId: string) => {
    setAcknowledging(policyId);
    const supabase = createClient();
    await supabase.from('policy_acknowledgements').upsert({
      employee_id: employeeId,
      policy_id: policyId,
      acknowledged_at: new Date().toISOString(),
    }, { onConflict: 'employee_id,policy_id' });

    setPolicies((prev) => prev.map((p) => p.id === policyId ? { ...p, acknowledged: true } : p));
    setAcknowledging(null);
  };

  const byCategory = policies.reduce((acc, p) => {
    if (!acc[p.category]) acc[p.category] = [];
    acc[p.category].push(p);
    return acc;
  }, {} as Record<string, typeof policies>);

  const totalAcknowledged = policies.filter((p) => p.acknowledged).length;
  const total = policies.length;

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
        <h1 className="page-title">Company Policies</h1>
        <p className="page-subtitle">Read and acknowledge all company policies</p>
      </div>

      {total > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-body" style={{ padding: '16px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14, fontWeight: 600 }}>
              <span>Policies Acknowledged</span>
              <span style={{ color: totalAcknowledged === total ? '#10b981' : '#6366f1' }}>
                {totalAcknowledged}/{total}
              </span>
            </div>
            <div className="progress-bar">
              <div className={`progress-bar-fill ${totalAcknowledged === total ? 'green' : ''}`}
                style={{ width: `${total > 0 ? (totalAcknowledged / total) * 100 : 0}%` }} />
            </div>
          </div>
        </div>
      )}

      {Object.entries(byCategory).map(([category, catPolicies]) => (
        <div key={category} className="card" style={{ marginBottom: 16 }}>
          <div className="card-header">
            <h3 style={{ fontWeight: 700, fontSize: 15 }}>{category}</h3>
            <span style={{
              fontSize: 12, fontWeight: 700,
              color: catPolicies.every((p) => p.acknowledged) ? '#10b981' : '#6366f1',
            }}>
              {catPolicies.filter((p) => p.acknowledged).length}/{catPolicies.length} done
            </span>
          </div>
          <div className="card-body" style={{ padding: '4px 24px' }}>
            {catPolicies.map((policy) => (
              <div key={policy.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 0', borderBottom: '1px solid #f8fafc',
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 9, flexShrink: 0,
                  background: policy.acknowledged ? '#f0fdf4' : '#f8fafc',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {policy.acknowledged
                    ? <CheckCircle2 className="w-5 h-5" style={{ color: '#10b981' }} />
                    : <FileCheck className="w-5 h-5" style={{ color: '#94a3b8' }} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#0f172a', marginBottom: 2 }}>
                    {policy.title}
                    {policy.is_mandatory && !policy.acknowledged && (
                      <span style={{ marginLeft: 6, fontSize: 10, color: '#ef4444', background: '#fef2f2', padding: '1px 6px', borderRadius: 99 }}>REQUIRED</span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>
                    v{policy.version} • Published {formatDate(policy.published_at)}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  {policy.file_url && (
                    <a href={policy.file_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                      <Eye className="w-3 h-3" /> View
                    </a>
                  )}
                  {!policy.acknowledged && (
                    <button
                      onClick={() => acknowledgePolicy(policy.id)}
                      disabled={acknowledging === policy.id}
                      className="btn btn-primary btn-sm"
                    >
                      {acknowledging === policy.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {total === 0 && (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><FileCheck className="w-8 h-8" /></div>
            <h3>No policies yet</h3>
            <p>Company policies will be available here once published by HR.</p>
          </div>
        </div>
      )}
    </div>
  );
}
