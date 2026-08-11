-- ============================================================
-- OnboardPro Row Level Security Policies
-- Run AFTER 001_schema.sql
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE offices ENABLE ROW LEVEL SECURITY;
ALTER TABLE mentors ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE policy_acknowledgements ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE onboarding_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE onboarding_template_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE digital_id_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE mentor_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE onboarding_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_settings ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

CREATE OR REPLACE FUNCTION get_user_role()
RETURNS user_role AS $$
  SELECT role FROM users WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION get_employee_profile_id()
RETURNS UUID AS $$
  SELECT id FROM employee_profiles WHERE user_id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_admin_or_above()
RETURNS BOOLEAN AS $$
  SELECT role IN ('admin', 'super_admin') FROM users WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_mentor_or_above()
RETURNS BOOLEAN AS $$
  SELECT role IN ('mentor', 'admin', 'super_admin') FROM users WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_assigned_mentor(p_employee_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM employee_profiles ep
    WHERE ep.id = p_employee_id AND ep.mentor_id = auth.uid()
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- ============================================================
-- COMPANY SETTINGS
-- ============================================================

CREATE POLICY "Anyone can read company settings"
  ON company_settings FOR SELECT TO authenticated USING (true);

CREATE POLICY "Only super admins can modify company settings"
  ON company_settings FOR ALL TO authenticated
  USING (get_user_role() = 'super_admin')
  WITH CHECK (get_user_role() = 'super_admin');

-- ============================================================
-- USERS
-- ============================================================

CREATE POLICY "Users can read own profile"
  ON users FOR SELECT TO authenticated
  USING (id = auth.uid() OR is_admin_or_above() OR get_user_role() = 'mentor');

CREATE POLICY "Users can update own basic info"
  ON users FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "Admins can manage users"
  ON users FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- DEPARTMENTS
-- ============================================================

CREATE POLICY "All authenticated users can read departments"
  ON departments FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage departments"
  ON departments FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- OFFICES
-- ============================================================

CREATE POLICY "All authenticated users can read offices"
  ON offices FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage offices"
  ON offices FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- MENTORS
-- ============================================================

CREATE POLICY "All authenticated users can read mentor info"
  ON mentors FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage mentors"
  ON mentors FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- EMPLOYEE PROFILES
-- ============================================================

-- Employees read own profile
CREATE POLICY "Employees read own profile"
  ON employee_profiles FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- Mentors read assigned employees
CREATE POLICY "Mentors read assigned employees"
  ON employee_profiles FOR SELECT TO authenticated
  USING (get_user_role() = 'mentor' AND mentor_id = auth.uid());

-- Admins and super admins read all
CREATE POLICY "Admins read all employee profiles"
  ON employee_profiles FOR SELECT TO authenticated
  USING (is_admin_or_above());

-- Employees update own profile (limited)
CREATE POLICY "Employees update own profile"
  ON employee_profiles FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Admins can do all
CREATE POLICY "Admins manage all profiles"
  ON employee_profiles FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- DOCUMENT TYPES
-- ============================================================

CREATE POLICY "All can read document types"
  ON document_types FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins manage document types"
  ON document_types FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- EMPLOYEE DOCUMENTS
-- ============================================================

CREATE POLICY "Employees read own documents"
  ON employee_documents FOR SELECT TO authenticated
  USING (employee_id = get_employee_profile_id());

CREATE POLICY "Employees upload own documents"
  ON employee_documents FOR INSERT TO authenticated
  WITH CHECK (employee_id = get_employee_profile_id());

CREATE POLICY "Employees update own pending documents"
  ON employee_documents FOR UPDATE TO authenticated
  USING (employee_id = get_employee_profile_id() AND status = 'pending')
  WITH CHECK (employee_id = get_employee_profile_id());

CREATE POLICY "Mentors read assigned employee documents"
  ON employee_documents FOR SELECT TO authenticated
  USING (get_user_role() = 'mentor' AND is_assigned_mentor(employee_id));

CREATE POLICY "Admins manage all documents"
  ON employee_documents FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- TRAINING MODULES
-- ============================================================

CREATE POLICY "All can read published training"
  ON training_modules FOR SELECT TO authenticated
  USING (status = 'published' OR is_admin_or_above());

CREATE POLICY "Admins manage training"
  ON training_modules FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- TRAINING ASSIGNMENTS
-- ============================================================

CREATE POLICY "Employees read own assignments"
  ON training_assignments FOR SELECT TO authenticated
  USING (employee_id = get_employee_profile_id());

CREATE POLICY "Mentors read assigned employee training"
  ON training_assignments FOR SELECT TO authenticated
  USING (get_user_role() = 'mentor' AND is_assigned_mentor(employee_id));

CREATE POLICY "Admins manage training assignments"
  ON training_assignments FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- TRAINING PROGRESS
-- ============================================================

CREATE POLICY "Employees read/update own progress"
  ON training_progress FOR ALL TO authenticated
  USING (employee_id = get_employee_profile_id())
  WITH CHECK (employee_id = get_employee_profile_id());

CREATE POLICY "Mentors read assigned employee progress"
  ON training_progress FOR SELECT TO authenticated
  USING (get_user_role() = 'mentor' AND is_assigned_mentor(employee_id));

CREATE POLICY "Admins read all progress"
  ON training_progress FOR SELECT TO authenticated
  USING (is_admin_or_above());

-- ============================================================
-- QUIZZES
-- ============================================================

CREATE POLICY "All can read quizzes"
  ON quizzes FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins manage quizzes"
  ON quizzes FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- QUIZ QUESTIONS & OPTIONS
-- ============================================================

CREATE POLICY "All can read quiz questions"
  ON quiz_questions FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins manage quiz questions"
  ON quiz_questions FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

CREATE POLICY "All can read quiz options"
  ON quiz_options FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins manage quiz options"
  ON quiz_options FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- QUIZ ATTEMPTS
-- ============================================================

CREATE POLICY "Employees manage own attempts"
  ON quiz_attempts FOR ALL TO authenticated
  USING (employee_id = get_employee_profile_id())
  WITH CHECK (employee_id = get_employee_profile_id());

CREATE POLICY "Admins read all attempts"
  ON quiz_attempts FOR SELECT TO authenticated
  USING (is_admin_or_above());

-- ============================================================
-- POLICIES
-- ============================================================

CREATE POLICY "All can read published policies"
  ON policies FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins manage policies"
  ON policies FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- POLICY ACKNOWLEDGEMENTS
-- ============================================================

CREATE POLICY "Employees manage own acknowledgements"
  ON policy_acknowledgements FOR ALL TO authenticated
  USING (employee_id = get_employee_profile_id())
  WITH CHECK (employee_id = get_employee_profile_id());

CREATE POLICY "Admins read all acknowledgements"
  ON policy_acknowledgements FOR SELECT TO authenticated
  USING (is_admin_or_above());

-- ============================================================
-- CHECKLISTS
-- ============================================================

CREATE POLICY "All can read checklists"
  ON checklists FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins manage checklists"
  ON checklists FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

CREATE POLICY "All can read checklist items"
  ON checklist_items FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins manage checklist items"
  ON checklist_items FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- EMPLOYEE CHECKLISTS
-- ============================================================

CREATE POLICY "Employees read own checklists"
  ON employee_checklists FOR SELECT TO authenticated
  USING (employee_id = get_employee_profile_id());

CREATE POLICY "Admins manage employee checklists"
  ON employee_checklists FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- CHECKLIST COMPLETIONS
-- ============================================================

CREATE POLICY "Employees manage own completions"
  ON checklist_completions FOR ALL TO authenticated
  USING (employee_id = get_employee_profile_id())
  WITH CHECK (employee_id = get_employee_profile_id());

CREATE POLICY "Mentors read/update assigned employee completions"
  ON checklist_completions FOR ALL TO authenticated
  USING (get_user_role() = 'mentor' AND is_assigned_mentor(employee_id));

CREATE POLICY "Admins manage all completions"
  ON checklist_completions FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- ONBOARDING TEMPLATES
-- ============================================================

CREATE POLICY "All can read templates"
  ON onboarding_templates FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins manage templates"
  ON onboarding_templates FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

CREATE POLICY "All can read template items"
  ON onboarding_template_items FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins manage template items"
  ON onboarding_template_items FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- TASKS
-- ============================================================

CREATE POLICY "Employees read own tasks"
  ON tasks FOR SELECT TO authenticated
  USING (employee_id = get_employee_profile_id() OR assigned_to = auth.uid());

CREATE POLICY "Employees update own tasks"
  ON tasks FOR UPDATE TO authenticated
  USING (employee_id = get_employee_profile_id())
  WITH CHECK (employee_id = get_employee_profile_id());

CREATE POLICY "Mentors manage assigned employee tasks"
  ON tasks FOR ALL TO authenticated
  USING (get_user_role() = 'mentor' AND is_assigned_mentor(employee_id));

CREATE POLICY "Admins manage all tasks"
  ON tasks FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- NOTIFICATIONS
-- ============================================================

CREATE POLICY "Users read own notifications"
  ON notifications FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users update own notifications"
  ON notifications FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins manage notifications"
  ON notifications FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- ANNOUNCEMENTS
-- ============================================================

CREATE POLICY "All can read active announcements"
  ON announcements FOR SELECT TO authenticated
  USING (published_at <= NOW() AND (expires_at IS NULL OR expires_at > NOW()));

CREATE POLICY "Admins manage announcements"
  ON announcements FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- SUPPORT TICKETS
-- ============================================================

CREATE POLICY "Employees manage own tickets"
  ON support_tickets FOR ALL TO authenticated
  USING (employee_id = get_employee_profile_id())
  WITH CHECK (employee_id = get_employee_profile_id());

CREATE POLICY "Admins manage all tickets"
  ON support_tickets FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- DIGITAL ID CARDS
-- ============================================================

CREATE POLICY "Employees read own ID card"
  ON digital_id_cards FOR SELECT TO authenticated
  USING (employee_id = get_employee_profile_id());

CREATE POLICY "Admins manage ID cards"
  ON digital_id_cards FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- CERTIFICATES
-- ============================================================

CREATE POLICY "Employees read own certificates"
  ON certificates FOR SELECT TO authenticated
  USING (employee_id = get_employee_profile_id());

CREATE POLICY "Admins manage certificates"
  ON certificates FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());

-- ============================================================
-- AUDIT LOGS
-- ============================================================

CREATE POLICY "Users see own audit logs"
  ON audit_logs FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR is_admin_or_above());

CREATE POLICY "Any authenticated user can insert audit logs"
  ON audit_logs FOR INSERT TO authenticated
  WITH CHECK (true);

-- ============================================================
-- MENTOR NOTES
-- ============================================================

CREATE POLICY "Mentors manage own notes"
  ON mentor_notes FOR ALL TO authenticated
  USING (mentor_id = auth.uid())
  WITH CHECK (mentor_id = auth.uid());

CREATE POLICY "Admins read all notes"
  ON mentor_notes FOR SELECT TO authenticated
  USING (is_admin_or_above());

-- ============================================================
-- ONBOARDING RESOURCES
-- ============================================================

CREATE POLICY "All can read active resources"
  ON onboarding_resources FOR SELECT TO authenticated
  USING (is_active = true);

CREATE POLICY "Admins manage resources"
  ON onboarding_resources FOR ALL TO authenticated
  USING (is_admin_or_above())
  WITH CHECK (is_admin_or_above());
