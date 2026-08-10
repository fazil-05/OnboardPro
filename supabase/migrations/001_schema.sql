-- ============================================================
-- OnboardPro Database Schema
-- Run this in Supabase SQL Editor
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE user_role AS ENUM ('super_admin', 'admin', 'mentor', 'employee');
CREATE TYPE user_status AS ENUM ('invited', 'active', 'inactive', 'suspended');
CREATE TYPE employee_status AS ENUM (
  'invited', 'profile_pending', 'pre_onboarding', 'joining_soon',
  'joining_today', 'onboarding', 'training_pending', 'documents_pending',
  'completed', 'active', 'inactive'
);
CREATE TYPE document_status AS ENUM ('pending', 'uploaded', 'under_review', 'verified', 'rejected');
CREATE TYPE training_status AS ENUM ('not_started', 'in_progress', 'completed', 'overdue');
CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE task_status AS ENUM ('pending', 'in_progress', 'completed', 'overdue');
CREATE TYPE ticket_status AS ENUM ('open', 'in_progress', 'resolved', 'closed');
CREATE TYPE ticket_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE content_type AS ENUM ('video', 'pdf', 'document', 'presentation', 'audio', 'text', 'external_url', 'quiz', 'assessment');
CREATE TYPE question_type AS ENUM ('multiple_choice', 'single_choice', 'true_false');
CREATE TYPE checklist_status AS ENUM ('pending', 'in_progress', 'completed');
CREATE TYPE announcement_target AS ENUM ('everyone', 'new_joiners', 'department', 'office', 'specific');
CREATE TYPE notification_type AS ENUM ('info', 'warning', 'success', 'error', 'reminder');

-- ============================================================
-- COMPANY SETTINGS
-- ============================================================

CREATE TABLE company_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name TEXT NOT NULL DEFAULT 'OnboardPro',
  logo_url TEXT,
  favicon_url TEXT,
  primary_color TEXT DEFAULT '#6366f1',
  accent_color TEXT DEFAULT '#8b5cf6',
  contact_email TEXT,
  contact_phone TEXT,
  address TEXT,
  website TEXT,
  default_passing_score INTEGER DEFAULT 70,
  max_quiz_attempts INTEGER DEFAULT 3,
  max_file_size_mb INTEGER DEFAULT 10,
  allowed_extensions TEXT[] DEFAULT ARRAY['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx'],
  email_notifications_enabled BOOLEAN DEFAULT true,
  reminder_frequency_days INTEGER DEFAULT 3,
  onboarding_completion_threshold INTEGER DEFAULT 100,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default settings
INSERT INTO company_settings (company_name, primary_color) VALUES ('OnboardPro Demo', '#6366f1');

-- ============================================================
-- USERS (extends auth.users)
-- ============================================================

CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  role user_role NOT NULL DEFAULT 'employee',
  status user_status NOT NULL DEFAULT 'invited',
  first_name TEXT,
  last_name TEXT,
  avatar_url TEXT,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- DEPARTMENTS
-- ============================================================

CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  head_id UUID REFERENCES users(id),
  color TEXT DEFAULT '#6366f1',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- OFFICES
-- ============================================================

CREATE TABLE offices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  address TEXT,
  city TEXT,
  state TEXT,
  country TEXT DEFAULT 'India',
  pincode TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  contact_phone TEXT,
  hr_contact TEXT,
  it_contact TEXT,
  emergency_contact TEXT,
  office_timings TEXT DEFAULT '9:00 AM - 6:00 PM',
  working_days TEXT DEFAULT 'Monday - Friday',
  parking_info TEXT,
  cafeteria_info TEXT,
  reception_contact TEXT,
  security_contact TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- EMPLOYEE PROFILES
-- ============================================================

