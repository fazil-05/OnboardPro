'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { BookOpen, Plus, Eye, Edit, Users, Clock, CheckCircle2, Loader2, Search, Filter } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { TrainingModule } from '@/types';

export default function AdminTrainingPage() {
  const [modules, setModules] = useState<TrainingModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetch = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('training_modules')
        .select('*')
        .order('order_index');
      setModules((data as TrainingModule[]) || []);
      setLoading(false);
    };
    fetch();
  }, []);

  const filtered = modules.filter((m) =>
    !search || m.title.toLowerCase().includes(search.toLowerCase()) || m.category?.toLowerCase().includes(search.toLowerCase())
  );

  const published = modules.filter((m) => m.status === 'published').length;
  const mandatory = modules.filter((m) => m.is_mandatory).length;

  const TYPE_ICONS: Record<string, string> = {
    video: '🎬', pdf: '📄', text: '📝', quiz: '❓', presentation: '📊', external_url: '🔗',
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 className="page-title">Training Management</h1>
          <p className="page-subtitle">{published} published • {mandatory} mandatory modules</p>
        </div>
        <Link href="/admin/training/new" className="btn btn-primary">
          <Plus className="w-4 h-4" /> New Module
        </Link>
      </div>

      <div className="stats-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Modules', value: modules.length, color: '#6366f1', bg: '#eef2ff' },
          { label: 'Published', value: published, color: '#10b981', bg: '#f0fdf4' },
          { label: 'Mandatory', value: mandatory, color: '#f43f5e', bg: '#fff1f2' },
          { label: 'Draft', value: modules.filter((m) => m.status === 'draft').length, color: '#94a3b8', bg: '#f8fafc' },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <div className="stat-card-icon" style={{ background: s.bg, color: s.color }}>
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="stat-card-value" style={{ fontSize: 28 }}>{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-body" style={{ padding: 16 }}>
          <div className="search-bar">
            <Search style={{ width: 16, height: 16 }} />
            <input type="text" className="input" placeholder="Search training modules..." value={search}
              onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><BookOpen className="w-8 h-8" /></div>
            <h3>No training modules</h3>
            <p>Create your first training module to get started.</p>
            <Link href="/admin/training/new" className="btn btn-primary"><Plus className="w-4 h-4" /> Create Module</Link>
          </div>
        ) : (
          <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>Module</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Mandatory</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{m.title}</div>
                      <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                        {m.description?.slice(0, 60)}{(m.description?.length || 0) > 60 ? '...' : ''}
                      </div>
                    </td>
                    <td style={{ fontSize: 13, color: '#64748b' }}>{m.category || '—'}</td>
                    <td><span style={{ fontSize: 16 }}>{TYPE_ICONS[m.content_type] || '📋'}</span> <span style={{ fontSize: 13, color: '#64748b' }}>{m.content_type}</span></td>
                    <td style={{ fontSize: 13, color: '#64748b' }}><Clock className="w-3 h-3" style={{ display: 'inline', marginRight: 4 }} />{m.duration_minutes}m</td>
                    <td>
                      <span className={`badge ${m.status === 'published' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-700 border-gray-200'}`}>
                        {m.status}
                      </span>
                    </td>
                    <td>
                      {m.is_mandatory ? (
                        <CheckCircle2 className="w-4 h-4" style={{ color: '#10b981' }} />
                      ) : (
                        <span style={{ fontSize: 12, color: '#94a3b8' }}>Optional</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Link href={`/admin/training/${m.id}`} className="btn btn-ghost btn-sm btn-icon"><Eye className="w-4 h-4" /></Link>
                        <Link href={`/admin/training/${m.id}/edit`} className="btn btn-ghost btn-sm btn-icon"><Edit className="w-4 h-4" /></Link>
                      </div>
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
