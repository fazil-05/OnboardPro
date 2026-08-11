-- ============================================================
-- OnboardPro Seed Data
-- Run AFTER 003_storage.sql
-- All UUIDs follow standard 36-char hex format (0-9, a-f)
-- ============================================================

-- ============================================================
-- DEPARTMENTS
-- ============================================================

INSERT INTO departments (id, name, description, color) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Engineering', 'Software Development & Engineering', '#6366f1'),
  ('00000000-0000-0000-0000-000000000002', 'Human Resources', 'HR & People Operations', '#f43f5e'),
  ('00000000-0000-0000-0000-000000000003', 'Sales', 'Sales & Business Development', '#f59e0b'),
  ('00000000-0000-0000-0000-000000000004', 'Marketing', 'Marketing & Communications', '#10b981'),
  ('00000000-0000-0000-0000-000000000005', 'Finance', 'Finance & Accounting', '#3b82f6'),
  ('00000000-0000-0000-0000-000000000006', 'Operations', 'Operations & Administration', '#8b5cf6'),
  ('00000000-0000-0000-0000-000000000007', 'Customer Support', 'Customer Success & Support', '#14b8a6')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- OFFICES
-- ============================================================

INSERT INTO offices (id, name, address, city, state, country, pincode, contact_phone, hr_contact, it_contact, office_timings, working_days, parking_info, cafeteria_info) VALUES
  ('00000000-0000-0000-0000-000000000101', 'Bengaluru HQ', '12th Floor, Prestige Tech Park, Sarjapur Road', 'Bengaluru', 'Karnataka', 'India', '560103', '+91-80-4567-8900', 'hr.blr@company.com', 'it.blr@company.com', '9:00 AM - 6:00 PM', 'Monday - Friday', 'B2 Level, Slot A & B available', 'Level 3 Cafeteria - Open 8 AM to 8 PM'),
  ('00000000-0000-0000-0000-000000000102', 'Hyderabad Office', '8th Floor, Mindspace IT Park, Madhapur', 'Hyderabad', 'Telangana', 'India', '500081', '+91-40-6789-1234', 'hr.hyd@company.com', 'it.hyd@company.com', '9:00 AM - 6:00 PM', 'Monday - Friday', 'Ground Level parking available', 'Level 2 Food Court'),
  ('00000000-0000-0000-0000-000000000103', 'Mumbai Office', '22nd Floor, BKC One, Bandra Kurla Complex', 'Mumbai', 'Maharashtra', 'India', '400051', '+91-22-4321-9876', 'hr.mum@company.com', 'it.mum@company.com', '9:00 AM - 6:00 PM', 'Monday - Friday', 'Valet parking available', 'Level 5 Cafeteria')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- DOCUMENT TYPES
-- ============================================================

INSERT INTO document_types (id, name, description, is_mandatory, category, display_order) VALUES
  ('00000000-0000-0000-0000-000000000201', 'Aadhaar Card', 'Government-issued identity proof', true, 'identity', 1),
  ('00000000-0000-0000-0000-000000000202', 'PAN Card', 'Permanent Account Number card', true, 'identity', 2),
  ('00000000-0000-0000-0000-000000000203', 'Passport', 'Valid international passport', false, 'identity', 3),
  ('00000000-0000-0000-0000-000000000204', 'Driving License', 'Valid driving license', false, 'identity', 4),
  ('00000000-0000-0000-0000-000000000205', 'Address Proof', 'Current address proof (utility bill, rent agreement)', true, 'address', 5),
  ('00000000-0000-0000-0000-000000000206', 'Education Certificate', 'Highest qualification certificate', true, 'education', 6),
  ('00000000-0000-0000-0000-000000000207', 'Degree Certificate', 'Degree/Diploma certificate', false, 'education', 7),
  ('00000000-0000-0000-0000-000000000208', 'Previous Employment Letter', 'Appointment letter from previous employer', false, 'employment', 8),
  ('00000000-0000-0000-0000-000000000209', 'Experience Certificate', 'Experience certificate from previous employer', false, 'employment', 9),
  ('00000000-0000-0000-0000-000000000210', 'Relieving Letter', 'Relieving letter from previous employer', false, 'employment', 10),
  ('00000000-0000-0000-0000-000000000211', 'Bank Details', 'Cancelled cheque or bank passbook', true, 'banking', 11),
  ('00000000-0000-0000-0000-000000000212', 'Passport Photo', '2 recent passport-size photographs', true, 'photo', 12),
  ('00000000-0000-0000-0000-000000000213', 'Signature', 'Signature on white paper', true, 'photo', 13)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- POLICIES
