'use client';

import Link from 'next/link';
import {
  CheckCircle2,
  Users,
  BookOpen,
  FileText,
  Award,
  Shield,
  ArrowRight,
  Briefcase,
  LayoutDashboard,
  Zap,
} from 'lucide-react';

const features = [
  {
    icon: <Users className="w-6 h-6" />,
    title: 'Smart Employee Management',
    desc: 'Create, invite, and manage new joiners with automated workflows. Bulk import, mentor assignment, and real-time progress tracking.',
    color: '#6366f1',
    bg: '#eef2ff',
  },
  {
    icon: <BookOpen className="w-6 h-6" />,
    title: 'Rich Training & LMS',
    desc: 'Built-in LMS with video, PDF, quiz support. Track completion, scores, and generate digital certificates automatically.',
    color: '#8b5cf6',
    bg: '#f5f3ff',
  },
  {
    icon: <FileText className="w-6 h-6" />,
    title: 'Secure Document Collection',
    desc: 'Drag-and-drop document upload with verification workflows. Secure storage with signed URLs and admin review tools.',
    color: '#f43f5e',
    bg: '#fff1f2',
  },
  {
    icon: <CheckCircle2 className="w-6 h-6" />,
    title: 'Dynamic Day-1 Checklists',
    desc: 'Automated checklists based on department, designation, and office. Track each item with notes, attachments, and timestamps.',
    color: '#10b981',
    bg: '#f0fdf4',
  },
  {
    icon: <Award className="w-6 h-6" />,
    title: 'Digital ID Cards',
    desc: 'Beautiful digital employee ID cards with QR verification. Download, share, and add to digital wallets.',
    color: '#f59e0b',
    bg: '#fffbeb',
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: 'Enterprise Security',
    desc: 'Row-level security, role-based access control, encrypted storage, and complete audit logs for every action.',
    color: '#3b82f6',
    bg: '#eff6ff',
  },
];

