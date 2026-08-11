-- ============================================================
-- OnboardPro Storage Buckets
-- Run AFTER 002_rls.sql
-- ============================================================

-- Create Storage Buckets

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('profile-images', 'profile-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('employee-documents', 'employee-documents', false, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('training-content', 'training-content', true, 104857600, ARRAY['video/mp4', 'video/webm', 'application/pdf', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation']),
  ('policies', 'policies', true, 10485760, ARRAY['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  ('certificates', 'certificates', false, 5242880, ARRAY['application/pdf', 'image/png']),
  ('announcements', 'announcements', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('support-attachments', 'support-attachments', false, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'application/zip']),
  ('onboarding-resources', 'onboarding-resources', true, 52428800, ARRAY['application/pdf', 'video/mp4', 'image/jpeg', 'image/png'])
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- STORAGE POLICIES
-- ============================================================

-- Profile Images (public read, own write)
CREATE POLICY "Profile images are publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'profile-images');

CREATE POLICY "Users can upload own profile image"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'profile-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update own profile image"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'profile-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own profile image"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'profile-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Employee Documents (private - only own user and admins)
CREATE POLICY "Employees can read own documents"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'employee-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Admins can read all employee documents"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'employee-documents' AND (
    SELECT role IN ('admin', 'super_admin') FROM public.users WHERE id = auth.uid()
  ));

CREATE POLICY "Employees can upload own documents"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'employee-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Admins can delete employee documents"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'employee-documents' AND (
    SELECT role IN ('admin', 'super_admin') FROM public.users WHERE id = auth.uid()
  ));

-- Training Content (public read, admin write)
CREATE POLICY "Training content publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'training-content');

CREATE POLICY "Admins can manage training content"
  ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'training-content' AND (
    SELECT role IN ('admin', 'super_admin') FROM public.users WHERE id = auth.uid()
  ))
  WITH CHECK (bucket_id = 'training-content' AND (
    SELECT role IN ('admin', 'super_admin') FROM public.users WHERE id = auth.uid()
  ));

-- Policies (public read, admin write)
CREATE POLICY "Policies publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'policies');

CREATE POLICY "Admins can manage policy files"
  ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'policies' AND (
    SELECT role IN ('admin', 'super_admin') FROM public.users WHERE id = auth.uid()
  ))
  WITH CHECK (bucket_id = 'policies' AND (
    SELECT role IN ('admin', 'super_admin') FROM public.users WHERE id = auth.uid()
  ));

-- Certificates (own read, admin write)
CREATE POLICY "Employees read own certificates"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'certificates' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Admins manage certificates"
  ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'certificates' AND (
    SELECT role IN ('admin', 'super_admin') FROM public.users WHERE id = auth.uid()
  ))
  WITH CHECK (bucket_id = 'certificates' AND (
    SELECT role IN ('admin', 'super_admin') FROM public.users WHERE id = auth.uid()
  ));

-- Announcements (public read, admin write)
CREATE POLICY "Announcement images publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'announcements');

CREATE POLICY "Admins manage announcement files"
  ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'announcements' AND (
    SELECT role IN ('admin', 'super_admin') FROM public.users WHERE id = auth.uid()
  ))
  WITH CHECK (bucket_id = 'announcements' AND (
    SELECT role IN ('admin', 'super_admin') FROM public.users WHERE id = auth.uid()
  ));

-- Support Attachments (own read, admin read)
CREATE POLICY "Employees read own support attachments"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'support-attachments' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Admins read all support attachments"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'support-attachments' AND (
    SELECT role IN ('admin', 'super_admin') FROM public.users WHERE id = auth.uid()
  ));

CREATE POLICY "Employees upload own support attachments"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'support-attachments' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Onboarding Resources (public read, admin write)
CREATE POLICY "Onboarding resources publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'onboarding-resources');

CREATE POLICY "Admins manage onboarding resources"
  ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'onboarding-resources' AND (
    SELECT role IN ('admin', 'super_admin') FROM public.users WHERE id = auth.uid()
  ))
  WITH CHECK (bucket_id = 'onboarding-resources' AND (
    SELECT role IN ('admin', 'super_admin') FROM public.users WHERE id = auth.uid()
  ));
