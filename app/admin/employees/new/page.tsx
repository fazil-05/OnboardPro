'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, UserPlus, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { Department, Office, User } from '@/types';

export default function NewEmployeePage() {
  const router = useRouter();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [offices, setOffices] = useState<Office[]>([]);
  const [mentors, setMentors] = useState<User[]>([]);
  const [managers, setManagers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    joiningDate: '',
    department: '',
    designation: '',
    office: '',
    employmentType: 'full_time',
    manager: '',
    mentor: '',
    workLocation: 'office',
    sendInvite: true,
  });

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();
      const [{ data: depts }, { data: offs }, { data: mnt }, { data: mgr }] = await Promise.all([
        supabase.from('departments').select('*').order('name'),
        supabase.from('offices').select('*').order('name'),
        supabase.from('users').select('*').eq('role', 'mentor').eq('status', 'active'),
        supabase.from('users').select('*').in('role', ['admin', 'super_admin']).eq('status', 'active'),
      ]);
      setDepartments(depts || []);
      setOffices(offs || []);
      setMentors(mnt || []);
      setManagers(mgr || []);
    };
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to create employee');
        return;
      }

      setSuccess(true);
      setTimeout(() => router.push(`/admin/employees/${data.employeeId}`), 1500);
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  if (success) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 64, height: 64, background: '#f0fdf4', borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
          }}>
            <CheckCircle2 className="w-8 h-8" style={{ color: '#10b981' }} />
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>Employee Created!</h2>
          <p style={{ color: '#64748b' }}>Redirecting to employee profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <Link href="/admin/employees" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>
          <ArrowLeft className="w-4 h-4" /> Back to Employees
        </Link>
        <h1 className="page-title">Add New Joiner</h1>
        <p className="page-subtitle">Create a new employee account and send an invitation email</p>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: 20 }}>
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>Personal Information</h3>
          </div>
          <div className="card-body">
            <div className="grid-2">
              <div className="form-group">
                <label className="label" htmlFor="firstName">First Name *</label>
                <input id="firstName" type="text" className="input" placeholder="John" value={form.firstName}
                  onChange={(e) => handleChange('firstName', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="label" htmlFor="lastName">Last Name</label>
                <input id="lastName" type="text" className="input" placeholder="Doe" value={form.lastName}
                  onChange={(e) => handleChange('lastName', e.target.value)} />
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="label" htmlFor="email">Work Email *</label>
                <input id="email" type="email" className="input" placeholder="john.doe@company.com" value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="label" htmlFor="phone">Phone Number</label>
                <input id="phone" type="tel" className="input" placeholder="+91 9876543210" value={form.phone}
                  onChange={(e) => handleChange('phone', e.target.value)} />
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <h3 style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>Work Information</h3>
          </div>
          <div className="card-body">
            <div className="grid-2">
              <div className="form-group">
                <label className="label" htmlFor="joiningDate">Joining Date *</label>
                <input id="joiningDate" type="date" className="input" value={form.joiningDate}
                  onChange={(e) => handleChange('joiningDate', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="label" htmlFor="designation">Designation *</label>
                <input id="designation" type="text" className="input" placeholder="Software Engineer" value={form.designation}
                  onChange={(e) => handleChange('designation', e.target.value)} required />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="label" htmlFor="department">Department *</label>
                <select id="department" className="input" value={form.department}
                  onChange={(e) => handleChange('department', e.target.value)} required>
                  <option value="">Select Department</option>
                  {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="label" htmlFor="office">Office *</label>
                <select id="office" className="input" value={form.office}
                  onChange={(e) => handleChange('office', e.target.value)} required>
                  <option value="">Select Office</option>
                  {offices.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="label" htmlFor="employmentType">Employment Type</label>
                <select id="employmentType" className="input" value={form.employmentType}
                  onChange={(e) => handleChange('employmentType', e.target.value)}>
                  <option value="full_time">Full Time</option>
                  <option value="part_time">Part Time</option>
                  <option value="contract">Contract</option>
                  <option value="intern">Intern</option>
                </select>
              </div>
              <div className="form-group">
                <label className="label" htmlFor="workLocation">Work Location</label>
                <select id="workLocation" className="input" value={form.workLocation}
                  onChange={(e) => handleChange('workLocation', e.target.value)}>
                  <option value="office">Office</option>
                  <option value="remote">Remote</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="label" htmlFor="mentor">Assign Mentor</label>
                <select id="mentor" className="input" value={form.mentor}
                  onChange={(e) => handleChange('mentor', e.target.value)}>
                  <option value="">Select Mentor (optional)</option>
                  {mentors.map((m) => (
                    <option key={m.id} value={m.id}>{m.first_name} {m.last_name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="label" htmlFor="manager">Reporting Manager</label>
                <select id="manager" className="input" value={form.manager}
                  onChange={(e) => handleChange('manager', e.target.value)}>
                  <option value="">Select Manager (optional)</option>
                  {managers.map((m) => (
                    <option key={m.id} value={m.id}>{m.first_name} {m.last_name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-body">
            <label style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.sendInvite}
                onChange={(e) => handleChange('sendInvite', e.target.checked)}
                style={{ width: 18, height: 18, accentColor: '#6366f1' }}
              />
              <div>
                <div style={{ fontWeight: 600, color: '#0f172a', fontSize: 14 }}>
                  Send invitation email
                </div>
                <div style={{ fontSize: 13, color: '#64748b' }}>
                  The employee will receive an email with a link to set up their password and start onboarding.
                </div>
              </div>
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <Link href="/admin/employees" className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Creating...</>
            ) : (
              <><UserPlus className="w-4 h-4" /> Create New Joiner</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