const steps = [
  { num: '01', title: 'HR Creates Profile', desc: 'Admin creates the new joiner account and system sends an invitation email automatically.' },
  { num: '02', title: 'Pre-Joining Activities', desc: 'Employee completes profile, uploads documents, reads policies, and finishes training before Day 1.' },
  { num: '03', title: 'Day-1 Experience', desc: 'Complete the Day-1 checklist, meet the mentor, set up IT systems, and get fully onboarded.' },
  { num: '04', title: 'Fully Onboarded', desc: 'Receive digital ID card, download certificates, and join the company directory as an active employee.' },
];

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#fff' }}>
      {/* Navigation */}
      <nav style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'rgba(255,255,255,0.9)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid #e2e8f0',
        padding: '0 24px',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36,
              height: 36,
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              borderRadius: 9,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 800,
              fontSize: 16,
            }}>O</div>
            <span style={{ fontWeight: 800, fontSize: 18, color: '#0f172a' }}>OnboardPro</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link href="/login" className="btn btn-secondary">Sign In</Link>
            <Link href="/login" className="btn btn-primary">
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #6366f1 100%)',
        padding: '100px 24px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          background: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.05\'%3E%3Ccircle cx=\'30\' cy=\'30\' r=\'2\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          opacity: 0.5,
        }} />

        <div style={{ maxWidth: 800, margin: '0 auto', position: 'relative' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: 'rgba(255,255,255,0.15)',
            borderRadius: 99,
            padding: '6px 16px',
            color: 'white',
            fontSize: 13,
            fontWeight: 600,
            marginBottom: 24,
            border: '1px solid rgba(255,255,255,0.2)',
          }}>
            <Zap className="w-4 h-4" />
            Trusted by 500+ companies worldwide
          </div>

          <h1 style={{
            fontSize: 'clamp(36px, 6vw, 64px)',
            fontWeight: 900,
            color: 'white',
            lineHeight: 1.1,
            marginBottom: 24,
            letterSpacing: '-1px',
          }}>
            Welcome to Your<br />New Beginning 🎉
          </h1>

          <p style={{
            fontSize: 20,
            color: 'rgba(255,255,255,0.85)',
            marginBottom: 40,
            lineHeight: 1.7,
            maxWidth: 600,
            margin: '0 auto 40px',
          }}>
            Complete your onboarding, training, and joining formalities from one powerful platform. Designed for modern companies and their new talent.
          </p>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/login" style={{
              background: 'white',
              color: '#6366f1',
              padding: '14px 32px',
              borderRadius: 10,
              fontWeight: 700,
              fontSize: 16,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              textDecoration: 'none',
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
              transition: 'transform 0.15s, box-shadow 0.15s',
            }}>
              <LayoutDashboard className="w-5 h-5" />
              Admin Login
            </Link>
            <Link href="/login" style={{
              background: 'rgba(255,255,255,0.15)',
              color: 'white',
              padding: '14px 32px',
              borderRadius: 10,
              fontWeight: 700,
              fontSize: 16,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              textDecoration: 'none',
              border: '1px solid rgba(255,255,255,0.3)',
              transition: 'background 0.15s',
            }}>
              <Briefcase className="w-5 h-5" />
              Employee Login
            </Link>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section style={{
        background: '#0f172a',
        padding: '24px',
      }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 24 }}>
          {[
            { value: '500+', label: 'Companies' },
            { value: '50K+', label: 'Employees Onboarded' },
            { value: '98%', label: 'Completion Rate' },
            { value: '4.9★', label: 'Average Rating' },
          ].map((s) => (
            <div key={s.label} style={{ textAlign: 'center', color: 'white' }}>
              <div style={{ fontSize: 32, fontWeight: 800, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '80px 24px', background: '#f8fafc' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ fontSize: 40, fontWeight: 800, color: '#0f172a', marginBottom: 16, letterSpacing: '-0.5px' }}>
              Everything you need to onboard
            </h2>
            <p style={{ fontSize: 18, color: '#64748b', maxWidth: 600, margin: '0 auto' }}>
              A complete suite of tools to make onboarding smooth, trackable, and memorable for every new joiner.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 24 }}>
            {features.map((f) => (
              <div key={f.title} style={{
                background: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: 16,
                padding: 28,
                transition: 'box-shadow 0.2s, transform 0.2s',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.boxShadow = '0 10px 30px rgba(0,0,0,0.08)';
                (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
                (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
              }}
              >
                <div style={{
                  width: 52,
                  height: 52,
                  background: f.bg,
                  borderRadius: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: f.color,
                  marginBottom: 16,
                }}>
                  {f.icon}
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>{f.title}</h3>
                <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.7 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: '80px 24px', background: 'white' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ fontSize: 40, fontWeight: 800, color: '#0f172a', marginBottom: 16, letterSpacing: '-0.5px' }}>
              How It Works
            </h2>
            <p style={{ fontSize: 18, color: '#64748b' }}>
              From invitation to fully onboarded in 4 simple steps
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 32 }}>
            {steps.map((s, i) => (
              <div key={s.num} style={{ position: 'relative' }}>
                {i < steps.length - 1 && (
                  <div style={{
                    position: 'absolute',
                    top: 28,
                    right: -16,
                    width: 32,
                    height: 2,
                    background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                    opacity: 0.3,
                  }} />
                )}
                <div style={{
                  width: 56,
                  height: 56,
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  borderRadius: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 800,
                  fontSize: 20,
                  marginBottom: 16,
                }}>
                  {s.num}
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>{s.title}</h3>
                <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.7 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo credentials */}
      <section style={{
        padding: '60px 24px',
        background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)',
      }}>
        <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: '#dcfce7',
            border: '1px solid #bbf7d0',
            borderRadius: 99,
            padding: '4px 16px',
            color: '#15803d',
            fontSize: 13,
            fontWeight: 600,
            marginBottom: 20,
          }}>
            🎯 Demo Available
          </div>
          <h2 style={{ fontSize: 32, fontWeight: 800, color: '#0f172a', marginBottom: 12 }}>
            Try the Demo
          </h2>
          <p style={{ color: '#64748b', marginBottom: 32, fontSize: 16 }}>
            Use these credentials to explore all four role dashboards
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, maxWidth: 720, margin: '0 auto 32px' }}>
            {[
              { role: 'Super Admin', email: 'superadmin@demo.com', color: '#6366f1' },
              { role: 'Admin / HR', email: 'admin@demo.com', color: '#f43f5e' },
              { role: 'Mentor', email: 'mentor@demo.com', color: '#f59e0b' },
              { role: 'New Joiner', email: 'employee@demo.com', color: '#10b981' },
            ].map((d) => (
              <div key={d.role} style={{
                background: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                padding: 20,
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              }}>
                <div style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: d.color,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: 8,
                }}>
                  {d.role}
                </div>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4, wordBreak: 'break-all' }}>{d.email}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>Password: <strong>Demo@1234</strong></div>
              </div>
            ))}
          </div>

          <p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 24 }}>
            Run the seed script first to create demo users. See README.md for instructions.
          </p>

          <Link href="/login" className="btn btn-primary btn-lg">
            Go to Login <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        background: '#0f172a',
        color: '#64748b',
        padding: '32px 24px',
        textAlign: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{
            width: 28,
            height: 28,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            borderRadius: 7,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 800,
            fontSize: 13,
          }}>O</div>
          <span style={{ color: 'white', fontWeight: 700, fontSize: 15 }}>OnboardPro</span>
        </div>
        <p style={{ fontSize: 13 }}>
          © 2026 OnboardPro. New Joiner Onboarding & Training Platform.
        </p>
      </footer>
    </div>
  );
}
