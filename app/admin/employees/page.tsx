'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeTables } from '@/lib/hooks/useRealtime';
import {
  Search, Filter, UserPlus, Eye, Edit, MoreVertical,
  Download, Send, ChevronLeft, ChevronRight, Loader2, X,
  CheckCircle2, XCircle, Upload, RefreshCw, Users,
} from 'lucide-react';
import { formatDate, getStatusColor, getStatusLabel, getInitials } from '@/lib/utils';
import type { EmployeeProfile, Department, Office } from '@/types';

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'invited', label: 'Invited' },
  { value: 'profile_pending', label: 'Profile Pending' },
  { value: 'pre_onboarding', label: 'Pre-Onboarding' },
  { value: 'joining_soon', label: 'Joining Soon' },
  { value: 'joining_today', label: 'Joining Today' },
  { value: 'onboarding', label: 'Onboarding' },
  { value: 'completed', label: 'Completed' },
  { value: 'active', label: 'Active' },
];

const PAGE_SIZE = 10;

export default function EmployeesPage() {
  const router = useRouter();
  const [employees, setEmployees] = useState<EmployeeProfile[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [offices, setOffices] = useState<Office[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [officeFilter, setOfficeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeProfile | null>(null);
  const [showActionMenu, setShowActionMenu] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();

    let query = supabase
      .from('employee_profiles')
      .select(`
        *,
        department:departments(id, name),
        office:offices(id, name),
        user:users(email, role, status)
      `, { count: 'exact' });

    if (search) {
      query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,employee_id.ilike.%${search}%,designation.ilike.%${search}%`);
    }
    if (statusFilter) query = query.eq('employee_status', statusFilter);
    if (departmentFilter) query = query.eq('department_id', departmentFilter);
    if (officeFilter) query = query.eq('office_id', officeFilter);

    const from = (page - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    const { data, count } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    setEmployees((data as EmployeeProfile[]) || []);
    setTotalCount(count || 0);
    setLoading(false);
  }, [search, statusFilter, departmentFilter, officeFilter, page]);

  useEffect(() => {
    const fetchMeta = async () => {
      const supabase = createClient();
      const [{ data: depts }, { data: offs }] = await Promise.all([
        supabase.from('departments').select('*').order('name'),
        supabase.from('offices').select('*').order('name'),
      ]);
      setDepartments(depts || []);
      setOffices(offs || []);
    };
    fetchMeta();
  }, []);

  useRealtimeTables(['employee_profiles'], fetchEmployees, 'admin-emp');

  useEffect(() => {
    const timer = setTimeout(fetchEmployees, 300);
    return () => clearTimeout(timer);
  }, [fetchEmployees]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const sendReminder = async (employeeId: string, userId: string) => {
    setActionLoading(employeeId);
    const supabase = createClient();
    await supabase.from('notifications').insert({
      user_id: userId,
      title: 'Reminder: Complete Your Onboarding',
      message: 'You have pending onboarding activities. Please log in to complete your profile, documents, and training.',
      type: 'reminder',
    });
    setActionLoading(null);
    setShowActionMenu(null);
    alert('Reminder sent successfully!');
  };

  const exportCSV = () => {
    const headers = ['Name', 'Employee ID', 'Email', 'Department', 'Designation', 'Joining Date', 'Status', 'Completion'];
    const rows = employees.map((e) => [
      `${e.first_name} ${e.last_name || ''}`,
      e.employee_id || '',
      (e.user as { email?: string })?.email || '',
      (e.department as { name?: string })?.name || '',
      e.designation || '',
      e.joining_date || '',
      e.employee_status,
      `${e.onboarding_completion}%`,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `employees-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 className="page-title">New Joiners</h1>
          <p className="page-subtitle">
            {totalCount} employee{totalCount !== 1 ? 's' : ''} total
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={exportCSV} className="btn btn-secondary">
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <Link href="/admin/employees/new" className="btn btn-primary">
            <UserPlus className="w-4 h-4" />
            Add New Joiner
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body" style={{ padding: 16 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
              <Search style={{ width: 16, height: 16 }} />
              <input
                type="text"
                className="input"
                placeholder="Search by name, ID, designation..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>

            <select
              className="input"
              style={{ width: 180 }}
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            >
              {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>

            <select
              className="input"
              style={{ width: 180 }}
              value={departmentFilter}
              onChange={(e) => { setDepartmentFilter(e.target.value); setPage(1); }}
            >
              <option value="">All Departments</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>

            <select
              className="input"
              style={{ width: 160 }}
              value={officeFilter}
              onChange={(e) => { setOfficeFilter(e.target.value); setPage(1); }}
            >
              <option value="">All Offices</option>
              {offices.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>

            {(search || statusFilter || departmentFilter || officeFilter) && (
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => { setSearch(''); setStatusFilter(''); setDepartmentFilter(''); setOfficeFilter(''); setPage(1); }}
              >
                <X className="w-4 h-4" /> Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
            <Loader2 className="w-6 h-6 animate-spin" style={{ color: '#6366f1' }} />
          </div>
        ) : employees.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Users style={{ width: 32, height: 32 }} />
            </div>
            <h3>No employees found</h3>
            <p>
              {search || statusFilter || departmentFilter ? 'No employees match your filters. Try adjusting your search.' : 'Get started by adding your first new joiner.'}
            </p>
            {!search && !statusFilter && (
              <Link href="/admin/employees/new" className="btn btn-primary">
                <UserPlus className="w-4 h-4" />
                Add New Joiner
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>ID</th>
                    <th>Department</th>
                    <th>Joining Date</th>
                    <th>Status</th>
                    <th>Profile</th>
                    <th>Docs</th>
                    <th>Training</th>
                    <th>Progress</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => (
                    <tr key={emp.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 38, height: 38,
                            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                            borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'white', fontWeight: 700, fontSize: 14, flexShrink: 0,
                          }}>
                            {getInitials(emp.first_name, emp.last_name)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: '#0f172a', fontSize: 14 }}>
                              {emp.first_name} {emp.last_name}
                            </div>
                            <div style={{ fontSize: 12, color: '#64748b' }}>
                              {(emp.user as { email?: string })?.email || 'No email'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontSize: 13, color: '#64748b', fontFamily: 'monospace' }}>
                        {emp.employee_id || '—'}
                      </td>
                      <td style={{ fontSize: 13, color: '#64748b' }}>
                        {(emp.department as { name?: string })?.name || '—'}
                      </td>
                      <td style={{ fontSize: 13, color: '#64748b', whiteSpace: 'nowrap' }}>
                        {emp.joining_date ? formatDate(emp.joining_date) : '—'}
                      </td>
                      <td>
                        <span className={`badge ${getStatusColor(emp.employee_status)}`} style={{ fontSize: 11 }}>
                          {getStatusLabel(emp.employee_status)}
                        </span>
                      </td>
                      <td>
                        {emp.profile_completed
                          ? <CheckCircle2 className="w-4 h-4" style={{ color: '#10b981' }} />
                          : <XCircle className="w-4 h-4" style={{ color: '#e2e8f0' }} />}
                      </td>
                      <td>
                        {emp.documents_completed
                          ? <CheckCircle2 className="w-4 h-4" style={{ color: '#10b981' }} />
                          : <XCircle className="w-4 h-4" style={{ color: '#e2e8f0' }} />}
                      </td>
                      <td>
                        {emp.training_completed
                          ? <CheckCircle2 className="w-4 h-4" style={{ color: '#10b981' }} />
                          : <XCircle className="w-4 h-4" style={{ color: '#e2e8f0' }} />}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 90 }}>
                          <div className="progress-bar" style={{ flex: 1 }}>
                            <div
                              className={`progress-bar-fill ${
                                emp.onboarding_completion >= 80 ? 'green' :
                                emp.onboarding_completion >= 50 ? 'amber' : 'red'
                              }`}
                              style={{ width: `${emp.onboarding_completion || 0}%` }}
                            />
                          </div>
                          <span style={{ fontSize: 11, color: '#64748b', fontWeight: 700, width: 30 }}>
                            {emp.onboarding_completion || 0}%
                          </span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                          <Link href={`/admin/employees/${emp.id}`} className="btn btn-ghost btn-sm btn-icon" title="View">
                            <Eye className="w-4 h-4" />
                          </Link>
                          <div style={{ position: 'relative' }}>
                            <button
                              className="btn btn-ghost btn-sm btn-icon"
                              onClick={() => setShowActionMenu(showActionMenu === emp.id ? null : emp.id)}
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            {showActionMenu === emp.id && (
                              <div style={{
                                position: 'absolute', right: 0, top: '100%', marginTop: 4,
                                background: 'white', border: '1px solid #e2e8f0', borderRadius: 10,
                                boxShadow: '0 8px 24px rgba(0,0,0,0.1)', zIndex: 20,
                                minWidth: 180, padding: 6,
                              }}>
                                <Link href={`/admin/employees/${emp.id}`}
                                  style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 6, color: '#0f172a', textDecoration: 'none', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}
                                  onClick={() => setShowActionMenu(null)}
                                >
                                  <Eye className="w-4 h-4" /> View Profile
                                </Link>
                                <button
                                  style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 6, color: '#0f172a', fontSize: 13, fontWeight: 500, cursor: 'pointer', width: '100%', background: 'none', border: 'none' }}
                                  onClick={() => {
                                    if (emp.user) sendReminder(emp.id, (emp.user as { id?: string })?.id || '');
                                  }}
                                  disabled={actionLoading === emp.id}
                                >
                                  {actionLoading === emp.id
                                    ? <Loader2 className="w-4 h-4 animate-spin" />
                                    : <Send className="w-4 h-4" />}
                                  Send Reminder
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '16px 24px', borderTop: '1px solid #e2e8f0',
            }}>
              <span style={{ fontSize: 13, color: '#64748b' }}>
                Showing {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, totalCount)} of {totalCount} employees
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" onClick={() => setPage(page - 1)} disabled={page === 1}>
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>
                <span style={{ padding: '6px 14px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, fontWeight: 600 }}>
                  {page} / {totalPages || 1}
                </span>
                <button className="btn btn-secondary btn-sm" onClick={() => setPage(page + 1)} disabled={page >= totalPages}>
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
