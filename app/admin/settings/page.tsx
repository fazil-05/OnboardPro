'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Settings, Save, Building, Bell, Shield, CheckCircle2, Loader2, Mail } from 'lucide-react';

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [settings, setSettings] = useState({
    companyName: 'OnboardPro Demo',
    contactEmail: 'hr@company.com',
    contactPhone: '+91-80-4567-8900',
    defaultPassingScore: 70,
    maxQuizAttempts: 3,
    reminderFrequencyDays: 3,
    emailNotifications: true,
    autoAssignChecklist: true,
  });

  useEffect(() => {
    const fetchSettings = async () => {
      const supabase = createClient();
      const { data } = await supabase.from('company_settings').select('*').limit(1).single();
      if (data) {
        setSettings({
          companyName: data.company_name || 'OnboardPro Demo',
          contactEmail: data.contact_email || 'hr@company.com',
          contactPhone: data.contact_phone || '+91-80-4567-8900',
          defaultPassingScore: data.default_passing_score || 70,
          maxQuizAttempts: data.max_quiz_attempts || 3,
          reminderFrequencyDays: data.reminder_frequency_days || 3,
          emailNotifications: data.email_notifications_enabled ?? true,
          autoAssignChecklist: true,
        });
      }
      setLoading(false);
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);

    const supabase = createClient();
    await supabase.from('company_settings').upsert({
      company_name: settings.companyName,
      contact_email: settings.contactEmail,
      contact_phone: settings.contactPhone,
      default_passing_score: settings.defaultPassingScore,
      max_quiz_attempts: settings.maxQuizAttempts,
      reminder_frequency_days: settings.reminderFrequencyDays,
      email_notifications_enabled: settings.emailNotifications,
      updated_at: new Date().toISOString(),
    });

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
    </div>
  );

  return (
    <div style={{ maxWidth: 800 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">General Settings</h1>
        <p className="page-subtitle">Configure organization rules, passing scores, and default preferences</p>
      </div>

      {saved && (
        <div className="alert alert-success" style={{ marginBottom: 20 }}>
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>Settings updated successfully!</span>
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Building className="w-5 h-5" style={{ color: '#6366f1' }} />
              <h3 style={{ fontWeight: 700, fontSize: 15 }}>Organization Details</h3>
            </div>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label className="label">Company Display Name</label>
              <input type="text" className="input" value={settings.companyName}
                onChange={(e) => setSettings((p) => ({ ...p, companyName: e.target.value }))} required />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="label">HR Contact Email</label>
                <input type="email" className="input" value={settings.contactEmail}
                  onChange={(e) => setSettings((p) => ({ ...p, contactEmail: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="label">HR Contact Phone</label>
                <input type="text" className="input" value={settings.contactPhone}
                  onChange={(e) => setSettings((p) => ({ ...p, contactPhone: e.target.value }))} />
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Shield className="w-5 h-5" style={{ color: '#6366f1' }} />
              <h3 style={{ fontWeight: 700, fontSize: 15 }}>Training & Assessment Rules</h3>
            </div>
          </div>
          <div className="card-body">
            <div className="grid-2">
              <div className="form-group">
                <label className="label">Default Quiz Passing Score (%)</label>
                <input type="number" min="0" max="100" className="input" value={settings.defaultPassingScore}
                  onChange={(e) => setSettings((p) => ({ ...p, defaultPassingScore: parseInt(e.target.value) || 0 }))} />
              </div>
              <div className="form-group">
                <label className="label">Max Quiz Retake Attempts</label>
                <input type="number" min="1" max="10" className="input" value={settings.maxQuizAttempts}
                  onChange={(e) => setSettings((p) => ({ ...p, maxQuizAttempts: parseInt(e.target.value) || 1 }))} />
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell className="w-5 h-5" style={{ color: '#6366f1' }} />
              <h3 style={{ fontWeight: 700, fontSize: 15 }}>Automated Notifications & Reminders</h3>
            </div>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label className="label">Reminder Frequency (Days before joining)</label>
              <input type="number" min="1" max="30" className="input" value={settings.reminderFrequencyDays}
                onChange={(e) => setSettings((p) => ({ ...p, reminderFrequencyDays: parseInt(e.target.value) || 1 }))} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                <input type="checkbox" checked={settings.emailNotifications}
                  onChange={(e) => setSettings((p) => ({ ...p, emailNotifications: e.target.checked }))} />
                Enable email notifications for new task assignments
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                <input type="checkbox" checked={settings.autoAssignChecklist}
                  onChange={(e) => setSettings((p) => ({ ...p, autoAssignChecklist: e.target.checked }))} />
                Automatically assign default Day-1 checklist to new joiners
              </label>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Settings</>}
          </button>
        </div>
      </form>
    </div>
  );
}
