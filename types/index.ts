// ============================================================
// TypeScript Types for OnboardPro
// ============================================================

export type UserRole = 'super_admin' | 'admin' | 'mentor' | 'employee';
export type UserStatus = 'invited' | 'active' | 'inactive' | 'suspended' | 'pending_approval';
export type EmployeeStatus =
  | 'invited'
  | 'pending_approval'
  | 'profile_pending'
  | 'pre_onboarding'
  | 'joining_soon'
  | 'joining_today'
  | 'onboarding'
  | 'training_pending'
  | 'documents_pending'
  | 'completed'
  | 'active'
  | 'inactive';
export type DocumentStatus = 'pending' | 'uploaded' | 'under_review' | 'verified' | 'rejected';
export type TrainingStatus = 'not_started' | 'in_progress' | 'completed' | 'overdue';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'overdue';
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type ContentType = 'video' | 'pdf' | 'document' | 'presentation' | 'audio' | 'text' | 'external_url' | 'quiz' | 'assessment';
export type QuestionType = 'multiple_choice' | 'single_choice' | 'true_false';
export type ChecklistStatus = 'pending' | 'in_progress' | 'completed';
export type NotificationType = 'info' | 'warning' | 'success' | 'error' | 'reminder';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
  last_login?: string;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: string;
  name: string;
  code?: string;
  description?: string;
  head_id?: string;
  color?: string;
  created_at: string;
  updated_at: string;
}

export interface Office {
  id: string;
  name: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
  timezone?: string;
  latitude?: number;
  longitude?: number;
  contact_phone?: string;
  hr_contact?: string;
  it_contact?: string;
  emergency_contact?: string;
  office_timings?: string;
  working_days?: string;
  parking_info?: string;
  cafeteria_info?: string;
  reception_contact?: string;
  security_contact?: string;
  created_at: string;
  updated_at: string;
}

export interface EmployeeProfile {
  id: string;
  user_id: string;
  employee_id?: string;
  first_name: string;
  last_name?: string;
  preferred_name?: string;
  date_of_birth?: string;
  gender?: string;
  profile_photo?: string;
  photo_url?: string;
  mobile_number?: string;
  personal_email?: string;
  current_address?: string;
  permanent_address?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
  emergency_contact_name?: string;
  emergency_contact_number?: string;
  emergency_contact_relation?: string;
  qualification?: string;
  institution?: string;
  graduation_year?: number;
  specialization?: string;
  previous_company?: string;
  total_experience?: string;
  previous_designation?: string;
  previous_employer_details?: string;
  bank_name?: string;
  account_number?: string;
  ifsc_code?: string;
  account_holder_name?: string;
  joining_date?: string;
  department_id?: string;
  designation?: string;
  office_id?: string;
  manager_id?: string;
  mentor_id?: string;
  employment_type?: string;
  work_location?: string;
  employee_status: EmployeeStatus;
  profile_completion: number;
  onboarding_completion: number;
  profile_completed: boolean;
  documents_completed: boolean;
  training_completed: boolean;
  policies_completed: boolean;
  checklist_completed: boolean;
  created_at: string;
  updated_at: string;
  // Joined fields
  department?: Department;
  office?: Office;
  manager?: User;
  mentor?: User;
  user?: User;
}

export interface Mentor {
  id: string;
  user_id: string;
  department_id?: string;
  bio?: string;
  specialization?: string;
  max_mentees: number;
  is_active: boolean;
  created_at: string;
  user?: User;
  department?: Department;
}

export interface DocumentType {
  id: string;
  name: string;
  description?: string;
  is_mandatory: boolean;
  category: string;
  accepted_formats: string[];
  max_size_mb: number;
  display_order: number;
  created_at: string;
}

export interface EmployeeDocument {
  id: string;
  employee_id: string;
  document_type_id?: string;
  document_type_name: string;
  file_url?: string;
  file_name?: string;
  file_size?: number;
  status: DocumentStatus;
  rejection_reason?: string;
  verified_by?: string;
  verified_at?: string;
  uploaded_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  document_type?: DocumentType;
  verified_by_user?: User;
}

export interface TrainingModule {
  id: string;
  title: string;
  description?: string;
  category?: string;
  thumbnail_url?: string;
  content_type: ContentType;
  content_url?: string;
  duration_minutes: number;
  is_mandatory: boolean;
  passing_score: number;
  status: string;
  order_index: number;
  created_by?: string;
  published_at?: string;
  expires_at?: string;
  target_departments?: string[];
  target_designations?: string[];
  created_at: string;
  updated_at: string;
  quiz?: Quiz;
}

export interface TrainingAssignment {
  id: string;
  employee_id: string;
  training_id: string;
  assigned_at: string;
  due_date?: string;
  status: TrainingStatus;
  progress: number;
  completed_at?: string;
  training?: TrainingModule;
}

export interface TrainingProgress {
  id: string;
  employee_id: string;
  training_id: string;
  progress_percentage: number;
  time_spent_minutes: number;
  last_position: number;
  completed_at?: string;
  last_accessed: string;
  created_at: string;
  updated_at: string;
}

export interface Quiz {
  id: string;
  training_id: string;
  title: string;
  description?: string;
  passing_score: number;
  time_limit_minutes?: number;
  max_attempts: number;
  randomize_questions: boolean;
  show_correct_answers: boolean;
  created_at: string;
  updated_at: string;
  questions?: QuizQuestion[];
}

