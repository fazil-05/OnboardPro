'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { HelpCircle, Send, CheckCircle2, Loader2, MessageSquare } from 'lucide-react';

const CATEGORIES = ['IT Support', 'HR Query', 'Payroll', 'Documents', 'Training', 'Facilities', 'Other'];

export default function SupportPage() {
  const [form, setForm] = useState({ subject: '', category: 'HR Query', description: '', priority: 'medium' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('employee_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();
      if (!profile) return;

      const { error: err } = await supabase.from('support_tickets').insert({
        employee_id: profile.id,
        category: form.category,
        subject: form.subject,
        description: form.description,
        priority: form.priority,
        status: 'open',
      });

      if (err) throw err;

      await supabase.from('notifications').insert({
        user_id: user.id,
        title: '✅ Support Ticket Submitted',
        message: `Your support ticket "${form.subject}" has been submitted. Our team will respond within 24 hours.`,
        type: 'success',
      });

      setSuccess(true);
      setForm({ subject: '', category: 'HR Query', description: '', priority: 'medium' });
    } catch (err) {
      setError('Failed to submit ticket. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">Help & Support</h1>
        <p className="page-subtitle">Need help? Submit a ticket and our team will assist you</p>
      </div>

      {/* Quick help cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { emoji: '📚', title: 'Training Issues', desc: 'Can\'t access training modules or quiz problems' },
          { emoji: '📄', title: 'Document Help', desc: 'Issues with document upload or verification' },
          { emoji: '💻', title: 'IT Support', desc: 'Email, laptop, or system access issues' },
        ].map((item) => (
          <div key={item.title} className="card" style={{ padding: '16px', textAlign: 'center', cursor: 'pointer' }}
            onClick={() => setForm((prev) => ({ ...prev, subject: item.title, category: item.title.includes('IT') ? 'IT Support' : item.title.includes('Doc') ? 'Documents' : 'Training' }))}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{item.emoji}</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{item.title}</div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>{item.desc}</div>
          </div>
        ))}
      </div>

      {success && (
        <div className="alert alert-success" style={{ marginBottom: 20 }}>
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span><strong>Ticket submitted!</strong> Our team will respond within 24 business hours.</span>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MessageSquare className="w-5 h-5" style={{ color: '#6366f1' }} />
            <h3 style={{ fontWeight: 700, fontSize: 15 }}>Submit a Support Ticket</h3>
          </div>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            {error && <div className="alert alert-danger" style={{ marginBottom: 16 }}>{error}</div>}

            <div className="grid-2">
              <div className="form-group">
                <label className="label">Category *</label>
                <select className="input" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="label">Priority</label>
                <select className="input" value={form.priority} onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="label">Subject *</label>
              <input type="text" className="input" placeholder="Brief description of your issue" value={form.subject}
                onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))} required />
            </div>

            <div className="form-group">
              <label className="label">Description *</label>
              <textarea className="input" placeholder="Please provide as much detail as possible..." value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                style={{ minHeight: 120, resize: 'vertical' }} required />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</> : <><Send className="w-4 h-4" /> Submit Ticket</>}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="alert alert-info" style={{ marginTop: 20 }}>
        <HelpCircle className="w-4 h-4 flex-shrink-0" />
        <div>
          <strong>Response time:</strong> Our HR team typically responds within 1 business day.
          For urgent IT issues, contact your IT helpdesk directly at the number listed in Office Details.
        </div>
      </div>
    </div>
  );
}
