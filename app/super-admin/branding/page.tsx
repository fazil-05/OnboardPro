'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Palette, Save, CheckCircle2, Loader2, Globe, Mail, AlertCircle, Eye } from 'lucide-react';

export default function SuperAdminBrandingPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    companyName: 'OnboardPro Demo',
    primaryColor: '#6366f1',
    accentColor: '#8b5cf6',
    contactEmail: 'contact@company.com',
    website: 'https://onboardpro.example.com',
  });

  useEffect(() => {
    const fetch = async () => {
      const supabase = createClient();
      const { data } = await supabase.from('company_settings').select('*').limit(1).single();
      if (data) {
        setForm({
          companyName: data.company_name || 'OnboardPro Demo',
          primaryColor: data.primary_color || '#6366f1',
          accentColor: data.accent_color || '#8b5cf6',
          contactEmail: data.contact_email || 'contact@company.com',
          website: data.website || 'https://onboardpro.example.com',
        });
      }
      setLoading(false);
    };
    fetch();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const supabase = createClient();

    const { error: saveErr } = await supabase.from('company_settings').upsert({
      company_name: form.companyName,
      primary_color: form.primaryColor,
      accent_color: form.accentColor,
      contact_email: form.contactEmail,
      website: form.website,
      updated_at: new Date().toISOString(),
    });

    setSaving(false);
    if (saveErr) {
      setError('Failed to save. Please try again.');
    } else {
      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <div style={{ textAlign: 'center' }}>
        <Loader2 size={32} style={{ color: '#ec4899', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
        <p style={{ color: '#94a3b8', fontSize: 14 }}>Loading branding settings…</p>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 820 }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(236,72,153,0.3)',
          }}>
            <Palette size={20} style={{ color: 'white' }} />
          </div>
          <div>
            <h1 className="page-title">Branding & White-Labeling</h1>
            <p className="page-subtitle">Customize application colors, portal title, and organization branding</p>
          </div>
        </div>
      </div>

      {/* Success banner */}
      {saved && (
        <div className="alert alert-success" style={{ marginBottom: 20, animation: 'slideDown 0.2s ease' }}>
          <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
          <span>Branding saved successfully! Changes are now live.</span>
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="alert alert-danger" style={{ marginBottom: 20 }}>
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {/* Live preview strip */}
      <div style={{
        background: 'linear-gradient(135deg, #fdf2f8, #f5f3ff)',
        border: '1px solid #fbcfe8',
        borderRadius: 12,
        padding: '16px 20px',
        marginBottom: 24,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
      }}>
        <Eye size={16} style={{ color: '#ec4899', flexShrink: 0 }} />
        <span style={{ fontSize: 13, color: '#64748b', fontWeight: 500 }}>Live preview:</span>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '6px 14px',
          background: form.primaryColor,
          borderRadius: 8,
          color: 'white',
          fontSize: 13,
          fontWeight: 700,
        }}>
          <span>●</span>
          <span>{form.companyName || 'Portal Name'}</span>
        </div>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: form.primaryColor,
          boxShadow: `0 2px 8px ${form.primaryColor}50`,
        }} />
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: form.accentColor,
          boxShadow: `0 2px 8px ${form.accentColor}50`,
        }} />
      </div>

      <form onSubmit={handleSave}>
        {/* Theme section */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Palette size={17} style={{ color: '#ec4899' }} />
              <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>Theme & Brand Colors</h3>
            </div>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label className="label">Portal App Title</label>
              <input
                type="text"
                className="input"
                value={form.companyName}
                onChange={e => setForm(p => ({ ...p, companyName: e.target.value }))}
                placeholder="e.g. MyCompany Onboard"
                required
              />
              <span style={{ fontSize: 12, color: '#94a3b8', marginTop: 4, display: 'block' }}>
                This name appears in the sidebar and browser tab.
              </span>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="label">Primary Brand Color</label>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="color"
                      value={form.primaryColor}
                      onChange={e => setForm(p => ({ ...p, primaryColor: e.target.value }))}
                      style={{ width: 44, height: 42, padding: 3, border: '1px solid #e2e8f0', borderRadius: 8, cursor: 'pointer' }}
                    />
                  </div>
                  <input
                    type="text"
                    className="input"
                    value={form.primaryColor}
                    onChange={e => setForm(p => ({ ...p, primaryColor: e.target.value }))}
                    placeholder="#6366f1"
                    style={{ fontFamily: 'monospace' }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="label">Accent Color</label>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <input
                    type="color"
                    value={form.accentColor}
                    onChange={e => setForm(p => ({ ...p, accentColor: e.target.value }))}
                    style={{ width: 44, height: 42, padding: 3, border: '1px solid #e2e8f0', borderRadius: 8, cursor: 'pointer' }}
                  />
                  <input
                    type="text"
                    className="input"
                    value={form.accentColor}
                    onChange={e => setForm(p => ({ ...p, accentColor: e.target.value }))}
                    placeholder="#8b5cf6"
                    style={{ fontFamily: 'monospace' }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact section */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Globe size={17} style={{ color: '#6366f1' }} />
              <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>Organization Details</h3>
            </div>
          </div>
          <div className="card-body">
            <div className="grid-2">
              <div className="form-group">
                <label className="label">Company Website URL</label>
                <div style={{ position: 'relative' }}>
                  <Globe size={15} style={{
                    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                    color: '#94a3b8', pointerEvents: 'none',
                  }} />
                  <input
                    type="url"
                    className="input"
                    value={form.website}
                    onChange={e => setForm(p => ({ ...p, website: e.target.value }))}
                    placeholder="https://example.com"
                    style={{ paddingLeft: 36 }}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="label">Contact Support Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={15} style={{
                    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                    color: '#94a3b8', pointerEvents: 'none',
                  }} />
                  <input
                    type="email"
                    className="input"
                    value={form.contactEmail}
                    onChange={e => setForm(p => ({ ...p, contactEmail: e.target.value }))}
                    placeholder="support@company.com"
                    style={{ paddingLeft: 36 }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Save button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="submit"
            className="btn btn-lg"
            disabled={saving}
            style={{
              background: saving ? '#94a3b8' : 'linear-gradient(135deg, #ec4899, #8b5cf6)',
              borderColor: 'transparent',
              color: 'white',
              boxShadow: saving ? 'none' : '0 4px 14px rgba(236,72,153,0.35)',
              transition: 'all 0.2s',
              gap: 8,
            }}
          >
            {saving ? (
              <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Saving…</>
            ) : (
              <><Save size={16} /> Save Branding</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
