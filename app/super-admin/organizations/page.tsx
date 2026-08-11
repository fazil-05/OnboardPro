'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import { Building2, Globe, Loader2, MapPin, Users, Hash, ChevronDown, ChevronRight } from 'lucide-react';
import type { Department, Office } from '@/types';

export default function SuperAdminOrganizationsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [offices, setOffices] = useState<Office[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedDept, setExpandedDept] = useState<string | null>(null);

  const fetchOrgs = useCallback(async () => {
    const supabase = createClient();
    const [{ data: d }, { data: o }] = await Promise.all([
      supabase.from('departments').select('*').order('name'),
      supabase.from('offices').select('*').order('name'),
    ]);
    setDepartments(d || []);
    setOffices(o || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchOrgs(); }, [fetchOrgs]);
  useRealtimeTables(['departments', 'offices'], fetchOrgs, 'super-orgs');

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <div style={{ textAlign: 'center' }}>
        <Loader2 size={32} style={{ color: '#ec4899', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
        <p style={{ color: '#94a3b8', fontSize: 14 }}>Loading organization data…</p>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(99,102,241,0.3)',
          }}>
            <Building2 size={20} style={{ color: 'white' }} />
          </div>
          <div>
            <h1 className="page-title">Departments & Offices</h1>
            <p className="page-subtitle">View organization structure, regional offices, and department setup</p>
          </div>
        </div>
      </div>

      {/* Summary chips */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: '#eef2ff', border: '1px solid #c7d2fe',
          borderRadius: 10, padding: '10px 16px',
        }}>
          <Building2 size={16} style={{ color: '#6366f1' }} />
          <span style={{ fontSize: 14, fontWeight: 700, color: '#4f46e5' }}>{departments.length}</span>
          <span style={{ fontSize: 13, color: '#6366f1' }}>Departments</span>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: '#f0fdf4', border: '1px solid #bbf7d0',
          borderRadius: 10, padding: '10px 16px',
        }}>
          <Globe size={16} style={{ color: '#10b981' }} />
          <span style={{ fontSize: 14, fontWeight: 700, color: '#059669' }}>{offices.length}</span>
          <span style={{ fontSize: 13, color: '#10b981' }}>Office Locations</span>
        </div>
      </div>

      <div className="grid-2">
        {/* Departments */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Building2 size={17} style={{ color: '#6366f1' }} />
              <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>
                Departments
              </h3>
              <span style={{
                background: '#eef2ff', color: '#4f46e5',
                border: '1px solid #c7d2fe',
                borderRadius: 99, fontSize: 12, fontWeight: 700,
                padding: '2px 9px',
              }}>{departments.length}</span>
            </div>
          </div>

          {departments.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 24px' }}>
              <div className="empty-state-icon" style={{ background: '#eef2ff', color: '#6366f1' }}>
                <Building2 size={24} />
              </div>
              <h3 style={{ fontSize: 15 }}>No departments yet</h3>
              <p style={{ fontSize: 13 }}>Departments will appear here once added.</p>
            </div>
          ) : (
            <div style={{ padding: '8px 0' }}>
              {departments.map((dept, idx) => {
                const isExpanded = expandedDept === dept.id;
                return (
                  <div
                    key={dept.id}
                    style={{
                      borderBottom: idx < departments.length - 1 ? '1px solid #f1f5f9' : 'none',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex', alignItems: 'center', gap: 12,
                        padding: '12px 20px',
                        cursor: 'pointer',
                        transition: 'background 0.1s',
                        background: isExpanded ? '#fafbff' : 'transparent',
                      }}
                      onClick={() => setExpandedDept(isExpanded ? null : dept.id)}
                      onMouseEnter={e => { if (!isExpanded) (e.currentTarget as HTMLElement).style.background = '#f8fafc'; }}
                      onMouseLeave={e => { if (!isExpanded) (e.currentTarget as HTMLElement).style.background = ''; }}
                    >
                      {/* Color dot */}
                      <div style={{
                        width: 14, height: 14, borderRadius: '50%',
                        background: dept.color || '#6366f1',
                        flexShrink: 0,
                        boxShadow: `0 0 0 3px ${(dept.color || '#6366f1')}20`,
                      }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>{dept.name}</div>
                        {dept.description && (
                          <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 1 }}>{dept.description}</div>
                        )}
                      </div>
                      {dept.code && (
                        <span style={{
                          background: '#f1f5f9', color: '#64748b',
                          borderRadius: 6, fontSize: 11, fontWeight: 700,
                          padding: '2px 8px', fontFamily: 'monospace',
                        }}>#{dept.code}</span>
                      )}
                      <ChevronRight
                        size={15}
                        style={{
                          color: '#cbd5e1', flexShrink: 0,
                          transform: isExpanded ? 'rotate(90deg)' : '',
                          transition: 'transform 0.2s',
                        }}
                      />
                    </div>
                    {isExpanded && (
                      <div style={{
                        padding: '8px 20px 14px 46px',
                        background: '#fafbff',
                        fontSize: 13, color: '#64748b',
                      }}>
                        {dept.description || 'No description provided.'}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Offices */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Globe size={17} style={{ color: '#10b981' }} />
              <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>
                Office Locations
              </h3>
              <span style={{
                background: '#f0fdf4', color: '#059669',
                border: '1px solid #bbf7d0',
                borderRadius: 99, fontSize: 12, fontWeight: 700,
                padding: '2px 9px',
              }}>{offices.length}</span>
            </div>
          </div>

          {offices.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 24px' }}>
              <div className="empty-state-icon" style={{ background: '#f0fdf4', color: '#10b981' }}>
                <Globe size={24} />
              </div>
              <h3 style={{ fontSize: 15 }}>No offices yet</h3>
              <p style={{ fontSize: 13 }}>Office locations will appear here once added.</p>
            </div>
          ) : (
            <div style={{ padding: '8px 0' }}>
              {offices.map((office, idx) => (
                <div
                  key={office.id}
                  style={{
                    padding: '14px 20px',
                    borderBottom: idx < offices.length - 1 ? '1px solid #f1f5f9' : 'none',
                    transition: 'background 0.1s',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#f8fafc'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 9,
                      background: '#f0fdf4',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0, marginTop: 1,
                    }}>
                      <MapPin size={16} style={{ color: '#10b981' }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a', marginBottom: 3 }}>
                        {office.name}
                      </div>
                      <div style={{
                        fontSize: 12, color: '#64748b',
                        display: 'flex', flexWrap: 'wrap', gap: 4,
                      }}>
                        {[office.address, office.city, office.country].filter(Boolean).join(' • ')}
                      </div>
                      {office.timezone && (
                        <div style={{
                          marginTop: 6,
                          display: 'inline-flex', alignItems: 'center', gap: 4,
                          background: '#f8fafc', border: '1px solid #e2e8f0',
                          borderRadius: 6, padding: '2px 8px',
                          fontSize: 11, color: '#64748b', fontWeight: 500,
                        }}>
                          🕐 {office.timezone}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