CREATE TABLE employee_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  employee_id TEXT UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT,
  preferred_name TEXT,
  date_of_birth DATE,
  gender TEXT,
  profile_photo TEXT,
  mobile_number TEXT,
  personal_email TEXT,
  -- Address
  current_address TEXT,
  permanent_address TEXT,
  city TEXT,
  state TEXT,
  country TEXT,
  pincode TEXT,
  -- Emergency Contact
  emergency_contact_name TEXT,
  emergency_contact_number TEXT,
  emergency_contact_relation TEXT,
  -- Education
  qualification TEXT,
  institution TEXT,
  graduation_year INTEGER,
  specialization TEXT,
  -- Previous Employment
  previous_company TEXT,
  total_experience TEXT,
  previous_designation TEXT,
  previous_employer_details TEXT,
  -- Banking
  bank_name TEXT,
  account_number TEXT,
  ifsc_code TEXT,
  account_holder_name TEXT,
  -- Work Information
  joining_date DATE,
  department_id UUID REFERENCES departments(id),
  designation TEXT,
  office_id UUID REFERENCES offices(id),
  manager_id UUID REFERENCES users(id),
  mentor_id UUID REFERENCES users(id),
  employment_type TEXT DEFAULT 'full_time',
  work_location TEXT DEFAULT 'office',
  -- Status
  employee_status employee_status DEFAULT 'invited',
  profile_completion INTEGER DEFAULT 0,
  onboarding_completion INTEGER DEFAULT 0,
  -- Onboarding progress weights
  profile_completed BOOLEAN DEFAULT false,
  documents_completed BOOLEAN DEFAULT false,
  training_completed BOOLEAN DEFAULT false,
  policies_completed BOOLEAN DEFAULT false,
  checklist_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MENTORS
-- ============================================================

CREATE TABLE mentors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  department_id UUID REFERENCES departments(id),
  bio TEXT,
  specialization TEXT,
  max_mentees INTEGER DEFAULT 5,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- DOCUMENT TYPES
-- ============================================================

CREATE TABLE document_types (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  is_mandatory BOOLEAN DEFAULT true,
  category TEXT DEFAULT 'identity',
  accepted_formats TEXT[] DEFAULT ARRAY['pdf', 'jpg', 'jpeg', 'png'],
  max_size_mb INTEGER DEFAULT 10,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- EMPLOYEE DOCUMENTS
-- ============================================================

CREATE TABLE employee_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employee_profiles(id) ON DELETE CASCADE,
  document_type_id UUID REFERENCES document_types(id),
  document_type_name TEXT NOT NULL,
  file_url TEXT,
  file_name TEXT,
  file_size INTEGER,
  status document_status DEFAULT 'pending',
  rejection_reason TEXT,
  verified_by UUID REFERENCES users(id),
  verified_at TIMESTAMPTZ,
  uploaded_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TRAINING MODULES
-- ============================================================

CREATE TABLE training_modules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  thumbnail_url TEXT,
  content_type content_type DEFAULT 'video',
  content_url TEXT,
  duration_minutes INTEGER DEFAULT 30,
  is_mandatory BOOLEAN DEFAULT true,
  passing_score INTEGER DEFAULT 70,
  status TEXT DEFAULT 'published',
  order_index INTEGER DEFAULT 0,
  created_by UUID REFERENCES users(id),
  published_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  -- Assignment targets
  target_departments UUID[],
  target_designations TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TRAINING ASSIGNMENTS
-- ============================================================

CREATE TABLE training_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employee_profiles(id) ON DELETE CASCADE,
  training_id UUID NOT NULL REFERENCES training_modules(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  due_date DATE,
  status training_status DEFAULT 'not_started',
  progress INTEGER DEFAULT 0,
  completed_at TIMESTAMPTZ,
  UNIQUE(employee_id, training_id)
);

-- ============================================================
-- TRAINING PROGRESS
-- ============================================================

CREATE TABLE training_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employee_profiles(id) ON DELETE CASCADE,
  training_id UUID NOT NULL REFERENCES training_modules(id) ON DELETE CASCADE,
  progress_percentage INTEGER DEFAULT 0,
  time_spent_minutes INTEGER DEFAULT 0,
  last_position INTEGER DEFAULT 0,
  completed_at TIMESTAMPTZ,
  last_accessed TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(employee_id, training_id)
);

