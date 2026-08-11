'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
  Eye, EyeOff, ArrowRight, Loader2, AlertCircle, CheckCircle2,
} from 'lucide-react';

function RegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    designation: '', department: '', expectedJoiningDate: '',
    password: '', confirmPassword: '',
  });

  useEffect(() => {
    const fetchDepts = async () => {
      const supabase = createClient();
      const { data } = await supabase.from('departments').select('id, name').order('name');
      setDepartments(data || []);
    };
    fetchDepts();
  }, []);

  const set = (k: keyof typeof form, v: string) => setForm(p => ({ ...p, [k]: v }));

  const inputStyle: React.CSSProperties = {
    width: '100%', height: 50,
    border: '1.5px solid #E2E8F0', borderRadius: 999,
    padding: '0 22px', fontSize: 14.5, outline: 'none',
    background: 'white', color: '#0F172A',
    transition: 'border-color 0.15s', fontFamily: 'inherit',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: authData, error: authErr } = await supabase.auth.signUp({
        email: form.email.trim().toLowerCase(), password: form.password,
        options: { data: { first_name: form.firstName.trim(), last_name: form.lastName.trim() } },
      });
      if (authErr) {
        setError(authErr.message === 'User already registered'
          ? 'An account with this email already exists. Please login instead.' : authErr.message);
        return;
      }
      if (!authData.user) { setError('Registration failed. Please try again.'); return; }

      const { error: insertErr } = await supabase.from('users').insert({
        id: authData.user.id,
        email: form.email.trim().toLowerCase(),
        role: 'employee', status: 'pending_approval',
        first_name: form.firstName.trim(),
        last_name: form.lastName.trim() || null,
        phone: form.phone.trim() || null,
        designation: form.designation.trim() || null,
        department_id: form.department || null,
        expected_joining_date: form.expectedJoiningDate || null,
      });
      if (insertErr) { setError('Registration failed while saving your details. Please try again.'); return; }
      await supabase.auth.signOut();
      setSuccess(true);
    } catch { setError('An unexpected error occurred. Please try again.'); }
    finally { setLoading(false); }
  };

  if (success) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'linear-gradient(135deg, #16A34A, #22C55E)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px',
            boxShadow: '0 8px 24px rgba(22,163,74,0.28)',
          }}>
            <CheckCircle2 size={34} style={{ color: 'white' }} />
          </div>
          <h2 style={{ fontSize: 30, fontWeight: 900, color: '#0F172A', marginBottom: 10, letterSpacing: '-0.8px' }}>
            You're registered!
          </h2>
          <p style={{ color: '#64748B', fontSize: 14.5, lineHeight: 1.7, marginBottom: 28 }}>
            Your application has been submitted. HR will<br />review and activate your account shortly.
          </p>
          <div style={{
            background: '#F0FDF4', border: '1.5px solid #BBF7D0', borderRadius: 14,
            padding: '13px 18px', fontSize: 13, color: '#15803D', fontWeight: 600,
            marginBottom: 28, display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center',
          }}>
            <CheckCircle2 size={15} /> You'll get an email once your account is approved
          </div>
          <Link href="/login" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            width: '100%', height: 52, borderRadius: 999,
            background: 'linear-gradient(135deg, #4F46E5, #6366F1)',
            color: 'white', fontWeight: 700, fontSize: 15, textDecoration: 'none',
            boxShadow: '0 6px 20px rgba(79,70,229,0.30)',
          }}>
            <ArrowRight size={16} /> Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 36 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            border: '2.5px solid #0F172A',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            position: 'relative',
          }}>
            <div style={{
              width: 10, height: 10, borderRadius: '50%',
              background: '#0F172A', position: 'absolute', top: 3, right: 3,
            }} />
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: '#0F172A', letterSpacing: '-0.3px' }}>OnboardPro</span>
        </div>
        <Link href="/login" style={{ color: '#64748B', fontSize: 14, fontWeight: 500, textDecoration: 'none' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#0F172A')}
          onMouseLeave={e => (e.currentTarget.style.color = '#64748B')}
        >
          Sign In
        </Link>
      </div>

      {/* Title */}
      <h1 style={{ fontSize: 38, fontWeight: 900, color: '#0F172A', letterSpacing: '-1.2px', lineHeight: 1.1, marginBottom: 28 }}>
        Create Account
      </h1>

      {/* Error */}
      {error && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: '#FEF2F2', border: '1.5px solid #FECACA',
          borderRadius: 14, padding: '11px 15px', marginBottom: 16,
          color: '#991B1B', fontSize: 13, fontWeight: 500,
        }}>
          <AlertCircle size={14} style={{ flexShrink: 0 }} />{error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
        {/* Name row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
          <input
            type="text" placeholder="First Name *" value={form.firstName}
            onChange={e => set('firstName', e.target.value)} required
            style={inputStyle}
            onFocus={e => (e.currentTarget.style.borderColor = '#0F172A')}
            onBlur={e => (e.currentTarget.style.borderColor = '#E2E8F0')}
          />
          <input
            type="text" placeholder="Last Name" value={form.lastName}
            onChange={e => set('lastName', e.target.value)}
            style={inputStyle}
            onFocus={e => (e.currentTarget.style.borderColor = '#0F172A')}
            onBlur={e => (e.currentTarget.style.borderColor = '#E2E8F0')}
          />
        </div>

        <input
          type="email" placeholder="Work Email *" value={form.email}
          onChange={e => set('email', e.target.value)} required autoComplete="email"
          style={inputStyle}
          onFocus={e => (e.currentTarget.style.borderColor = '#0F172A')}
          onBlur={e => (e.currentTarget.style.borderColor = '#E2E8F0')}
        />

        {/* Phone + Designation */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
          <input
            type="tel" placeholder="Phone (optional)" value={form.phone}
            onChange={e => set('phone', e.target.value)}
            style={inputStyle}
            onFocus={e => (e.currentTarget.style.borderColor = '#0F172A')}
            onBlur={e => (e.currentTarget.style.borderColor = '#E2E8F0')}
          />
          <input
            type="text" placeholder="Designation *" value={form.designation}
            onChange={e => set('designation', e.target.value)} required
            style={inputStyle}
            onFocus={e => (e.currentTarget.style.borderColor = '#0F172A')}
            onBlur={e => (e.currentTarget.style.borderColor = '#E2E8F0')}
          />
        </div>

        {/* Department + Joining date */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
          <select
            value={form.department} onChange={e => set('department', e.target.value)}
            style={{ ...inputStyle, appearance: 'none', cursor: 'pointer', color: form.department ? '#0F172A' : '#94A3B8' }}
            onFocus={e => (e.currentTarget.style.borderColor = '#0F172A')}
            onBlur={e => (e.currentTarget.style.borderColor = '#E2E8F0')}
          >
            <option value="">Department</option>
            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <input
            type="date" value={form.expectedJoiningDate}
            onChange={e => set('expectedJoiningDate', e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            style={{ ...inputStyle, color: form.expectedJoiningDate ? '#0F172A' : '#94A3B8' }}
            onFocus={e => (e.currentTarget.style.borderColor = '#0F172A')}
            onBlur={e => (e.currentTarget.style.borderColor = '#E2E8F0')}
          />
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: '#F1F5F9', margin: '2px 0' }} />

        {/* Password */}
        <div style={{ position: 'relative' }}>
          <input
            type={showPassword ? 'text' : 'password'} placeholder="Password (min 8 chars) *"
            value={form.password} onChange={e => set('password', e.target.value)}
            required autoComplete="new-password"
            style={{ ...inputStyle, paddingRight: 50 }}
            onFocus={e => (e.currentTarget.style.borderColor = '#0F172A')}
            onBlur={e => (e.currentTarget.style.borderColor = '#E2E8F0')}
          />
          <button type="button" onClick={() => setShowPassword(v => !v)}
            style={{ position: 'absolute', right: 18, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex' }}>
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        {/* Confirm Password */}
        <div style={{ position: 'relative' }}>
          <input
            type={showConfirm ? 'text' : 'password'} placeholder="Confirm Password *"
            value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)}
            required autoComplete="new-password"
            style={{
              ...inputStyle, paddingRight: 50,
              borderColor: form.confirmPassword && form.confirmPassword !== form.password ? '#FCA5A5' : '#E2E8F0',
            }}
            onFocus={e => (e.currentTarget.style.borderColor = form.confirmPassword !== form.password ? '#FCA5A5' : '#0F172A')}
            onBlur={e => (e.currentTarget.style.borderColor = form.confirmPassword !== form.password ? '#FCA5A5' : '#E2E8F0')}
          />
          <button type="button" onClick={() => setShowConfirm(v => !v)}
            style={{ position: 'absolute', right: 18, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex' }}>
            {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {form.confirmPassword && form.confirmPassword !== form.password && (
          <span style={{ fontSize: 12, color: '#DC2626', paddingLeft: 12, marginTop: -4 }}>Passwords do not match</span>
        )}

        <button
          type="submit" disabled={loading}
          style={{
            width: '100%', height: 52, borderRadius: 999,
            background: loading ? '#CBD5E1' : 'linear-gradient(135deg, #4F46E5 0%, #6366F1 60%, #818CF8 100%)',
            color: 'white', border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: 15, fontWeight: 700, letterSpacing: '-0.2px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            marginTop: 4, boxShadow: loading ? 'none' : '0 6px 20px rgba(79,70,229,0.32)',
            fontFamily: 'inherit', transition: 'opacity 0.15s, transform 0.15s',
          }}
          onMouseEnter={e => { if (!loading) { (e.currentTarget as HTMLElement).style.opacity = '0.90'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; } }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity = '1'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}
        >
          {loading
            ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Submitting…</>
            : <><ArrowRight size={16} /> Submit Registration</>
          }
        </button>
      </form>

      {/* Footer */}
      <div style={{
        marginTop: 20, paddingTop: 20,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderTop: '1px solid #F1F5F9',
      }}>
        <span style={{ color: '#94A3B8', fontSize: 12 }}>© 2026 OnboardPro</span>
        <Link href="/login" style={{ color: '#4F46E5', fontSize: 12.5, fontWeight: 600, textDecoration: 'none' }}>
          Already have an account →
        </Link>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'linear-gradient(145deg, #EEF2FF 0%, #E0E7FF 40%, #C7D2FE 100%)',
      fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
    }}>
      {/* Left dark hero panel */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        justifyContent: 'center', padding: '60px',
        position: 'relative', overflow: 'hidden',
      }} className="hidden md:flex">
        {/* Concentric circles */}
        {[360, 280, 200, 120].map((size, i) => (
          <div key={i} style={{
            position: 'absolute', left: '60%', top: '50%',
            transform: 'translate(-50%, -50%)',
            width: size, height: size, borderRadius: '50%',
            border: '1px solid rgba(79,70,229,0.12)', pointerEvents: 'none',
          }} />
        ))}

        <div style={{ position: 'relative', zIndex: 1 }}>
          <p style={{ color: '#6366F1', fontSize: 13.5, marginBottom: 56, lineHeight: 1.5, maxWidth: 260, fontWeight: 500 }}>
            Join your team — complete your<br />onboarding from one place.
          </p>
          <h1 style={{
            color: '#1E1B4B', fontSize: 52, fontWeight: 900,
            lineHeight: 1.08, letterSpacing: '-2px', marginBottom: 48, maxWidth: 380,
          }}>
            Start your<br />journey today
          </h1>

          {/* Steps */}
          {[
            { n: '01', t: 'Fill in your registration details' },
            { n: '02', t: 'Admin reviews and approves your account' },
            { n: '03', t: 'Log in and begin your onboarding' },
          ].map(item => (
            <div key={item.n} style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                background: 'rgba(79,70,229,0.12)',
                border: '1px solid rgba(79,70,229,0.20)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 800, color: '#4F46E5', flexShrink: 0,
              }}>{item.n}</div>
              <span style={{ color: '#4338CA', fontSize: 14, fontWeight: 500 }}>{item.t}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right: rounded white card */}
      <div style={{
        width: '100%', maxWidth: 520, background: 'white',
        borderRadius: '28px 0 0 28px',
        display: 'flex', flexDirection: 'column',
        padding: '36px 48px', minHeight: '100vh',
        boxShadow: '-4px 0 40px rgba(79,70,229,0.10)',
        overflowY: 'auto',
      }}>
        <Suspense fallback={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
            <Loader2 size={28} style={{ color: '#4F46E5', animation: 'spin 1s linear infinite' }} />
          </div>
        }>
          <RegisterForm />
        </Suspense>
      </div>
    </div>
  );
}
