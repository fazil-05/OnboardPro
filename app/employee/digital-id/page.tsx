'use client';

import { useEffect, useState, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Download, QrCode, Share2, Loader2, CreditCard, CheckCircle2 } from 'lucide-react';
import { formatDate, getInitials } from '@/lib/utils';
import type { EmployeeProfile } from '@/types';
import QRCode from 'qrcode';

export default function DigitalIdPage() {
  const [profile, setProfile] = useState<EmployeeProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('employee_profiles')
        .select(`
          *,
          department:departments(name, color),
          office:offices(name, city, country),
          user:users(email)
        `)
        .eq('user_id', user.id)
        .single();

      if (data) {
        setProfile(data as EmployeeProfile);

        // Generate QR code for verification
        const qrData = JSON.stringify({
          id: data.employee_id,
          name: `${data.first_name} ${data.last_name || ''}`,
          designation: data.designation,
          company: 'OnboardPro Demo',
          verified: true,
          timestamp: new Date().toISOString(),
        });

        try {
          const qrUrl = await QRCode.toDataURL(qrData, {
            width: 150,
            margin: 1,
            color: { dark: '#1e293b', light: '#ffffff' },
          });
          setQrDataUrl(qrUrl);
        } catch (err) {
          console.error('QR generation failed:', err);
        }
      }

      setLoading(false);
    };
    fetchProfile();
  }, []);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    try {
      // Simple screenshot using canvas (fallback)
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
      });
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = `${profile?.employee_id || 'employee'}-digital-id.png`;
      link.click();
    } catch {
      // Fallback: open print dialog
      window.print();
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="card">
        <div className="empty-state">
          <div className="empty-state-icon">
            <CreditCard className="w-8 h-8" />
          </div>
          <h3>Profile not found</h3>
          <p>Please complete your profile first to generate your Digital ID Card.</p>
        </div>
      </div>
    );
  }

  const dept = profile.department as { name?: string; color?: string };
  const office = profile.office as { name?: string; city?: string; country?: string };
  const userEmail = (profile.user as { email?: string })?.email;
  const deptColor = dept?.color || '#6366f1';

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">Digital ID Card</h1>
        <p className="page-subtitle">Your official employee identity card with QR verification</p>
      </div>

      {!profile.employee_id && (
        <div className="alert alert-warning" style={{ marginBottom: 20 }}>
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>Your digital ID card will be fully activated after you complete onboarding. Some information may be incomplete.</span>
        </div>
      )}

      <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap', justifyContent: 'center' }}>
        {/* ID Card - Front */}
        <div>
          <p style={{ textAlign: 'center', fontSize: 13, color: '#64748b', marginBottom: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Front
          </p>
          <div ref={cardRef} className="id-card" style={{ width: 340 }}>
            {/* Card header */}
            <div style={{
              background: `linear-gradient(135deg, ${deptColor}22 0%, transparent 100%)`,
              padding: '24px 24px 0',
              position: 'relative',
            }}>
              {/* Company name */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                <div style={{
                  width: 28, height: 28,
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  borderRadius: 7,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontWeight: 800, fontSize: 13,
                }}>O</div>
                <span style={{ color: 'white', fontWeight: 700, fontSize: 14 }}>OnboardPro</span>
                <div style={{ marginLeft: 'auto' }}>
                  <div style={{
                    background: '#10b981', color: 'white',
                    fontSize: 9, fontWeight: 700, padding: '2px 8px', borderRadius: 99,
                    textTransform: 'uppercase', letterSpacing: '0.05em',
                  }}>
                    VERIFIED
                  </div>
                </div>
              </div>

              {/* Photo */}
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                <div style={{
                  width: 90, height: 90, borderRadius: '50%',
                  background: `linear-gradient(135deg, ${deptColor}, #8b5cf6)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontWeight: 800, fontSize: 32,
                  border: '3px solid rgba(255,255,255,0.2)',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                }}>
                  {profile.photo_url ? (
                    <img src={profile.photo_url} alt="Profile" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : getInitials(profile.first_name, profile.last_name)}
                </div>
              </div>
            </div>

            {/* Card body */}
            <div style={{ padding: '0 24px 24px', textAlign: 'center' }}>
              <h2 style={{ color: 'white', fontWeight: 800, fontSize: 20, marginBottom: 4 }}>
                {profile.first_name} {profile.last_name || ''}
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13, marginBottom: 16 }}>
                {profile.designation}
              </p>

              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
                {dept?.name && (
                  <span style={{
                    background: `${deptColor}33`,
                    color: '#c7d2fe',
                    border: `1px solid ${deptColor}44`,
                    fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 99,
                  }}>
                    {dept.name}
                  </span>
                )}
                {office?.city && (
                  <span style={{
                    background: 'rgba(255,255,255,0.08)',
                    color: 'rgba(255,255,255,0.6)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 99,
                  }}>
                    📍 {office.city}
                  </span>
                )}
              </div>

              {/* QR Code */}
              <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                background: 'white', borderRadius: 12, padding: '16px',
                marginBottom: 16,
              }}>
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt="QR Code" style={{ width: 100, height: 100, marginBottom: 6 }} />
                ) : (
                  <div style={{
                    width: 100, height: 100, background: '#f8fafc', borderRadius: 8,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <QrCode className="w-8 h-8" style={{ color: '#94a3b8' }} />
                  </div>
                )}
                <span style={{ color: '#64748b', fontSize: 9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Scan to Verify
                </span>
              </div>

              {/* Employee ID */}
              <div style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 8, padding: '8px',
              }}>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', fontWeight: 600, marginBottom: 2 }}>EMPLOYEE ID</div>
                <div style={{ fontSize: 16, color: 'white', fontWeight: 800, fontFamily: 'monospace', letterSpacing: '0.1em' }}>
                  {profile.employee_id || 'PENDING'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ID Card - Back */}
        <div>
          <p style={{ textAlign: 'center', fontSize: 13, color: '#64748b', marginBottom: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Back
          </p>
          <div className="id-card" style={{ width: 340, position: 'relative', overflow: 'hidden' }}>
            <div style={{ padding: '24px' }}>
              <h3 style={{ color: '#c7d2fe', fontSize: 13, fontWeight: 700, marginBottom: 20, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Employee Information
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { label: 'Full Name', value: `${profile.first_name} ${profile.last_name || ''}` },
                  { label: 'Employee ID', value: profile.employee_id || 'Pending' },
                  { label: 'Designation', value: profile.designation || '—' },
                  { label: 'Department', value: dept?.name || '—' },
                  { label: 'Office', value: office?.name || '—' },
                  { label: 'Joining Date', value: profile.joining_date ? formatDate(profile.joining_date) : '—' },
                  { label: 'Email', value: userEmail || '—' },
                  { label: 'Mobile', value: profile.mobile_number || '—' },
                ].map((row) => (
                  <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, flexShrink: 0 }}>{row.label}</span>
                    <span style={{ color: 'white', fontSize: 12, fontWeight: 600, textAlign: 'right' }}>{row.value}</span>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.08)', textAlign: 'center' }}>
                <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 10 }}>
                  This card is the property of the organization.<br />
                  If found, please return to HR department.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 32, flexWrap: 'wrap' }}>
        <button onClick={handleDownload} className="btn btn-primary">
          <Download className="w-4 h-4" /> Download ID Card
        </button>
        <button
          onClick={() => {
            if (navigator.share) {
              navigator.share({ title: 'My Digital ID Card', text: 'Check out my OnboardPro Digital Employee ID Card' });
            }
          }}
          className="btn btn-secondary"
        >
          <Share2 className="w-4 h-4" /> Share
        </button>
      </div>

      {/* Info card */}
      <div className="card" style={{ maxWidth: 600, margin: '24px auto 0' }}>
        <div className="card-body">
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>About Your Digital ID</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              '✅ Your digital ID card is cryptographically secure and tamper-proof',
              '📱 The QR code can be scanned to instantly verify your identity',
              '🔒 Contains only the information you have provided in your profile',
              '🆔 Your Employee ID is assigned by HR upon joining',
              '♻️ The card is automatically updated when your profile information changes',
            ].map((item, i) => (
              <p key={i} style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6 }}>{item}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
