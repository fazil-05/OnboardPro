'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Clock, LogOut, RefreshCw, CheckCircle2, Mail } from 'lucide-react';

export default function PendingApprovalPage() {
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  };

  const handleRefresh = async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push('/login'); return; }

    const { data: userData } = await supabase
      .from('users')
      .select('status, role')
      .eq('id', user.id)
      .single();

    if (userData?.status === 'active') {
      const redirects: Record<string, string> = {
        super_admin: '/super-admin/dashboard',
        admin: '/admin/dashboard',
        mentor: '/mentor/dashboard',
        employee: '/employee/dashboard',
      };
      router.push(redirects[userData.role] || '/employee/dashboard');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background:
        'radial-gradient(circle at 20% 20%, rgba(79,70,229,0.06) 0%, transparent 40%), radial-gradient(circle at 80% 80%, rgba(59,130,246,0.05) 0%, transparent 40%), #F8FAFC',
      padding: 24,
    }}>
      <div style={{
        background: 'rgba(255,255,255,0.95)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(226,232,240,0.8)',
        borderRadius: 20,
        padding: '48px 40px',
        maxWidth: 480,
        width: '100%',
        boxShadow: '0 20px 60px rgba(15,23,42,0.10), 0 4px 20px rgba(15,23,42,0.06)',
        textAlign: 'center',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12,
            background: 'linear-gradient(135deg, #4F46E5, #6366F1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 900, fontSize: 22,
            boxShadow: '0 4px 14px rgba(79,70,229,0.30)',
          }}>O</div>
        </div>

        {/* Animated clock icon */}
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'linear-gradient(135deg, #EEF2FF, #E0E7FF)',
          border: '2px solid #C7D2FE',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px',
          boxShadow: '0 4px 20px rgba(79,70,229,0.15)',
        }}>
          <Clock size={36} style={{ color: '#4F46E5' }} />
        </div>

        <h1 style={{
          fontSize: 22, fontWeight: 800, color: 'var(--text-primary)',
          marginBottom: 10, letterSpacing: '-0.4px',
        }}>
          Account Pending Approval
        </h1>
        <p style={{
          color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7,
          marginBottom: 28, maxWidth: 360, margin: '0 auto 28px',
        }}>
          Your registration has been received. Our Admin / HR team is reviewing your application.
          You'll be able to access the platform once approved.
        </p>

        {/* Info boxes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 11,
            background: '#EEF2FF', border: '1px solid #C7D2FE',
            borderRadius: 10, padding: '12px 16px',
          }}>
            <CheckCircle2 size={16} style={{ color: '#4F46E5', flexShrink: 0 }} />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 700, fontSize: 12.5, color: '#4338CA' }}>Registration submitted</div>
              <div style={{ fontSize: 12, color: '#6366F1' }}>Your details have been received successfully</div>
            </div>
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', gap: 11,
            background: '#FFFBEB', border: '1px solid #FDE68A',
            borderRadius: 10, padding: '12px 16px',
          }}>
            <Clock size={16} style={{ color: '#D97706', flexShrink: 0 }} />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 700, fontSize: 12.5, color: '#92400E' }}>Awaiting admin review</div>
              <div style={{ fontSize: 12, color: '#D97706' }}>Usually takes 1–2 business days</div>
            </div>
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', gap: 11,
            background: '#F0FDF4', border: '1px solid #BBF7D0',
            borderRadius: 10, padding: '12px 16px',
          }}>
            <Mail size={16} style={{ color: '#16A34A', flexShrink: 0 }} />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 700, fontSize: 12.5, color: '#14532D' }}>Check your email</div>
              <div style={{ fontSize: 12, color: '#16A34A' }}>You'll receive an email when approved</div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={handleRefresh}
            className="btn btn-secondary"
            style={{ flex: 1 }}
          >
            <RefreshCw size={14} /> Check Status
          </button>
          <button
            onClick={handleLogout}
            className="btn btn-ghost"
            style={{ flex: 1 }}
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>

        <p style={{ marginTop: 24, color: 'var(--text-muted)', fontSize: 12 }}>
          Need help? Contact your HR team for assistance.
        </p>
      </div>
    </div>
  );
}
