'use client';
import Link from 'next/link';
import { Package, BookOpen, FileText, FileCheck, ArrowRight, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { OnboardingResource } from '@/types';

export default function OnboardingKitPage() {
  const [resources, setResources] = useState<OnboardingResource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('onboarding_resources')
        .select('*')
        .eq('is_active', true)
        .order('display_order');
      setResources((data as OnboardingResource[]) || []);
      setLoading(false);
    };
    fetch();
  }, []);

  const byCategory = resources.reduce((acc, r) => {
    if (!acc[r.category]) acc[r.category] = [];
    acc[r.category].push(r);
    return acc;
  }, {} as Record<string, OnboardingResource[]>);

  const catIcons: Record<string, React.ReactNode> = {
    'Welcome': <Package className="w-5 h-5" />,
    'Guides': <BookOpen className="w-5 h-5" />,
    'Templates': <FileText className="w-5 h-5" />,
    'Resources': <FileCheck className="w-5 h-5" />,
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">Onboarding Kit</h1>
        <p className="page-subtitle">Essential resources, guides, and materials for your onboarding journey</p>
      </div>

      {Object.entries(byCategory).length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Package className="w-8 h-8" /></div>
            <h3>Onboarding kit coming soon</h3>
            <p>Your HR team is preparing your personalized onboarding kit. Check back soon!</p>
          </div>
        </div>
      ) : (
        Object.entries(byCategory).map(([cat, items]) => (
          <div key={cat} className="card" style={{ marginBottom: 16 }}>
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ color: '#6366f1' }}>{catIcons[cat] || <Package className="w-5 h-5" />}</div>
                <h3 style={{ fontWeight: 700, fontSize: 15 }}>{cat}</h3>
              </div>
            </div>
            <div style={{ padding: '4px 24px 16px' }}>
              {items.map((item) => (
                <a
                  key={item.id}
                  href={item.file_url || item.external_url || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: 'none' }}
                >
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 0', borderBottom: '1px solid #f8fafc', cursor: 'pointer',
                  }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 10, background: '#eef2ff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#6366f1', flexShrink: 0, fontSize: 18,
                    }}>
                      {item.content_type === 'pdf' ? '📄' : item.content_type === 'video' ? '🎬' : '📋'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>{item.title}</div>
                      {item.description && <div style={{ fontSize: 12, color: '#64748b' }}>{item.description}</div>}
                    </div>
                    <ArrowRight className="w-4 h-4" style={{ color: '#94a3b8', flexShrink: 0 }} />
                  </div>
                </a>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