-- ============================================================
-- QUIZZES
-- ============================================================

CREATE TABLE quizzes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  training_id UUID NOT NULL REFERENCES training_modules(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  passing_score INTEGER DEFAULT 70,
  time_limit_minutes INTEGER,
  max_attempts INTEGER DEFAULT 3,
  randomize_questions BOOLEAN DEFAULT false,
  show_correct_answers BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- QUIZ QUESTIONS
-- ============================================================

CREATE TABLE quiz_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  question_type question_type DEFAULT 'single_choice',
  marks INTEGER DEFAULT 1,
  explanation TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- QUIZ OPTIONS
-- ============================================================

CREATE TABLE quiz_options (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_id UUID NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
  option_text TEXT NOT NULL,
  is_correct BOOLEAN DEFAULT false,
  order_index INTEGER DEFAULT 0
);

-- ============================================================
-- QUIZ ATTEMPTS
-- ============================================================

CREATE TABLE quiz_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employee_profiles(id) ON DELETE CASCADE,
  quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  score INTEGER DEFAULT 0,
  total_marks INTEGER DEFAULT 0,
  percentage DECIMAL(5,2) DEFAULT 0,
  passed BOOLEAN DEFAULT false,
  attempt_number INTEGER DEFAULT 1,
  time_taken_minutes INTEGER,
  answers JSONB,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- POLICIES
-- ============================================================

CREATE TABLE policies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  content TEXT,
  file_url TEXT,
  is_mandatory BOOLEAN DEFAULT true,
  version TEXT DEFAULT '1.0',
  published_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  target_departments UUID[],
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- POLICY ACKNOWLEDGEMENTS
-- ============================================================

CREATE TABLE policy_acknowledgements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employee_profiles(id) ON DELETE CASCADE,
  policy_id UUID NOT NULL REFERENCES policies(id) ON DELETE CASCADE,
  acknowledged_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(employee_id, policy_id)
);

-- ============================================================
-- CHECKLISTS
-- ============================================================

CREATE TABLE checklists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  department_id UUID REFERENCES departments(id),
  office_id UUID REFERENCES offices(id),
  employment_type TEXT,
  is_default BOOLEAN DEFAULT false,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- CHECKLIST ITEMS
-- ============================================================

CREATE TABLE checklist_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  checklist_id UUID NOT NULL REFERENCES checklists(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT DEFAULT 'general',
  assigned_role TEXT DEFAULT 'employee',
  is_mandatory BOOLEAN DEFAULT true,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- EMPLOYEE CHECKLISTS
-- ============================================================

CREATE TABLE employee_checklists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employee_profiles(id) ON DELETE CASCADE,
  checklist_id UUID NOT NULL REFERENCES checklists(id) ON DELETE CASCADE,
  status checklist_status DEFAULT 'pending',
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  UNIQUE(employee_id, checklist_id)
);

-- ============================================================
-- CHECKLIST COMPLETIONS
-- ============================================================

CREATE TABLE checklist_completions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employee_profiles(id) ON DELETE CASCADE,
  checklist_item_id UUID NOT NULL REFERENCES checklist_items(id) ON DELETE CASCADE,
  completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  notes TEXT,
  attachment_url TEXT,
  completed_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(employee_id, checklist_item_id)
);

-- ============================================================
-- ONBOARDING TEMPLATES
-- ============================================================

CREATE TABLE onboarding_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  department_id UUID REFERENCES departments(id),
  designation TEXT,
  is_default BOOLEAN DEFAULT false,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ONBOARDING TEMPLATE ITEMS
-- ============================================================

CREATE TABLE onboarding_template_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  template_id UUID NOT NULL REFERENCES onboarding_templates(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL,
  item_id UUID NOT NULL,
  is_mandatory BOOLEAN DEFAULT true,
  order_index INTEGER DEFAULT 0
);