-- ============================================================

INSERT INTO policies (id, title, category, content, is_mandatory, version) VALUES
  ('00000000-0000-0000-0000-000000000301', 'Code of Conduct', 'conduct', 
   'Our Code of Conduct defines the standards of behavior expected from all employees. We are committed to maintaining a workplace that is respectful, inclusive, and professional. All employees must treat colleagues, clients, and partners with dignity and respect. Any form of harassment, discrimination, or inappropriate behavior will not be tolerated.', 
   true, '2.1'),
  ('00000000-0000-0000-0000-000000000302', 'IT Security Policy', 'it',
   'This policy outlines the rules and guidelines for the use of company IT resources. Employees must use strong passwords, enable 2FA on all company accounts, not share credentials, and report any security incidents immediately to the IT team. Unauthorized software installation is strictly prohibited.',
   true, '1.5'),
  ('00000000-0000-0000-0000-000000000303', 'Leave Policy', 'hr',
   'Employees are entitled to 24 days of annual leave, 12 days of sick leave, and 10 days of public holidays per year. Leave must be applied through the HRMS system with at least 3 days advance notice for planned leaves. Emergency leaves should be notified on the day of absence.',
   true, '3.0'),
  ('00000000-0000-0000-0000-000000000304', 'Work From Home Policy', 'hr',
   'Employees are eligible to work from home up to 2 days per week subject to manager approval. WFH days require employees to be available during core hours (10 AM - 4 PM), attend all scheduled meetings, and maintain the same level of productivity as in-office work.',
   false, '1.2'),
  ('00000000-0000-0000-0000-000000000305', 'Data Privacy Policy', 'compliance',
   'All employees must handle personal and confidential data in compliance with applicable data protection laws. Employee data, customer data, and company data must be protected at all times. Data must not be shared with unauthorized parties or stored on personal devices.',
   true, '2.0')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- CHECKLISTS
-- ============================================================

