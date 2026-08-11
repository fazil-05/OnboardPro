'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { MapPin, Phone, Clock, Wifi, Car, Coffee, Shield, Loader2, Mail } from 'lucide-react';
import type { Office } from '@/types';

export default function OfficePage() {
  const [office, setOffice] = useState<Office | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOffice = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('employee_profiles')
        .select('office_id')
        .eq('user_id', user.id)
        .single();
      if (!profile?.office_id) { setLoading(false); return; }

      const { data } = await supabase
        .from('offices')
        .select('*')
        .eq('id', profile.office_id)
        .single();

      setOffice(data as Office);
      setLoading(false);
    };
    fetchOffice();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
      </div>
    );
  }

  if (!office) {
    return (
      <div className="card">
        <div className="empty-state">
          <div className="empty-state-icon">
            <MapPin className="w-8 h-8" />
          </div>
          <h3>No office assigned</h3>
          <p>Office details will appear here once HR assigns you to an office location.</p>
        </div>
      </div>
    );
  }

  const InfoRow = ({ label, value, icon }: { label: string; value?: string; icon: React.ReactNode }) => {
    if (!value) return null;
    return (
      <div style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: '1px solid #f8fafc' }}>
        <div style={{ color: '#6366f1', flexShrink: 0, marginTop: 2 }}>{icon}</div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>
            {label}
          </div>
          <div style={{ fontSize: 14, fontWeight: 500, color: '#0f172a' }}>{value}</div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">Office Details</h1>
        <p className="page-subtitle">Your assigned office information and contact details</p>
      </div>

      {/* Office header card */}
      <div style={{
        background: 'linear-gradient(135deg, #1e293b, #0f172a)',
        borderRadius: 20, padding: '32px',
        color: 'white', marginBottom: 20, position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, background: 'radial-gradient(circle, rgba(99,102,241,0.2) 0%, transparent 70%)', borderRadius: '50%' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🏢</div>
          <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>{office.name}</h2>
          {office.address && (
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}>
              <MapPin style={{ width: 16, height: 16 }} />
              {office.address}{office.city ? `, ${office.city}` : ''}{office.country ? `, ${office.country}` : ''}
            </p>
          )}
        </div>
      </div>

      <div className="grid-2">
        {/* Contact information */}
        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>Contact Information</h3>
          </div>
          <div className="card-body" style={{ padding: '4px 24px' }}>
            <InfoRow label="HR Contact" value={office.hr_contact} icon={<Phone className="w-4 h-4" />} />
            <InfoRow label="IT Support" value={office.it_contact} icon={<Phone className="w-4 h-4" />} />
            <InfoRow label="Reception" value={office.reception_contact} icon={<Phone className="w-4 h-4" />} />
            <InfoRow label="Security" value={office.security_contact} icon={<Shield className="w-4 h-4" />} />
            <InfoRow label="Emergency" value={office.emergency_contact} icon={<Phone className="w-4 h-4" />} />
          </div>
        </div>

        {/* Office details */}
        <div className="card">
          <div className="card-header">
            <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>Office Details</h3>
          </div>
          <div className="card-body" style={{ padding: '4px 24px' }}>
            <InfoRow label="Working Hours" value={office.office_timings} icon={<Clock className="w-4 h-4" />} />
            <InfoRow label="Working Days" value={office.working_days} icon={<Clock className="w-4 h-4" />} />
            <InfoRow label="Cafeteria" value={office.cafeteria_info} icon={<Coffee className="w-4 h-4" />} />
            <InfoRow label="Parking" value={office.parking_info} icon={<Car className="w-4 h-4" />} />
          </div>
        </div>
      </div>

      {/* Map placeholder */}
      {office.latitude && office.longitude && (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="card-header">
            <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>Location</h3>
            <a
              href={`https://www.google.com/maps?q=${office.latitude},${office.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              <MapPin className="w-4 h-4" /> Open in Maps
            </a>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <iframe
              title="Office Location"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${office.longitude - 0.01},${office.latitude - 0.01},${office.longitude + 0.01},${office.latitude + 0.01}&layer=mapnik&marker=${office.latitude},${office.longitude}`}
              style={{ width: '100%', height: 300, border: 0, borderRadius: '0 0 12px 12px' }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
