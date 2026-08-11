'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Award, Download, Eye, Loader2, Search } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { Certificate } from '@/types';

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCerts = async () => {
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
        .from('certificates')
        .select(`*, training:training_modules(title, category, duration_minutes)`)
        .eq('employee_id', profile.id)
        .eq('is_valid', true)
        .order('issued_at', { ascending: false });

      setCertificates((data as Certificate[]) || []);
      setLoading(false);
    };
    fetchCerts();
  }, []);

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
        <h1 className="page-title">My Certificates</h1>
        <p className="page-subtitle">
          {certificates.length > 0 ? `${certificates.length} certificate${certificates.length !== 1 ? 's' : ''} earned` : 'Complete training modules to earn certificates'}
        </p>
      </div>

      {certificates.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <Award className="w-8 h-8" />
            </div>
            <h3>No certificates yet</h3>
            <p>Complete your training modules to earn certificates. Each completed training module awards you a certificate.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
          {certificates.map((cert) => {
            const training = (cert.training as any) || {};
            return (
              <div key={cert.id} style={{
                background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%)',
                borderRadius: 20, overflow: 'hidden',
                boxShadow: '0 10px 30px rgba(99,102,241,0.2)',
                position: 'relative',
              }}>
                {/* Decorative elements */}
                <div style={{
                  position: 'absolute', top: -40, right: -40,
                  width: 160, height: 160,
                  background: 'radial-gradient(circle, rgba(255,255,255,0.07) 0%, transparent 70%)',
                  borderRadius: '50%',
                }} />
                <div style={{ padding: '28px' }}>
                  {/* Icon */}
                  <div style={{
                    width: 56, height: 56,
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: 14,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 28, marginBottom: 16,
                    border: '1px solid rgba(255,255,255,0.15)',
                  }}>
                    🏆
                  </div>

                  <div style={{
                    fontSize: 10, fontWeight: 700, color: '#c4b5fd',
                    textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8,
                  }}>
                    Certificate of Completion
                  </div>

                  <h3 style={{ fontSize: 18, fontWeight: 800, color: 'white', marginBottom: 4, lineHeight: 1.3 }}>
                    {(training?.title as string) || (cert as any)?.title || 'Certificate'}
                  </h3>

                  {training?.category && (
                    <span style={{
                      display: 'inline-block',
                      background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)',
                      color: '#e0e7ff', fontSize: 11, fontWeight: 600,
                      padding: '2px 10px', borderRadius: 99, marginBottom: 16,
                    }}>
                      {String(training.category).replace('_', ' ')}
                    </span>
                  )}

                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 16, marginTop: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>Certificate #</span>
                      <span style={{ color: '#c4b5fd', fontWeight: 700, fontSize: 12, fontFamily: 'monospace' }}>
                        {cert.certificate_number}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>Issued On</span>
                      <span style={{ color: 'white', fontWeight: 600, fontSize: 12 }}>
                        {formatDate(cert.issued_at)}
                      </span>
                    </div>
                    {cert.score && (
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>Score</span>
                        <span style={{ color: '#10b981', fontWeight: 700, fontSize: 12 }}>{cert.score}%</span>
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                    <button className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', color: 'white' }}>
                      <Eye className="w-3 h-3" /> View
                    </button>
                    <button className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', color: 'white' }}>
                      <Download className="w-3 h-3" /> Download
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
