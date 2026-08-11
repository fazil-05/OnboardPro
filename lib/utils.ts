import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, differenceInDays } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date | null | undefined, formatStr = 'dd MMM yyyy'): string {
  if (!date) return 'N/A';
  try {
    return format(new Date(date), formatStr);
  } catch {
    return 'Invalid date';
  }
}

export function formatRelativeTime(date: string | Date): string {
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  } catch {
    return 'Unknown';
  }
}

export function daysUntilJoining(joiningDate: string | null | undefined): number | null {
  if (!joiningDate) return null;
  return differenceInDays(new Date(joiningDate), new Date());
}

export function getInitials(firstName?: string, lastName?: string): string {
  const first = firstName?.charAt(0)?.toUpperCase() || '';
  const last = lastName?.charAt(0)?.toUpperCase() || '';
  return first + last || '?';
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    // Document statuses
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    uploaded: 'bg-blue-100 text-blue-800 border-blue-200',
    under_review: 'bg-purple-100 text-purple-800 border-purple-200',
    verified: 'bg-green-100 text-green-800 border-green-200',
    rejected: 'bg-red-100 text-red-800 border-red-200',
    // Training statuses
    not_started: 'bg-gray-100 text-gray-700 border-gray-200',
    in_progress: 'bg-blue-100 text-blue-800 border-blue-200',
    completed: 'bg-green-100 text-green-800 border-green-200',
    overdue: 'bg-red-100 text-red-800 border-red-200',
    // Task statuses
    open: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    resolved: 'bg-green-100 text-green-800 border-green-200',
    closed: 'bg-gray-100 text-gray-700 border-gray-200',
    // Employee status
    invited: 'bg-purple-100 text-purple-800 border-purple-200',
    pending_approval: 'bg-orange-100 text-orange-800 border-orange-200',
    profile_pending: 'bg-orange-100 text-orange-800 border-orange-200',
    pre_onboarding: 'bg-blue-100 text-blue-800 border-blue-200',
    joining_soon: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    joining_today: 'bg-pink-100 text-pink-800 border-pink-200',
    onboarding: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    training_pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    documents_pending: 'bg-orange-100 text-orange-800 border-orange-200',
    active: 'bg-green-100 text-green-800 border-green-200',
    inactive: 'bg-gray-100 text-gray-700 border-gray-200',
    // Priority
    low: 'bg-gray-100 text-gray-700 border-gray-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    high: 'bg-orange-100 text-orange-800 border-orange-200',
    urgent: 'bg-red-100 text-red-800 border-red-200',
  };
  return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200';
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    not_started: 'Not Started',
    in_progress: 'In Progress',
    under_review: 'Under Review',
    pending_approval: 'Pending Approval',
    profile_pending: 'Profile Pending',
    pre_onboarding: 'Pre-Onboarding',
    joining_soon: 'Joining Soon',
    joining_today: 'Joining Today',
    training_pending: 'Training Pending',
    documents_pending: 'Docs Pending',
  };
  return labels[status] || status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + '...';
}

export function generateCertificateNumber(): string {
  const prefix = 'CERT';
  const year = new Date().getFullYear();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${year}-${random}`;
}

export function generateCardNumber(employeeId: string): string {
  return `ID-${employeeId || Math.random().toString(36).substring(2, 8).toUpperCase()}`;
}

export function calculateProgressColor(percentage: number): string {
  if (percentage >= 80) return '#10b981'; // green
  if (percentage >= 50) return '#f59e0b'; // amber
  return '#ef4444'; // red
}

export const DOCUMENT_CATEGORIES: Record<string, string[]> = {
  HR: ['Employee Handbook', 'Leave Policy', 'Holiday Calendar', 'Attendance Policy', 'Code of Conduct'],
  IT: ['IT Security Policy', 'Password Policy', 'Device Policy', 'Email Policy', 'VPN Policy'],
  Workplace: ['Office Rules', "Do's & Don'ts", 'Safety Guidelines', 'Dress Code'],
  Benefits: ['Insurance Guide', 'Salary Information', 'PF Information', 'Gratuity Information'],
};
