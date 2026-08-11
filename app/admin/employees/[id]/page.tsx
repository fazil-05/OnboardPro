'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, User, FileText, BookOpen, CheckSquare, Loader2, Send, CheckCircle2 } from 'lucide-react';
import { formatDate, getInitials, getStatusColor, getStatusLabel } from '@/lib/utils';
import type { EmployeeProfile, EmployeeDocument, TrainingAssignment } from '@/types';

export default function AdminEmployeeDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [profile, setProfile] = useState<EmployeeProfile | null>(null);
  const [documents, setDocuments] = useState<EmployeeDocument[]>([]);
  const [trainings, setTrainings] = useState<TrainingAssignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      const supabase = createClient();
      const [{ data: p }, { data: d }, { data: t }] = await Promise.all([
        supabase.from('employee_profiles').select(`*, department:departments(name), office:offices(name), user:users(email)`).eq('id', id).single(),
        supabase.from('employee_documents').select('*').eq('employee_id', id),
        supabase.from('training_assignments').select(`*, training:training_modules(title)`).eq('employee_id', id),
      ]);

      setProfile(p as EmployeeProfile);
      setDocuments((d as EmployeeDocument[]) || []);
      setTrainings((t as TrainingAssignment[]) || []);
      setLoading(false);
    };
    fetchAll();
  }, [id]);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
    </div>
  );

  if (!profile) return <div className="card"><div className="empty-state"><h3>Employee not found</h3></div></div>;

  return (
    <div>
      <Link href="/admin/employees" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>
        <ArrowLeft className="w-4 h-4" /> Back to Employees
      </Link>

      <div className="card" style={{ marginBottom: 24, padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 800, fontSize: 22,
            }}>
              {getInitials(profile.first_name, profile.last_name)}
            </div>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 4 }}>
                {profile.first_name} {profile.last_name || ''}
              </h1>
              <p style={{ color: '#64748b', fontSize: 14 }}>
                {profile.designation} • {(profile.department as { name?: string })?.name || 'Department'}
              </p>
              <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
                <span className={`badge ${getStatusColor(profile.employee_status)}`}>
                  {getStatusLabel(profile.employee_status)}
                </span>
                <span style={{ fontSize: 13, color: '#94a3b8' }}>ID: {profile.employee_id || '—'}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: '#6366f1' }}>{profile.onboarding_completion}%</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>Onboarding Progress</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><h3 style={{ fontWeight: 700, fontSize: 15 }}>Required Documents</h3></div>
          <div className="card-body" style={{ padding: '4px 24px' }}>
            {documents.length === 0 ? <p style={{ color: '#94a3b8', padding: '16px 0' }}>No documents assigned</p> : (
              documents.map((d) => (
                <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f8fafc' }}>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{d.document_type_name}</span>
                  <span className={`badge ${getStatusColor(d.status)}`}>{getStatusLabel(d.status)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3 style={{ fontWeight: 700, fontSize: 15 }}>Training Assignments</h3></div>
          <div className="card-body" style={{ padding: '4px 24px' }}>
            {trainings.length === 0 ? <p style={{ color: '#94a3b8', padding: '16px 0' }}>No training assigned</p> : (
              trainings.map((t) => (
                <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f8fafc' }}>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{(t.training as { title?: string })?.title}</span>
                  <span className={`badge ${getStatusColor(t.status)}`}>{getStatusLabel(t.status)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