export interface QuizQuestion {
  id: string;
  quiz_id: string;
  question: string;
  question_type: QuestionType;
  marks: number;
  explanation?: string;
  order_index: number;
  created_at: string;
  options?: QuizOption[];
}

export interface QuizOption {
  id: string;
  question_id: string;
  option_text: string;
  is_correct: boolean;
  order_index: number;
}

export interface QuizAttempt {
  id: string;
  employee_id: string;
  quiz_id: string;
  score: number;
  total_marks: number;
  percentage: number;
  passed: boolean;
  attempt_number: number;
  time_taken_minutes?: number;
  answers?: Record<string, string | string[]>;
  completed_at: string;
  created_at: string;
}

export interface Policy {
  id: string;
  title: string;
  category: string;
  content?: string;
  file_url?: string;
  is_mandatory: boolean;
  version: string;
  published_at: string;
  expires_at?: string;
  target_departments?: string[];
  created_by?: string;
  created_at: string;
  updated_at: string;
  acknowledged?: boolean;
}

export interface PolicyAcknowledgement {
  id: string;
  employee_id: string;
  policy_id: string;
  acknowledged_at: string;
}

export interface Checklist {
  id: string;
  title: string;
  description?: string;
  department_id?: string;
  office_id?: string;
  employment_type?: string;
  is_default: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
  items?: ChecklistItem[];
}

export interface ChecklistItem {
  id: string;
  checklist_id: string;
  title: string;
  description?: string;
  category: string;
  assigned_role: string;
  is_mandatory: boolean;
  order_index: number;
  display_order: number;
  created_at: string;
  completed?: boolean;
  completed_at?: string;
  notes?: string;
}

export interface EmployeeChecklist {
  id: string;
  employee_id: string;
  checklist_id: string;
  status: ChecklistStatus;
  assigned_at: string;
  completed_at?: string;
  checklist?: Checklist;
}

export interface ChecklistCompletion {
  id: string;
  employee_id: string;
  checklist_item_id: string;
  completed: boolean;
  completed_at?: string;
  notes?: string;
  attachment_url?: string;
  completed_by?: string;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  employee_id: string;
  assigned_to?: string;
  created_by?: string;
  title: string;
  description?: string;
  due_date?: string;
  priority: TaskPriority;
  status: TaskStatus;
  department_id?: string;
  attachment_url?: string;
  completed_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  assigned_to_user?: User;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  is_read: boolean;
  action_url?: string;
  created_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  target_type: string;
  target_department_id?: string;
  target_office_id?: string;
  target_user_id?: string;
  created_by?: string;
  published_at: string;
  expires_at?: string;
  is_pinned: boolean;
  created_at: string;
}

export interface SupportTicket {
  id: string;
  employee_id: string;
  category: string;
  subject: string;
  description?: string;
  priority: TaskPriority;
  status: TicketStatus;
  assigned_to?: string;
  attachment_url?: string;
  resolution_notes?: string;
  resolved_at?: string;
  created_at: string;
  updated_at: string;
}

export interface DigitalIdCard {
  id: string;
  employee_id: string;
  card_number: string;
  qr_token: string;
  is_active: boolean;
  issued_at: string;
  expires_at?: string;
  created_at: string;
}

export interface Certificate {
  id: string;
  employee_id: string;
  training_id: string;
  certificate_number: string;
  score?: number;
  issued_at: string;
  expires_at?: string;
  is_valid: boolean;
  created_at: string;
  training?: TrainingModule;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  action: string;
  entity_type?: string;
  entity_id?: string;
  metadata?: Record<string, unknown>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
  user?: User;
}

export interface MentorNote {
  id: string;
  mentor_id: string;
  employee_id: string;
  note: string;
  is_private: boolean;
  created_at: string;
  updated_at: string;
}

export interface OnboardingResource {
  id: string;
  title: string;
  description?: string;
  category: string;
  subcategory?: string;
  file_url?: string;
  external_url?: string;
  content_type: string;
  thumbnail_url?: string;
  is_active: boolean;
  display_order: number;
  target_departments?: string[];
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface CompanySettings {
  id: string;
  company_name: string;
  logo_url?: string;
  favicon_url?: string;
  primary_color: string;
  accent_color: string;
  contact_email?: string;
  contact_phone?: string;
  address?: string;
  website?: string;
  default_passing_score: number;
  max_quiz_attempts: number;
  max_file_size_mb: number;
  allowed_extensions: string[];
  email_notifications_enabled: boolean;
  reminder_frequency_days: number;
  onboarding_completion_threshold: number;
  created_at: string;
  updated_at: string;
}

// Dashboard stats types
export interface AdminDashboardStats {
  totalJoiners: number;
  joiningToday: number;
  joiningThisWeek: number;
  joiningThisMonth: number;
  preJoiningPending: number;
  onboardingInProgress: number;
  trainingPending: number;
  trainingCompleted: number;
  documentsPending: number;
  documentsVerified: number;
  fullyOnboarded: number;
  overdueTasks: number;
  averageCompletionRate: number;
}

export interface OnboardingProgress {
  profile: number;
  documents: number;
  training: number;
  policies: number;
  checklist: number;
  overall: number;
}
