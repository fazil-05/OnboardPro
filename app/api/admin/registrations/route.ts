import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

// POST /api/admin/registrations — Approve or Reject a pending registration
export async function POST(request: NextRequest) {
  try {
    const supabase = await createAdminClient();
    const body = await request.json();
    const { userId, action, rejectionReason } = body;

    if (!userId || !action) {
      return NextResponse.json({ error: 'userId and action are required' }, { status: 400 });
    }

    // Verify caller is admin/super_admin
    const { data: { user: callerAuth } } = await supabase.auth.getUser();
    if (!callerAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: callerUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', callerAuth.id)
      .single();

    if (!callerUser || !['admin', 'super_admin'].includes(callerUser.role)) {
      return NextResponse.json({ error: 'Forbidden — admin access required' }, { status: 403 });
    }

    // Fetch the pending user
    const { data: pendingUser } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .eq('status', 'pending_approval')
      .single();

    if (!pendingUser) {
      return NextResponse.json({ error: 'Pending registration not found' }, { status: 404 });
    }

    if (action === 'approve') {
      // --- APPROVE ---

      // 1. Update user status to active
      const { error: updateErr } = await supabase
        .from('users')
        .update({
          status: 'active',
          approved_at: new Date().toISOString(),
          approved_by: callerAuth.id,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (updateErr) {
        return NextResponse.json({ error: 'Failed to update user status' }, { status: 500 });
      }

      // 2. Confirm their email in auth (so they can login)
      await supabase.auth.admin.updateUserById(userId, {
        email_confirm: true,
      });

      // 3. Generate employee ID
      const { count: empCount } = await supabase
        .from('employee_profiles')
        .select('*', { count: 'exact', head: true });
      const empNumber = ((empCount || 0) + 1001).toString().padStart(4, '0');
      const employeeId = `EMP${empNumber}`;

      // 4. Create employee profile
      const { data: profile, error: profileErr } = await supabase
        .from('employee_profiles')
        .insert({
          user_id: userId,
          employee_id: employeeId,
          first_name: pendingUser.first_name,
          last_name: pendingUser.last_name || null,
          mobile_number: pendingUser.phone || null,
          designation: pendingUser.designation || null,
          department_id: pendingUser.department_id || null,
          joining_date: pendingUser.expected_joining_date || null,
          employee_status: 'profile_pending',
          employment_type: 'full_time',
        })
        .select()
        .single();

      if (profileErr || !profile) {
        return NextResponse.json({ error: 'Failed to create employee profile' }, { status: 500 });
      }

      // 5. Assign mandatory training
      const { data: mandatoryTraining } = await supabase
        .from('training_modules')
        .select('id')
        .eq('is_mandatory', true)
        .eq('status', 'published');

      if (mandatoryTraining && mandatoryTraining.length > 0) {
        await supabase.from('training_assignments').insert(
          mandatoryTraining.map(t => ({
            employee_id: profile.id,
            training_id: t.id,
            status: 'not_started',
            due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          }))
        );
      }

      // 6. Assign required documents
      const { data: docTypes } = await supabase
        .from('document_types')
        .select('id, name')
        .order('display_order');

      if (docTypes && docTypes.length > 0) {
        await supabase.from('employee_documents').insert(
          docTypes.map(dt => ({
            employee_id: profile.id,
            document_type_id: dt.id,
            document_type_name: dt.name,
            status: 'pending',
          }))
        );
      }

      // 7. Assign default checklist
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

      // 8. Create digital ID card
      await supabase.from('digital_id_cards').insert({
        employee_id: profile.id,
        card_number: `ID-${employeeId}`,
        is_active: false,
      });

      // 9. Send welcome notification
      await supabase.from('notifications').insert({
        user_id: userId,
        title: '🎉 Your account has been approved!',
        message: `Welcome ${pendingUser.first_name}! Your registration has been approved by HR. You can now log in and begin your onboarding journey.`,
        type: 'success',
      });

      // 10. Audit log
      await supabase.from('audit_logs').insert({
        user_id: callerAuth.id,
        action: 'registration_approved',
        entity_type: 'users',
        entity_id: userId,
        metadata: { email: pendingUser.email, employee_id: employeeId, approved_by: callerAuth.id },
      });

      return NextResponse.json({
        success: true,
        message: `${pendingUser.first_name}'s registration approved successfully.`,
        employeeId: profile.id,
      });

    } else if (action === 'reject') {
      // --- REJECT ---

      // 1. Delete the auth user (cascades to users table)
      const { error: deleteErr } = await supabase.auth.admin.deleteUser(userId);

      if (deleteErr) {
        return NextResponse.json({ error: 'Failed to delete user account' }, { status: 500 });
      }

      // 2. Audit log
      await supabase.from('audit_logs').insert({
        user_id: callerAuth.id,
        action: 'registration_rejected',
        entity_type: 'users',
        entity_id: userId,
        metadata: { email: pendingUser.email, reason: rejectionReason || 'No reason given', rejected_by: callerAuth.id },
      });

      return NextResponse.json({
        success: true,
        message: `${pendingUser.first_name}'s registration has been rejected.`,
      });

    } else {
      return NextResponse.json({ error: 'Invalid action — use "approve" or "reject"' }, { status: 400 });
    }

  } catch (err) {
    console.error('Registration action error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/admin/registrations — Fetch all pending approvals
export async function GET(request: NextRequest) {
  try {
    const supabase = await createAdminClient();

    // Verify caller is admin
    const { data: { user: callerAuth } } = await supabase.auth.getUser();
    if (!callerAuth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: callerUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', callerAuth.id)
      .single();

    if (!callerUser || !['admin', 'super_admin'].includes(callerUser.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { data, count, error } = await supabase
      .from('users')
      .select(`
        id, email, first_name, last_name, phone, designation,
        expected_joining_date, created_at, department_id,
        department:departments(id, name)
      `, { count: 'exact' })
      .eq('status', 'pending_approval')
      .order('created_at', { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ data, count });
  } catch (err) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
