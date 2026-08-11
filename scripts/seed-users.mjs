import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Mock WebSocket for Node <= 20 environment
if (typeof globalThis.WebSocket === 'undefined') {
  globalThis.WebSocket = class DummyWebSocket {};
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, '../.env.local');

if (fs.existsSync(envPath)) {
  const envConfig = fs.readFileSync(envPath, 'utf8');
  envConfig.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      const val = valueParts.join('=').trim();
      if (key && val) {
        process.env[key.trim()] = val;
      }
    }
  });
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Error: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const DEMO_USERS = [
  {
    email: 'superadmin@demo.com',
    password: 'Demo@1234',
    role: 'super_admin',
    firstName: 'Super',
    lastName: 'Admin',
    designation: 'Chief Technology Officer',
    status: 'active',
  },
  {
    email: 'admin@demo.com',
    password: 'Demo@1234',
    role: 'admin',
    firstName: 'Sarah',
    lastName: 'Jenkins',
    designation: 'Head of People & HR',
    status: 'active',
  },
  {
    email: 'mentor@demo.com',
    password: 'Demo@1234',
    role: 'mentor',
    firstName: 'David',
    lastName: 'Miller',
    designation: 'Staff Software Engineer',
    status: 'active',
  },
  {
    email: 'employee@demo.com',
    password: 'Demo@1234',
    role: 'employee',
    firstName: 'Alex',
    lastName: 'Rivera',
    designation: 'Frontend Engineer',
    status: 'active',
  },
];

