-- ============================================================
-- Enable Supabase Realtime for Core Tables
-- Run this in Supabase SQL Editor
-- ============================================================

ALTER PUBLICATION supabase_realtime ADD TABLE employee_profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE employee_documents;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE announcements;
ALTER PUBLICATION supabase_realtime ADD TABLE training_assignments;
ALTER PUBLICATION supabase_realtime ADD TABLE checklist_completions;