-- ============================================================
-- TASKS
-- ============================================================

CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employee_profiles(id) ON DELETE CASCADE,
  assigned_to UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id),
  title TEXT NOT NULL,
  description TEXT,
  due_date DATE,
  priority task_priority DEFAULT 'medium',
  status task_status DEFAULT 'pending',
  department_id UUID REFERENCES departments(id),
  attachment_url TEXT,
  completed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type notification_type DEFAULT 'info',
  is_read BOOLEAN DEFAULT false,
  action_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ANNOUNCEMENTS
-- ============================================================

CREATE TABLE announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  target_type announcement_target DEFAULT 'everyone',
  target_department_id UUID REFERENCES departments(id),
  target_office_id UUID REFERENCES offices(id),
  target_user_id UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id),
  published_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  is_pinned BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- SUPPORT TICKETS
-- ============================================================

CREATE TABLE support_tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employee_profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT,
  priority ticket_priority DEFAULT 'medium',
  status ticket_status DEFAULT 'open',
  assigned_to UUID REFERENCES users(id),
  attachment_url TEXT,
  resolution_notes TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- DIGITAL ID CARDS
-- ============================================================

CREATE TABLE digital_id_cards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID UNIQUE NOT NULL REFERENCES employee_profiles(id) ON DELETE CASCADE,
  card_number TEXT UNIQUE NOT NULL,
  qr_token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  is_active BOOLEAN DEFAULT true,
  issued_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- CERTIFICATES
-- ============================================================

CREATE TABLE certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employee_profiles(id) ON DELETE CASCADE,
  training_id UUID NOT NULL REFERENCES training_modules(id) ON DELETE CASCADE,
  certificate_number TEXT UNIQUE NOT NULL,
  score DECIMAL(5,2),
  issued_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  is_valid BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(employee_id, training_id)
);

-- ============================================================
-- AUDIT LOGS
-- ============================================================

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  metadata JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MENTOR NOTES
-- ============================================================

CREATE TABLE mentor_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mentor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES employee_profiles(id) ON DELETE CASCADE,
  note TEXT NOT NULL,
  is_private BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ONBOARDING KIT RESOURCES
-- ============================================================

CREATE TABLE onboarding_resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  subcategory TEXT,
  file_url TEXT,
  external_url TEXT,
  content_type TEXT DEFAULT 'pdf',
  thumbnail_url TEXT,
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  target_departments UUID[],
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_employee_profiles_updated_at BEFORE UPDATE ON employee_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_training_modules_updated_at BEFORE UPDATE ON training_modules FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_employee_documents_updated_at BEFORE UPDATE ON employee_documents FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_support_tickets_updated_at BEFORE UPDATE ON support_tickets FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_policies_updated_at BEFORE UPDATE ON policies FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_checklists_updated_at BEFORE UPDATE ON checklists FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Function to generate employee ID
CREATE OR REPLACE FUNCTION generate_employee_id()
RETURNS TEXT AS $$
DECLARE
  new_id TEXT;
  counter INTEGER;
BEGIN
  SELECT COUNT(*) + 1001 INTO counter FROM employee_profiles WHERE employee_id IS NOT NULL;
  new_id := 'EMP' || LPAD(counter::TEXT, 4, '0');
  RETURN new_id;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate onboarding completion
CREATE OR REPLACE FUNCTION calculate_onboarding_completion(p_employee_id UUID)
RETURNS INTEGER AS $$
DECLARE
  profile_weight INTEGER := 20;
  docs_weight INTEGER := 20;
  training_weight INTEGER := 25;
  policies_weight INTEGER := 15;
  checklist_weight INTEGER := 20;
  
  profile_pct DECIMAL := 0;
  docs_pct DECIMAL := 0;
  training_pct DECIMAL := 0;
  policies_pct DECIMAL := 0;
  checklist_pct DECIMAL := 0;
  
  total_docs INTEGER := 0;
  verified_docs INTEGER := 0;
  total_training INTEGER := 0;
  completed_training INTEGER := 0;
  total_policies INTEGER := 0;
  acked_policies INTEGER := 0;
  total_checklist INTEGER := 0;
  completed_checklist INTEGER := 0;
  
  ep RECORD;
