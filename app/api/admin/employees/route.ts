import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createAdminClient();
    const body = await request.json();

    const {
      firstName, lastName, email, phone,
      joiningDate, department, designation, office,
      employmentType, manager, mentor, workLocation, sendInvite,
    } = body;

    if (!firstName || !email || !joiningDate || !designation || !department || !office) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check duplicate email
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email.toLowerCase())
      .single();

    if (existingUser) {
      return NextResponse.json({ error: 'An employee with this email already exists' }, { status: 409 });
    }

    // Create auth user with Supabase Admin
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: email.toLowerCase(),
      password: Math.random().toString(36).slice(-12) + 'A1!', // temp password
      email_confirm: true,
      user_metadata: { first_name: firstName, last_name: lastName || '' },
    });

    if (authError || !authData.user) {
      return NextResponse.json({ error: authError?.message || 'Failed to create user account' }, { status: 500 });
    }

    const userId = authData.user.id;

    // Create user record
    const { error: userError } = await supabase.from('users').insert({
      id: userId,
      email: email.toLowerCase(),
      role: 'employee',
      status: 'invited',
      first_name: firstName,
      last_name: lastName || null,
    });

    if (userError) {
      await supabase.auth.admin.deleteUser(userId);
      return NextResponse.json({ error: 'Failed to create user record' }, { status: 500 });
    }

    // Generate employee ID
    const { data: countData } = await supabase
      .from('employee_profiles')
      .select('id', { count: 'exact', head: true });

    const empNumber = (((countData as unknown as number) || 0) + 1001).toString().padStart(4, '0');
    const employeeId = `EMP${empNumber}`;

    // Create employee profile
    const { data: profile, error: profileError } = await supabase
      .from('employee_profiles')
      .insert({
        user_id: userId,
        employee_id: employeeId,
        first_name: firstName,
        last_name: lastName || null,
        mobile_number: phone || null,
        joining_date: joiningDate,
        department_id: department,
        designation,
        office_id: office,
        employment_type: employmentType,
        work_location: workLocation,
        manager_id: manager || null,
        mentor_id: mentor || null,
        employee_status: 'invited',
      })
      .select()
      .single();

    if (profileError || !profile) {
      await supabase.auth.admin.deleteUser(userId);
      return NextResponse.json({ error: 'Failed to create employee profile' }, { status: 500 });
    }

    // Assign default checklist
    const { data: defaultChecklist } = await supabase
      .from('checklists')
      .select('id')
      .eq('is_default', true)
      .single();

    if (defaultChecklist) {
      await supabase.from('employee_checklists').insert({
        employee_id: profile.id,
        checklist_id: defaultChecklist.id,
        status: 'pending',
      });
    }

    // Assign mandatory training modules
    const { data: mandatoryTraining } = await supabase
      .from('training_modules')
      .select('id')
      .eq('is_mandatory', true)
      .eq('status', 'published');

    if (mandatoryTraining && mandatoryTraining.length > 0) {
      const trainingAssignments = mandatoryTraining.map((t) => ({
        employee_id: profile.id,
        training_id: t.id,
        status: 'not_started',
        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      }));
      await supabase.from('training_assignments').insert(trainingAssignments);
    }

    // Assign required document types
    const { data: docTypes } = await supabase
      .from('document_types')
      .select('id, name')
      .order('display_order');

    if (docTypes && docTypes.length > 0) {
      const documentRecords = docTypes.map((dt) => ({
        employee_id: profile.id,
        document_type_id: dt.id,
        document_type_name: dt.name,
        status: 'pending',
      }));
      await supabase.from('employee_documents').insert(documentRecords);
    }

    // Create digital ID card
    await supabase.from('digital_id_cards').insert({
      employee_id: profile.id,
      card_number: `ID-${employeeId}`,
      is_active: false, // Activate after onboarding complete
    });

    // Create welcome notification
    await supabase.from('notifications').insert({
      user_id: userId,
      title: '🎉 Welcome to OnboardPro!',
      message: `Welcome ${firstName}! Your onboarding journey begins now. Please complete your profile and required activities before your joining date.`,
      type: 'success',
    });

    // Send invite email (if Supabase Auth Magic Link)
    if (sendInvite) {
      await supabase.auth.admin.generateLink({
        type: 'invite',
        email: email.toLowerCase(),
        options: { redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/invite` },
      });
    }

    // Audit log
    const { data: { user: adminUser } } = await supabase.auth.getUser();
    await supabase.from('audit_logs').insert({
      user_id: adminUser?.id,
      action: 'employee_created',
      entity_type: 'employee_profile',
      entity_id: profile.id,
      metadata: { employee_id: employeeId, email, name: `${firstName} ${lastName}` },
    });

    return NextResponse.json({
      success: true,
      employeeId: profile.id,
      employeeCode: employeeId,
      message: sendInvite ? 'Employee created and invitation sent' : 'Employee created successfully',
    });

  } catch (error) {
    console.error('Create employee error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createAdminClient();
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const search = url.searchParams.get('search') || '';
    const status = url.searchParams.get('status') || '';
    const department = url.searchParams.get('department') || '';

    let query = supabase
      .from('employee_profiles')
      .select(`
        *,
        department:departments(id, name),
        office:offices(id, name),
        user:users(email, status)
      `, { count: 'exact' });

    if (search) {
      query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,employee_id.ilike.%${search}%`);
    }
    if (status) query = query.eq('employee_status', status);
    if (department) query = query.eq('department_id', department);

    const from = (page - 1) * limit;
    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, from + limit - 1);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ data, count, page, limit });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
