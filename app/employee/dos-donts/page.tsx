'use client';

import { CheckCircle2, XCircle, Shield, ThumbsUp, ThumbsDown } from 'lucide-react';

const DOS = [
  'Be punctual and maintain work timing commitment',
  'Wear your digital/physical employee ID card at all times in office',
  'Keep company passwords secure and enable 2FA on all accounts',
  'Lock your laptop screen whenever leaving your desk',
  'Treat all colleagues with respect and foster an inclusive workplace',
  'Report security incidents or suspicious emails to IT immediately',
  'Complete assigned onboarding and training modules on time',
  'Keep your profile and emergency contact details updated',
];

const DONTS = [
  'Do not share company credentials or passcodes with anyone',
  'Do not download unauthorized software or games on work devices',
  'Do not connect personal USB drives to company laptops',
  'Do not share confidential company documents outside the organization',
  'Do not discuss sensitive company matters in public areas',
  'Do not use public Wi-Fi without turning on company VPN',
  'Do not leave sensitive physical documents unattended on desks',
  'Do not ignore mandatory security and compliance training deadlines',
];

export default function DosDontsPage() {
  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">Do's & Don'ts</h1>
        <p className="page-subtitle">Workplace guidelines and expected conduct standards</p>
      </div>

      <div className="grid-2">
        {/* DO's */}
        <div className="card" style={{ borderTop: '4px solid #10b981' }}>
          <div className="card-header" style={{ background: '#f0fdf4' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ThumbsUp className="w-5 h-5" style={{ color: '#10b981' }} />
              <h3 style={{ fontWeight: 700, fontSize: 16, color: '#14532d' }}>Workplace Do's</h3>
            </div>
          </div>
          <div className="card-body" style={{ padding: '8px 24px' }}>
            {DOS.map((item, idx) => (
              <div key={idx} style={{
                display: 'flex', alignItems: 'flex-start', gap: 12,
                padding: '12px 0', borderBottom: idx < DOS.length - 1 ? '1px solid #f1f5f9' : 'none',
              }}>
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" style={{ color: '#10b981', marginTop: 2 }} />
                <span style={{ fontSize: 14, color: '#0f172a', lineHeight: 1.6, fontWeight: 500 }}>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* DON'Ts */}
        <div className="card" style={{ borderTop: '4px solid #ef4444' }}>
          <div className="card-header" style={{ background: '#fef2f2' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ThumbsDown className="w-5 h-5" style={{ color: '#ef4444' }} />
              <h3 style={{ fontWeight: 700, fontSize: 16, color: '#7f1d1d' }}>Workplace Don'ts</h3>
            </div>
          </div>
          <div className="card-body" style={{ padding: '8px 24px' }}>
            {DONTS.map((item, idx) => (
              <div key={idx} style={{
                display: 'flex', alignItems: 'flex-start', gap: 12,
                padding: '12px 0', borderBottom: idx < DONTS.length - 1 ? '1px solid #f1f5f9' : 'none',
              }}>
                <XCircle className="w-5 h-5 flex-shrink-0" style={{ color: '#ef4444', marginTop: 2 }} />
                <span style={{ fontSize: 14, color: '#0f172a', lineHeight: 1.6, fontWeight: 500 }}>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