async function seed() {
  console.log('🚀 Starting demo user seeding...');

  // Fetch departments and offices
  const { data: departments } = await supabase.from('departments').select('id, name');
  const { data: offices } = await supabase.from('offices').select('id, name');

  const engDept = departments?.find((d) => d.name === 'Engineering')?.id || departments?.[0]?.id;
  const hrDept = departments?.find((d) => d.name === 'Human Resources')?.id || departments?.[0]?.id;
  const hqOffice = offices?.[0]?.id;

  let mentorUserId = null;
  let adminUserId = null;

  for (const user of DEMO_USERS) {
    console.log(`\nProcessing user: ${user.email} (${user.role})...`);

    // Check if auth user exists
    const { data: existingUsers } = await supabase.auth.admin.listUsers();
    let authUser = existingUsers?.users?.find((u) => u.email === user.email);

    if (!authUser) {
      console.log(`  Creating auth user for ${user.email}...`);
      const { data: newAuthUser, error: authError } = await supabase.auth.admin.createUser({
        email: user.email,
        password: user.password,
        email_confirm: true,
        user_metadata: { first_name: user.firstName, last_name: user.lastName },
      });

      if (authError) {
        console.error(`  ❌ Failed to create auth user ${user.email}:`, authError.message);
        continue;
      }
      authUser = newAuthUser.user;
      console.log(`  ✓ Auth user created: ${authUser.id}`);
    } else {
      console.log(`  ✓ Auth user already exists: ${authUser.id}`);
      // Update password to ensure Demo@1234 works
      await supabase.auth.admin.updateUserById(authUser.id, { password: user.password });
    }

    if (user.role === 'mentor') mentorUserId = authUser.id;
    if (user.role === 'admin') adminUserId = authUser.id;

    // Create/update public.users record
    const { error: userError } = await supabase.from('users').upsert({
      id: authUser.id,
      email: user.email,
      role: user.role,
      status: user.status,
      first_name: user.firstName,
      last_name: user.lastName,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'id' });

    if (userError) {
      console.error(`  ❌ Failed to upsert public.users record:`, userError.message);
      continue;
    }
    console.log(`  ✓ public.users record synced`);

    // Create/update employee profile
    const empId = user.role === 'employee' ? 'EMP1001' : user.role === 'mentor' ? 'MTR1001' : user.role === 'admin' ? 'ADM1001' : 'SUP1001';
    const deptId = user.role === 'admin' ? hrDept : engDept;

    const { data: profile, error: profileError } = await supabase.from('employee_profiles').upsert({
      user_id: authUser.id,
      employee_id: empId,
      first_name: user.firstName,
      last_name: user.lastName,
      preferred_name: user.firstName,
      department_id: deptId,
      designation: user.designation,
      office_id: hqOffice,
      joining_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      employee_status: user.role === 'employee' ? 'onboarding' : 'active',
      profile_completion: 80,
      onboarding_completion: user.role === 'employee' ? 65 : 100,
      profile_completed: true,
      documents_completed: false,
      training_completed: false,
      policies_completed: true,
      checklist_completed: false,
      manager_id: adminUserId,
      mentor_id: mentorUserId,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' }).select().single();

    if (profileError) {
      console.error(`  ❌ Failed to upsert employee profile:`, profileError.message);
    } else {
      console.log(`  ✓ employee_profile record synced (ID: ${profile.id})`);

      // If employee, assign training modules, documents, and checklist
      if (user.role === 'employee') {
        // Assign training modules
        const { data: trainingModules } = await supabase.from('training_modules').select('id');
        if (trainingModules && trainingModules.length > 0) {
          const assignments = trainingModules.map((tm, idx) => ({
            employee_id: profile.id,
            training_id: tm.id,
            status: idx === 0 ? 'completed' : idx === 1 ? 'in_progress' : 'not_started',
            progress: idx === 0 ? 100 : idx === 1 ? 40 : 0,
            due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          }));
          await supabase.from('training_assignments').upsert(assignments, { onConflict: 'employee_id,training_id' });
          console.log(`  ✓ Assigned ${trainingModules.length} training modules`);
        }

        // Assign documents
        const { data: docTypes } = await supabase.from('document_types').select('id, name');
        if (docTypes && docTypes.length > 0) {
          const docs = docTypes.map((dt, idx) => ({
            employee_id: profile.id,
            document_type_id: dt.id,
            document_type_name: dt.name,
            status: idx === 0 ? 'verified' : idx === 1 ? 'uploaded' : 'pending',
            file_name: idx < 2 ? `${dt.name.toLowerCase().replace(/\s+/g, '_')}.pdf` : null,
          }));
          await supabase.from('employee_documents').upsert(docs, { onConflict: 'employee_id,document_type_name' });
          console.log(`  ✓ Assigned ${docTypes.length} document requirements`);
        }

        // Assign default checklist
        const { data: defaultChecklist } = await supabase.from('checklists').select('id').eq('is_default', true).single();
        if (defaultChecklist) {
          await supabase.from('employee_checklists').upsert({
            employee_id: profile.id,
            checklist_id: defaultChecklist.id,
            status: 'in_progress',
          }, { onConflict: 'employee_id,checklist_id' });

          const { data: items } = await supabase.from('checklist_items').select('id').eq('checklist_id', defaultChecklist.id);
          if (items) {
            const completions = items.map((item, idx) => ({
              employee_id: profile.id,
              checklist_item_id: item.id,
              completed: idx < 4,
            }));
            await supabase.from('checklist_completions').upsert(completions, { onConflict: 'employee_id,checklist_item_id' });
            console.log(`  ✓ Assigned checklist and completed initial items`);
          }
        }

        // Create Digital ID card
        await supabase.from('digital_id_cards').upsert({
          employee_id: profile.id,
          card_number: 'ID-EMP1001',
          is_active: true,
        }, { onConflict: 'employee_id' });
        console.log(`  ✓ Created Digital ID Card`);
      }
    }
  }

  console.log('\n🎉 Demo user seeding complete!');
  console.log('You can now log in with:');
  console.log('  1. Super Admin : superadmin@demo.com / Demo@1234');
  console.log('  2. Admin / HR  : admin@demo.com / Demo@1234');
  console.log('  3. Mentor      : mentor@demo.com / Demo@1234');
  console.log('  4. New Joiner  : employee@demo.com / Demo@1234\n');
}

seed().catch((err) => {
  console.error('Fatal seed error:', err);
  process.exit(1);
});
