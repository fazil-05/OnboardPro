'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Eye, EyeOff, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

const ROLE_REDIRECTS: Record<string, string> = {
  super_admin: '/super-admin/dashboard',
  admin: '/admin/dashboard',
  mentor: '/mentor/dashboard',
  employee: '/employee/dashboard',
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fillDemo = (role: string) => {
    const creds: Record<string, { email: string; password: string }> = {
      super_admin: { email: 'superadmin@demo.com', password: 'Demo@1234' },
      admin: { email: 'admin@demo.com', password: 'Demo@1234' },
      mentor: { email: 'mentor@demo.com', password: 'Demo@1234' },
      employee: { email: 'employee@demo.com', password: 'Demo@1234' },
    };
    if (creds[role]) { setEmail(creds[role].email); setPassword(creds[role].password); setError(''); }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (authError) {
        setError(authError.message === 'Invalid login credentials'
          ? 'Invalid email or password. Please try again.' : authError.message);
        return;
      }
      if (data.user) {
        const { data: userData } = await supabase.from('users').select('role, status').eq('id', data.user.id).single();
        if (!userData) { setError('Account setup incomplete. Please contact HR.'); return; }
        if (userData.status === 'pending_approval') {
          await supabase.auth.signOut(); router.push('/pending-approval'); return;
        }
        if (userData.status === 'inactive' || userData.status === 'suspended') {
          setError('Your account has been deactivated. Please contact HR.'); await supabase.auth.signOut(); return;
        }
        const redirect = searchParams.get('redirect');
        router.push(redirect || ROLE_REDIRECTS[userData.role] || '/employee/dashboard');
        router.refresh();
      }
    } catch { setError('An unexpected error occurred. Please try again.'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 48 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            border: '2.5px solid #0F172A',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            position: 'relative',
          }}>
            <div style={{
              width: 10, height: 10, borderRadius: '50%',
              background: '#0F172A',
              position: 'absolute', top: 3, right: 3,
            }} />
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: '#0F172A', letterSpacing: '-0.3px' }}>OnboardPro</span>
        </div>
        <Link href="/register" style={{
          display: 'flex', alignItems: 'center', gap: 6,
          color: '#64748B', fontSize: 14, fontWeight: 500, textDecoration: 'none',
          transition: 'color 0.15s',
        }}
          onMouseEnter={e => (e.currentTarget.style.color = '#0F172A')}
          onMouseLeave={e => (e.currentTarget.style.color = '#64748B')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
          </svg>
          Sign Up
        </Link>
      </div>

      {/* Title */}
      <h1 style={{ fontSize: 42, fontWeight: 900, color: '#0F172A', letterSpacing: '-1.5px', lineHeight: 1.05, marginBottom: 36 }}>
        Sign In
      </h1>

      {/* Error */}
      {error && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: '#FEF2F2', border: '1.5px solid #FECACA',
          borderRadius: 14, padding: '11px 15px', marginBottom: 20,
          color: '#991B1B', fontSize: 13.5, fontWeight: 500,
        }}>
          <AlertCircle size={15} style={{ flexShrink: 0 }} />
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <input
          type="email"
          placeholder="Email or Username"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          autoComplete="email"
          style={{
            width: '100%', height: 54,
            border: '1.5px solid #E2E8F0', borderRadius: 999,
            padding: '0 22px', fontSize: 15, outline: 'none',
            background: 'white', color: '#0F172A',
            transition: 'border-color 0.15s',
            fontFamily: 'inherit',
          }}
          onFocus={e => (e.currentTarget.style.borderColor = '#0F172A')}
          onBlur={e => (e.currentTarget.style.borderColor = '#E2E8F0')}
        />

        <div style={{ position: 'relative' }}>
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            style={{
              width: '100%', height: 54,
              border: '1.5px solid #E2E8F0', borderRadius: 999,
              padding: '0 50px 0 22px', fontSize: 15, outline: 'none',
              background: 'white', color: '#0F172A',
              transition: 'border-color 0.15s',
              fontFamily: 'inherit',
            }}
            onFocus={e => (e.currentTarget.style.borderColor = '#0F172A')}
            onBlur={e => (e.currentTarget.style.borderColor = '#E2E8F0')}
          />
          <button
            type="button"
            onClick={() => setShowPassword(v => !v)}
            style={{
              position: 'absolute', right: 18, top: '50%', transform: 'translateY(-50%)',
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#94A3B8', display: 'flex', padding: 4,
            }}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: -2 }}>
          <Link href="/forgot-password" style={{ color: '#F97316', fontSize: 13.5, fontWeight: 600, textDecoration: 'none' }}>
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%', height: 54, borderRadius: 999,
            background: loading ? '#CBD5E1' : 'linear-gradient(135deg, #4F46E5 0%, #6366F1 60%, #818CF8 100%)',
            color: 'white', border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: 15.5, fontWeight: 700, letterSpacing: '-0.2px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            marginTop: 4, transition: 'opacity 0.15s, transform 0.15s',
            boxShadow: loading ? 'none' : '0 6px 20px rgba(79,70,229,0.35)',
            fontFamily: 'inherit',
          }}
          onMouseEnter={e => { if (!loading) { (e.currentTarget as HTMLElement).style.opacity = '0.90'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; } }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity = '1'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}
        >
          {loading
            ? <><Loader2 size={17} style={{ animation: 'spin 1s linear infinite' }} /> Signing in…</>
            : <><ArrowRight size={17} /> Sign In</>
          }
        </button>
      </form>

      {/* Demo credentials */}
      <div style={{ marginTop: 28 }}>
        <p style={{ fontSize: 11, color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 9 }}>
          Quick Demo
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
          {[
            { role: 'super_admin', label: '⚡ Super Admin', color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE' },
            { role: 'admin', label: '🛡 Admin / HR', color: '#DC2626', bg: '#FEF2F2', border: '#FECACA' },
            { role: 'mentor', label: '🎓 Mentor', color: '#D97706', bg: '#FFFBEB', border: '#FDE68A' },
            { role: 'employee', label: '👤 New Joiner', color: '#16A34A', bg: '#F0FDF4', border: '#BBF7D0' },
          ].map(d => (
            <button
              key={d.role}
              onClick={() => fillDemo(d.role)}
              style={{
                padding: '7px 10px', border: `1.5px solid ${d.border}`,
                borderRadius: 10, background: d.bg, color: d.color,
                fontSize: 12, fontWeight: 700, cursor: 'pointer',
                transition: 'opacity 0.15s', fontFamily: 'inherit',
              }}
              onMouseEnter={e => (e.currentTarget.style.opacity = '0.8')}
              onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div style={{
        marginTop: 'auto', paddingTop: 28,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderTop: '1px solid #F1F5F9',
      }}>
        <span style={{ color: '#94A3B8', fontSize: 12 }}>© 2026 OnboardPro</span>
        <Link href="/register" style={{ color: '#4F46E5', fontSize: 12.5, fontWeight: 600, textDecoration: 'none' }}>
          Create account →
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <>
      <style>{`
        @keyframes floatCard {
          0%, 100% { transform: translateY(0px) rotate(-1deg); }
          50%       { transform: translateY(-14px) rotate(1deg); }
        }
        @keyframes pulseRing {
          0%   { transform: translate(-50%, -50%) scale(1);   opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(1.08); opacity: 0.4; }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeSlideRight {
          from { opacity: 0; transform: translateX(32px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes progressFill {
          from { width: 0%; }
          to   { width: 72%; }
        }
        @keyframes chipPop {
          0%   { opacity: 0; transform: scale(0.7); }
          80%  { transform: scale(1.08); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>

      <div style={{
        minHeight: '100vh',
        display: 'flex',
        background: 'linear-gradient(145deg, #EEF2FF 0%, #E0E7FF 40%, #C7D2FE 100%)',
        fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
      }}>
        {/* Left hero panel */}
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          justifyContent: 'center', padding: '60px',
          position: 'relative', overflow: 'hidden',
        }} className="hidden md:flex">

          {/* Concentric pulsing circles */}
          {[360, 280, 200, 120].map((size, i) => (
            <div key={i} style={{
              position: 'absolute', left: '60%', top: '50%',
              transform: 'translate(-50%, -50%)',
              width: size, height: size, borderRadius: '50%',
              border: '1px solid rgba(79,70,229,0.14)',
              pointerEvents: 'none',
              animation: `pulseRing ${2.5 + i * 0.6}s ease-in-out infinite alternate`,
              animationDelay: `${i * 0.4}s`,
            }} />
          ))}

          <div style={{ position: 'relative', zIndex: 1 }}>
            {/* Subtitle */}
            <p style={{
              color: '#6366F1', fontSize: 13.5, marginBottom: 56,
              fontWeight: 500, lineHeight: 1.5, maxWidth: 260,
              animation: 'fadeSlideUp 0.7s ease both',
              animationDelay: '0.1s',
            }}>
              Employee onboarding made simple —<br />seamless, fast, and secure.
            </p>

            {/* Headline */}
            <h1 style={{
              color: '#1E1B4B', fontSize: 52, fontWeight: 900,
              lineHeight: 1.08, letterSpacing: '-2px',
              marginBottom: 52, maxWidth: 380,
              animation: 'fadeSlideUp 0.7s ease both',
              animationDelay: '0.2s',
            }}>
              Manage your<br />onboarding
            </h1>

            {/* Floating mock card */}
            <div style={{
              background: 'rgba(255,255,255,0.80)',
              backdropFilter: 'blur(14px)',
              border: '1px solid rgba(255,255,255,0.95)',
              borderRadius: 20, padding: '22px 26px',
              maxWidth: 290,
              boxShadow: '0 12px 40px rgba(79,70,229,0.18), 0 2px 8px rgba(79,70,229,0.08)',
              animation: 'fadeSlideUp 0.7s ease both, floatCard 5s ease-in-out infinite',
              animationDelay: '0.35s, 1s',
            }}>
              <p style={{ color: '#6366F1', fontSize: 11, fontWeight: 700, marginBottom: 6, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Onboarding Progress
              </p>
              <p style={{ color: '#1E1B4B', fontSize: 32, fontWeight: 900, letterSpacing: '-1px', marginBottom: 14 }}>
                72% Complete
              </p>
              {/* Animated progress bar */}
              <div style={{ height: 5, background: 'rgba(79,70,229,0.10)', borderRadius: 99, marginBottom: 14, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 99,
                  background: 'linear-gradient(90deg, #4F46E5, #818CF8, #4F46E5)',
                  backgroundSize: '200% auto',
                  animation: 'progressFill 1.2s ease 0.8s both, shimmer 2.5s linear 2s infinite',
                  width: '72%',
                }} />
              </div>
              {/* Status chips */}
              <div style={{ display: 'flex', gap: 7 }}>
                {['Docs', 'Training', 'Profile', 'ID Card'].map((item, i) => (
                  <div key={item} style={{
                    flex: 1, height: 28, borderRadius: 7,
                    background: i < 3 ? 'rgba(79,70,229,0.14)' : 'rgba(79,70,229,0.04)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    animation: `chipPop 0.4s ease both`,
                    animationDelay: `${0.9 + i * 0.12}s`,
                  }}>
                    <span style={{ fontSize: 9, color: i < 3 ? '#4F46E5' : '#94A3B8', fontWeight: 700 }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: white rounded card — slides in from right */}
        <div style={{
          width: '100%', maxWidth: 520, background: 'white',
          borderRadius: '28px 0 0 28px',
          display: 'flex', flexDirection: 'column',
          padding: '44px 52px', minHeight: '100vh',
          boxShadow: '-4px 0 40px rgba(79,70,229,0.10)',
          animation: 'fadeSlideRight 0.6s cubic-bezier(0.22,1,0.36,1) both',
        }}>
          <Suspense fallback={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
              <Loader2 size={28} style={{ color: '#4F46E5', animation: 'spin 1s linear infinite' }} />
            </div>
          }>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </>
  );
}

