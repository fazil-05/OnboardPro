'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Search, Phone, Mail, MapPin, Loader2, Users } from 'lucide-react';
import { getInitials } from '@/lib/utils';

interface DirectoryEntry {
  id: string;
  first_name: string;
  last_name?: string;
  designation?: string;
  mobile_number?: string;
  department?: { name: string; color?: string };
  office?: { name: string };
  user?: { email: string };
}

export default function DirectoryPage() {
  const [entries, setEntries] = useState<DirectoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchDirectory = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('employee_profiles')
        .select(`
          id, first_name, last_name, designation, mobile_number,
          department:departments(name, color),
          office:offices(name),
          user:users(email)
        `)
        .in('employee_status', ['active', 'onboarding', 'completed'])
        .order('first_name');

      setEntries((data as unknown as DirectoryEntry[]) || []);
      setLoading(false);
    };
    fetchDirectory();
  }, []);

  const filtered = entries.filter((e) =>
    !search ||
    `${e.first_name} ${e.last_name || ''}`.toLowerCase().includes(search.toLowerCase()) ||
    e.designation?.toLowerCase().includes(search.toLowerCase()) ||
    (e.department as { name?: string })?.name?.toLowerCase().includes(search.toLowerCase())
  );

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
        <h1 className="page-title">Employee Directory</h1>
        <p className="page-subtitle">{entries.length} colleagues in your organization</p>
      </div>

      <div className="search-bar card" style={{ padding: '14px 20px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
        <Search className="w-4 h-4" style={{ color: '#94a3b8' }} />
        <input
          type="text"
          placeholder="Search by name, designation, or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ border: 'none', outline: 'none', flex: 1, fontSize: 14, color: '#0f172a', background: 'transparent' }}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Users className="w-8 h-8" /></div>
            <h3>No employees found</h3>
            <p>Try a different search term.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {filtered.map((entry) => {
            const dept = entry.department as { name?: string; color?: string };
            const deptColor = dept?.color || '#6366f1';
            return (
              <div key={entry.id} className="card" style={{ padding: '20px', transition: 'box-shadow 0.15s' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = ''; (e.currentTarget as HTMLDivElement).style.transform = ''; }}
              >
                <div style={{ display: 'flex', gap: 14, marginBottom: 14 }}>
                  <div style={{
                    width: 52, height: 52, borderRadius: '50%', flexShrink: 0,
                    background: `linear-gradient(135deg, ${deptColor}, #8b5cf6)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontWeight: 800, fontSize: 18,
                  }}>
                    {getInitials(entry.first_name, entry.last_name)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: '#0f172a', fontSize: 15 }}>
                      {entry.first_name} {entry.last_name || ''}
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{entry.designation || '—'}</div>
                    {dept?.name && (
                      <span style={{
                        display: 'inline-block', marginTop: 4,
                        background: `${deptColor}18`, color: deptColor,
                        fontSize: 10, fontWeight: 700, padding: '1px 8px', borderRadius: 99,
                        border: `1px solid ${deptColor}30`,
                      }}>
                        {dept.name}
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, color: '#64748b' }}>
                  {(entry.user as { email?: string })?.email && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Mail className="w-3 h-3 flex-shrink-0" />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {(entry.user as { email?: string })?.email}
                      </span>
                    </div>
                  )}
                  {entry.mobile_number && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Phone className="w-3 h-3 flex-shrink-0" />
                      {entry.mobile_number}
                    </div>
                  )}
                  {(entry.office as { name?: string })?.name && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      {(entry.office as { name?: string })?.name}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