INSERT INTO checklists (id, title, description, is_default) VALUES
  ('00000000-0000-0000-0000-000000000401', 'Standard Day-1 Checklist', 'Default Day-1 onboarding checklist for all new joiners', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO checklist_items (id, checklist_id, title, description, category, assigned_role, is_mandatory, order_index) VALUES
  ('00000000-0000-0000-0000-000000000501', '00000000-0000-0000-0000-000000000401', 'Complete employee profile', 'Fill in all personal information in the employee profile', 'hr', 'employee', true, 1),
  ('00000000-0000-0000-0000-000000000502', '00000000-0000-0000-0000-000000000401', 'Submit all required documents', 'Upload all mandatory documents', 'hr', 'employee', true, 2),
  ('00000000-0000-0000-0000-000000000503', '00000000-0000-0000-0000-000000000401', 'HR introduction meeting', 'Meet with HR team for introduction and formalities', 'hr', 'employee', true, 3),
  ('00000000-0000-0000-0000-000000000504', '00000000-0000-0000-0000-000000000401', 'Complete HR documentation', 'Sign all required HR forms and agreements', 'hr', 'employee', true, 4),
  ('00000000-0000-0000-0000-000000000505', '00000000-0000-0000-0000-000000000401', 'Collect laptop/equipment', 'Collect your laptop and other IT equipment', 'it', 'employee', true, 5),
  ('00000000-0000-0000-0000-000000000506', '00000000-0000-0000-0000-000000000401', 'Setup company email', 'Configure company email on devices', 'it', 'employee', true, 6),
  ('00000000-0000-0000-0000-000000000507', '00000000-0000-0000-0000-000000000401', 'Configure VPN access', 'Setup and test VPN connection', 'it', 'employee', true, 7),
  ('00000000-0000-0000-0000-000000000508', '00000000-0000-0000-0000-000000000401', 'Install required software', 'Install all required work applications', 'it', 'employee', false, 8),
  ('00000000-0000-0000-0000-000000000509', '00000000-0000-0000-0000-000000000401', 'Meet reporting manager', 'Schedule and complete meeting with your reporting manager', 'manager', 'employee', true, 9),
  ('00000000-0000-0000-0000-000000000510', '00000000-0000-0000-0000-000000000401', 'Understand role and responsibilities', 'Discuss job role and KPIs with manager', 'manager', 'employee', true, 10),
  ('00000000-0000-0000-0000-000000000511', '00000000-0000-0000-0000-000000000401', 'Meet mentor', 'Introduction meeting with your assigned mentor', 'mentor', 'employee', true, 11),
  ('00000000-0000-0000-0000-000000000512', '00000000-0000-0000-0000-000000000401', 'Introduction to team', 'Get introduced to your immediate team members', 'mentor', 'employee', true, 12),
  ('00000000-0000-0000-0000-000000000513', '00000000-0000-0000-0000-000000000401', 'Office tour', 'Take a tour of the office facilities', 'workplace', 'employee', false, 13),
  ('00000000-0000-0000-0000-000000000514', '00000000-0000-0000-0000-000000000401', 'Note emergency exits', 'Familiarize yourself with emergency exits and safety procedures', 'workplace', 'employee', false, 14),
  ('00000000-0000-0000-0000-000000000515', '00000000-0000-0000-0000-000000000401', 'Visit cafeteria', 'Locate and visit the office cafeteria', 'workplace', 'employee', false, 15)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- TRAINING MODULES
-- ============================================================

INSERT INTO training_modules (id, title, description, category, content_type, duration_minutes, is_mandatory, passing_score, status, order_index) VALUES
  ('00000000-0000-0000-0000-000000000601', 'Welcome to OnboardPro Company', 'An introduction to our company, history, vision, and values. Learn what makes us unique and how we work together.', 'company_introduction', 'text', 20, true, 0, 'published', 1),
  ('00000000-0000-0000-0000-000000000602', 'Company Culture & Values', 'Understand our company culture, core values, and what it means to be part of our team.', 'culture', 'video', 30, true, 0, 'published', 2),
  ('00000000-0000-0000-0000-000000000603', 'Information Security Fundamentals', 'Essential security practices every employee must follow. Covers password security, phishing, data protection, and secure computing.', 'security', 'pdf', 45, true, 70, 'published', 3),
  ('00000000-0000-0000-0000-000000000604', 'HR Policies Overview', 'Comprehensive overview of HR policies including leave, attendance, performance, and employee benefits.', 'hr_policies', 'text', 35, true, 60, 'published', 4),
  ('00000000-0000-0000-0000-000000000605', 'Workplace Safety & Health', 'Safety procedures, emergency protocols, and health guidelines for a safe workplace.', 'safety', 'video', 25, true, 60, 'published', 5),
  ('00000000-0000-0000-0000-000000000606', 'IT Systems & Tools', 'Overview of company IT infrastructure, approved tools, and how to use company systems effectively.', 'it', 'text', 40, false, 0, 'published', 6)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- QUIZZES for Training Modules
-- ============================================================

INSERT INTO quizzes (id, training_id, title, description, passing_score, time_limit_minutes, max_attempts) VALUES
  ('00000000-0000-0000-0000-000000000701', '00000000-0000-0000-0000-000000000603', 'Information Security Quiz', 'Test your knowledge of information security fundamentals', 70, 15, 3),
  ('00000000-0000-0000-0000-000000000702', '00000000-0000-0000-0000-000000000604', 'HR Policies Quiz', 'Test your understanding of company HR policies', 60, 10, 3)
ON CONFLICT (id) DO NOTHING;

INSERT INTO quiz_questions (id, quiz_id, question, question_type, marks, order_index) VALUES
  ('00000000-0000-0000-0000-000000000801', '00000000-0000-0000-0000-000000000701', 'What should you do if you receive a suspicious email asking for your password?', 'single_choice', 1, 1),
  ('00000000-0000-0000-0000-000000000802', '00000000-0000-0000-0000-000000000701', 'How often should you change your work password?', 'single_choice', 1, 2),
  ('00000000-0000-0000-0000-000000000803', '00000000-0000-0000-0000-000000000701', 'Which of the following are good password practices?', 'multiple_choice', 2, 3),
  ('00000000-0000-0000-0000-000000000804', '00000000-0000-0000-0000-000000000701', 'It is safe to use public Wi-Fi for accessing company systems without VPN.', 'true_false', 1, 4),
  ('00000000-0000-0000-0000-000000000805', '00000000-0000-0000-0000-000000000701', 'What is the first step when you suspect a security breach?', 'single_choice', 1, 5),
  ('00000000-0000-0000-0000-000000000806', '00000000-0000-0000-0000-000000000702', 'How many days of annual leave are employees entitled to per year?', 'single_choice', 1, 1),
  ('00000000-0000-0000-0000-000000000807', '00000000-0000-0000-0000-000000000702', 'How many days advance notice is required for planned leaves?', 'single_choice', 1, 2),
  ('00000000-0000-0000-0000-000000000808', '00000000-0000-0000-0000-000000000702', 'Employees can work from home every day without manager approval.', 'true_false', 1, 3)
ON CONFLICT (id) DO NOTHING;

INSERT INTO quiz_options (id, question_id, option_text, is_correct, order_index) VALUES
  ('00000000-0000-0000-0000-000000000901', '00000000-0000-0000-0000-000000000801', 'Reply with your password immediately', false, 1),
  ('00000000-0000-0000-0000-000000000902', '00000000-0000-0000-0000-000000000801', 'Report it to IT Security immediately and delete the email', true, 2),
  ('00000000-0000-0000-0000-000000000903', '00000000-0000-0000-0000-000000000801', 'Forward it to colleagues to warn them', false, 3),
  ('00000000-0000-0000-0000-000000000904', '00000000-0000-0000-0000-000000000801', 'Ignore it and continue working', false, 4),
  ('00000000-0000-0000-0000-000000000905', '00000000-0000-0000-0000-000000000802', 'Every 5 years', false, 1),
  ('00000000-0000-0000-0000-000000000906', '00000000-0000-0000-0000-000000000802', 'Every 90 days or when required', true, 2),
  ('00000000-0000-0000-0000-000000000907', '00000000-0000-0000-0000-000000000802', 'Only when asked by IT', false, 3),
  ('00000000-0000-0000-0000-000000000908', '00000000-0000-0000-0000-000000000802', 'Never, if it''s strong enough', false, 4),
  ('00000000-0000-0000-0000-000000000909', '00000000-0000-0000-0000-000000000803', 'Use minimum 12 characters', true, 1),
  ('00000000-0000-0000-0000-000000000910', '00000000-0000-0000-0000-000000000803', 'Use a mix of uppercase, lowercase, numbers, symbols', true, 2),
  ('00000000-0000-0000-0000-000000000911', '00000000-0000-0000-0000-000000000803', 'Use your name as password', false, 3),
  ('00000000-0000-0000-0000-000000000912', '00000000-0000-0000-0000-000000000803', 'Never share your password with anyone', true, 4),
  ('00000000-0000-0000-0000-000000000913', '00000000-0000-0000-0000-000000000804', 'True', false, 1),
  ('00000000-0000-0000-0000-000000000914', '00000000-0000-0000-0000-000000000804', 'False', true, 2),
  ('00000000-0000-0000-0000-000000000915', '00000000-0000-0000-0000-000000000805', 'Continue working and report at the end of day', false, 1),
  ('00000000-0000-0000-0000-000000000916', '00000000-0000-0000-0000-000000000805', 'Immediately notify IT Security and your manager', true, 2),
  ('00000000-0000-0000-0000-000000000917', '00000000-0000-0000-0000-000000000805', 'Shut down your computer and go home', false, 3),
  ('00000000-0000-0000-0000-000000000918', '00000000-0000-0000-0000-000000000805', 'Tell your colleagues', false, 4),
  ('00000000-0000-0000-0000-000000000919', '00000000-0000-0000-0000-000000000806', '12 days', false, 1),
  ('00000000-0000-0000-0000-000000000920', '00000000-0000-0000-0000-000000000806', '18 days', false, 2),
  ('00000000-0000-0000-0000-000000000921', '00000000-0000-0000-0000-000000000806', '24 days', true, 3),
  ('00000000-0000-0000-0000-000000000922', '00000000-0000-0000-0000-000000000806', '30 days', false, 4),
  ('00000000-0000-0000-0000-000000000923', '00000000-0000-0000-0000-000000000807', '1 day', false, 1),
  ('00000000-0000-0000-0000-000000000924', '00000000-0000-0000-0000-000000000807', '3 days', true, 2),
  ('00000000-0000-0000-0000-000000000925', '00000000-0000-0000-0000-000000000807', '7 days', false, 3),
  ('00000000-0000-0000-0000-000000000926', '00000000-0000-0000-0000-000000000807', '2 weeks', false, 4),
  ('00000000-0000-0000-0000-000000000927', '00000000-0000-0000-0000-000000000808', 'True', false, 1),
  ('00000000-0000-0000-0000-000000000928', '00000000-0000-0000-0000-000000000808', 'False', true, 2)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- ONBOARDING RESOURCES
-- ============================================================

INSERT INTO onboarding_resources (id, title, description, category, subcategory, content_type, is_active, display_order) VALUES
  ('00000000-0000-0000-0000-000000000a01', 'Employee Handbook', 'Complete guide to working at our company', 'hr', 'general', 'pdf', true, 1),
  ('00000000-0000-0000-0000-000000000a02', 'Leave Policy Guide', 'Detailed leave policy and procedures', 'hr', 'leave', 'pdf', true, 2),
  ('00000000-0000-0000-0000-000000000a03', 'Holiday Calendar 2026', 'Public holidays and company holidays for 2026', 'hr', 'attendance', 'pdf', true, 3),
  ('00000000-0000-0000-0000-000000000a04', 'IT Security Policy', 'Complete IT security guidelines and procedures', 'it', 'security', 'pdf', true, 1),
  ('00000000-0000-0000-0000-000000000a05', 'Password Guidelines', 'How to create and manage secure passwords', 'it', 'security', 'pdf', true, 2),
  ('00000000-0000-0000-0000-000000000a06', 'Software Setup Guide', 'Step-by-step guide to setting up your workstation', 'it', 'setup', 'pdf', true, 3),
  ('00000000-0000-0000-0000-000000000a07', 'Office Rules & Etiquette', 'Workplace conduct and office rules', 'workplace', 'rules', 'pdf', true, 1),
  ('00000000-0000-0000-0000-000000000a08', 'Health Insurance Guide', 'Your health insurance benefits and how to use them', 'benefits', 'insurance', 'pdf', true, 1),
  ('00000000-0000-0000-0000-000000000a09', 'PF & Gratuity Information', 'Understanding your provident fund and gratuity benefits', 'benefits', 'pf', 'pdf', true, 2)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- ANNOUNCEMENTS
-- ============================================================

INSERT INTO announcements (id, title, content, target_type, is_pinned) VALUES
  ('00000000-0000-0000-0000-000000000b01', '🎉 Welcome New Joiners - August 2026!', 
   'A warm welcome to all our new team members joining us this month! We are thrilled to have you on board. Please complete your onboarding activities and reach out to HR if you need any assistance. Looking forward to a great journey together!', 
   'new_joiners', true),
  ('00000000-0000-0000-0000-000000000b02', '📋 Reminder: Complete Your Pre-Joining Activities',
   'This is a reminder to all upcoming joiners to complete their pre-joining activities including profile completion, document upload, and mandatory training. Please ensure all activities are completed before your joining date.',
   'new_joiners', false),
  ('00000000-0000-0000-0000-000000000b03', '🏖️ Holiday Calendar 2026 Released',
   'The 2026 holiday calendar has been published in the Onboarding Kit section. Please download and save it for your reference. The calendar includes all public holidays and optional company holidays.',
   'everyone', false)
ON CONFLICT (id) DO NOTHING;