BEGIN
  SELECT * INTO ep FROM employee_profiles WHERE id = p_employee_id;
  IF NOT FOUND THEN RETURN 0; END IF;
  
  -- Profile completion (based on filled fields)
  IF ep.first_name IS NOT NULL AND ep.mobile_number IS NOT NULL AND ep.date_of_birth IS NOT NULL 
     AND ep.current_address IS NOT NULL AND ep.emergency_contact_name IS NOT NULL THEN
    profile_pct := 100;
  ELSE
    profile_pct := 50;
  END IF;
  
  -- Documents
  SELECT COUNT(*) INTO total_docs FROM employee_documents WHERE employee_id = p_employee_id;
  SELECT COUNT(*) INTO verified_docs FROM employee_documents WHERE employee_id = p_employee_id AND status = 'verified';
  IF total_docs > 0 THEN docs_pct := (verified_docs::DECIMAL / total_docs) * 100; END IF;
  
  -- Training
  SELECT COUNT(*) INTO total_training FROM training_assignments WHERE employee_id = p_employee_id;
  SELECT COUNT(*) INTO completed_training FROM training_assignments WHERE employee_id = p_employee_id AND status = 'completed';
  IF total_training > 0 THEN training_pct := (completed_training::DECIMAL / total_training) * 100; END IF;
  
  -- Policies
  SELECT COUNT(*) INTO total_policies FROM policies WHERE is_mandatory = true;
  SELECT COUNT(*) INTO acked_policies FROM policy_acknowledgements WHERE employee_id = p_employee_id;
  IF total_policies > 0 THEN policies_pct := (acked_policies::DECIMAL / total_policies) * 100; END IF;
  
  -- Checklist
  SELECT COUNT(*) INTO total_checklist 
  FROM checklist_completions cc
  JOIN employee_checklists ec ON ec.employee_id = p_employee_id
  JOIN checklist_items ci ON ci.checklist_id = ec.checklist_id AND ci.id = cc.checklist_item_id
  WHERE cc.employee_id = p_employee_id;
  
  SELECT COUNT(*) INTO completed_checklist 
  FROM checklist_completions cc
  JOIN employee_checklists ec ON ec.employee_id = p_employee_id
  JOIN checklist_items ci ON ci.checklist_id = ec.checklist_id AND ci.id = cc.checklist_item_id
  WHERE cc.employee_id = p_employee_id AND cc.completed = true;
  
  IF total_checklist > 0 THEN checklist_pct := (completed_checklist::DECIMAL / total_checklist) * 100; END IF;
  
  RETURN ROUND(
    (profile_pct * profile_weight + docs_pct * docs_weight + training_pct * training_weight + 
     policies_pct * policies_weight + checklist_pct * checklist_weight) / 100
  );
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_employee_profiles_user_id ON employee_profiles(user_id);
CREATE INDEX idx_employee_profiles_department ON employee_profiles(department_id);
CREATE INDEX idx_employee_profiles_office ON employee_profiles(office_id);
CREATE INDEX idx_employee_profiles_mentor ON employee_profiles(mentor_id);
CREATE INDEX idx_employee_profiles_joining_date ON employee_profiles(joining_date);
CREATE INDEX idx_employee_profiles_status ON employee_profiles(employee_status);
CREATE INDEX idx_training_assignments_employee ON training_assignments(employee_id);
CREATE INDEX idx_training_assignments_training ON training_assignments(training_id);
CREATE INDEX idx_employee_documents_employee ON employee_documents(employee_id);
CREATE INDEX idx_employee_documents_status ON employee_documents(status);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX idx_tasks_employee ON tasks(employee_id);
CREATE INDEX idx_tasks_status ON tasks(status);
