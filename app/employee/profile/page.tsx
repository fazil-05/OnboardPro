'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { User, Mail, Phone, MapPin, Building2, Briefcase, Calendar, Save, Loader2, CheckCircle2 } from 'lucide-react';
import { formatDate, getInitials } from '@/lib/utils';
import type { EmployeeProfile } from '@/types';

export default function EmployeeProfilePage() {
  const [profile, setProfile] = useState<EmployeeProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    preferredName: '',
    mobileNumber: '',
    personalEmail: '',
    currentAddress: '',
    permanentAddress: '',
    emergencyName: '',
    emergencyNumber: '',
    emergencyRelation: '',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    qualification: '',
    institution: '',
    graduationYear: '',
  });

  useEffect(() => {
    const fetchProfile = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('employee_profiles')
        .select(`*, department:departments(name), office:offices(name)`)
        .eq('user_id', user.id)
        .single();

      if (data) {
        const p = data as EmployeeProfile;
        setProfile(p);
        setForm({
          preferredName: p.preferred_name || p.first_name || '',
          mobileNumber: p.mobile_number || '',
          personalEmail: p.personal_email || '',
          currentAddress: p.current_address || '',
          permanentAddress: p.permanent_address || '',
          emergencyName: p.emergency_contact_name || '',
          emergencyNumber: p.emergency_contact_number || '',
          emergencyRelation: p.emergency_contact_relation || '',
          bankName: p.bank_name || '',
          accountNumber: p.account_number || '',
          ifscCode: p.ifsc_code || '',
          qualification: p.qualification || '',
          institution: p.institution || '',
          graduationYear: p.graduation_year?.toString() || '',
        });
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setSaved(false);

    const supabase = createClient();
    const { error } = await supabase
      .from('employee_profiles')
      .update({
        preferred_name: form.preferredName,
        mobile_number: form.mobileNumber,
        personal_email: form.personalEmail,
        current_address: form.currentAddress,
        permanent_address: form.permanentAddress,
        emergency_contact_name: form.emergencyName,
        emergency_contact_number: form.emergencyNumber,
        emergency_contact_relation: form.emergencyRelation,
        bank_name: form.bankName,
        account_number: form.accountNumber,
        ifsc_code: form.ifscCode,
        qualification: form.qualification,
        institution: form.institution,
        graduation_year: form.graduationYear ? parseInt(form.graduationYear) : null,
        profile_completed: true,
      })
      .eq('id', profile.id);

    setSaving(false);
    if (!error) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
    </div>
  );

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Manage your personal information and profile details</p>
      </div>

      {saved && (
        <div className="alert alert-success" style={{ marginBottom: 20 }}>
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>Profile saved successfully!</span>
        </div>
      )}

      {/* Header Profile Card */}
      <div className="card" style={{ marginBottom: 24, padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 800, fontSize: 24, flexShrink: 0,
          }}>
            {getInitials(profile?.first_name, profile?.last_name)}
          </div>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', marginBottom: 4 }}>
              {profile?.first_name} {profile?.last_name || ''}
            </h2>
            <p style={{ color: '#64748b', fontSize: 14 }}>
              {profile?.designation} • {(profile?.department as { name?: string })?.name || 'Department'}
            </p>
            <div style={{ display: 'flex', gap: 12, marginTop: 8, fontSize: 12, color: '#94a3b8' }}>
              <span>ID: {profile?.employee_id || 'Pending'}</span>
              <span>Joined: {profile?.joining_date ? formatDate(profile.joining_date) : '—'}</span>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave}>
        {/* Personal Details */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header"><h3 style={{ fontWeight: 700, fontSize: 15 }}>Personal & Contact Details</h3></div>
          <div className="card-body">
            <div className="grid-2">
              <div className="form-group">
                <label className="label">Preferred Name</label>
                <input type="text" className="input" value={form.preferredName} onChange={(e) => setForm((p) => ({ ...p, preferredName: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="label">Mobile Number</label>
                <input type="tel" className="input" value={form.mobileNumber} onChange={(e) => setForm((p) => ({ ...p, mobileNumber: e.target.value }))} placeholder="+91 9876543210" />
              </div>
            </div>
            <div className="form-group">
              <label className="label">Personal Email</label>
              <input type="email" className="input" value={form.personalEmail} onChange={(e) => setForm((p) => ({ ...p, personalEmail: e.target.value }))} placeholder="personal@gmail.com" />
            </div>
            <div className="form-group">
              <label className="label">Current Address</label>
              <textarea className="input" value={form.currentAddress} onChange={(e) => setForm((p) => ({ ...p, currentAddress: e.target.value }))} style={{ minHeight: 70 }} />
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header"><h3 style={{ fontWeight: 700, fontSize: 15 }}>Emergency Contact</h3></div>
          <div className="card-body">
            <div className="grid-3">
              <div className="form-group">
                <label className="label">Contact Name</label>
                <input type="text" className="input" value={form.emergencyName} onChange={(e) => setForm((p) => ({ ...p, emergencyName: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="label">Contact Number</label>
                <input type="tel" className="input" value={form.emergencyNumber} onChange={(e) => setForm((p) => ({ ...p, emergencyNumber: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="label">Relation</label>
                <input type="text" className="input" value={form.emergencyRelation} onChange={(e) => setForm((p) => ({ ...p, emergencyRelation: e.target.value }))} placeholder="Spouse / Parent / Sibling" />
              </div>
            </div>
          </div>
        </div>

        {/* Banking Info */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header"><h3 style={{ fontWeight: 700, fontSize: 15 }}>Banking Information</h3></div>
          <div className="card-body">
            <div className="grid-3">
              <div className="form-group">
                <label className="label">Bank Name</label>
                <input type="text" className="input" value={form.bankName} onChange={(e) => setForm((p) => ({ ...p, bankName: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="label">Account Number</label>
                <input type="text" className="input" value={form.accountNumber} onChange={(e) => setForm((p) => ({ ...p, accountNumber: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="label">IFSC Code</label>
                <input type="text" className="input" value={form.ifscCode} onChange={(e) => setForm((p) => ({ ...p, ifscCode: e.target.value }))} />
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Profile</>}
          </button>
        </div>
      </form>
    </div>
  );
}
