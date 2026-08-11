import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createAdminClient();
    const { id: documentId } = await params;
    const body = await request.json();
    const { action, rejectionReason } = body;

    if (!['verify', 'reject', 'request_reupload'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    const { data: { user: adminUser } } = await supabase.auth.getUser();

    let updateData: Record<string, unknown> = {};

    if (action === 'verify') {
      updateData = {
        status: 'verified',
        verified_by: adminUser?.id,
        verified_at: new Date().toISOString(),
        rejection_reason: null,
      };
    } else if (action === 'reject') {
      if (!rejectionReason) {
        return NextResponse.json({ error: 'Rejection reason is required' }, { status: 400 });
      }
      updateData = {
        status: 'rejected',
        rejection_reason: rejectionReason,
        verified_by: null,
        verified_at: null,
      };
    } else if (action === 'request_reupload') {
      updateData = {
        status: 'pending',
        rejection_reason: rejectionReason || 'Please re-upload this document.',
        file_url: null,
        file_name: null,
        uploaded_at: null,
      };
    }

    const { data: doc, error } = await supabase
      .from('employee_documents')
      .update(updateData)
      .eq('id', documentId)
      .select('*, employee:employee_profiles(user_id, first_name, last_name)')
      .single();

    if (error || !doc) {
      return NextResponse.json({ error: 'Failed to update document' }, { status: 500 });
    }

    // Send notification to employee
    const employee = doc.employee as { user_id?: string; first_name?: string; last_name?: string };
    if (employee?.user_id) {
      let notifTitle = '';
      let notifMessage = '';
      let notifType = 'info';

      if (action === 'verify') {
        notifTitle = `✅ Document Verified: ${doc.document_type_name}`;
        notifMessage = `Your ${doc.document_type_name} has been verified and approved.`;
        notifType = 'success';
      } else if (action === 'reject') {
        notifTitle = `❌ Document Rejected: ${doc.document_type_name}`;
        notifMessage = `Your ${doc.document_type_name} was rejected. Reason: ${rejectionReason}. Please upload a new copy.`;
        notifType = 'error';
      } else {
        notifTitle = `📋 Re-upload Required: ${doc.document_type_name}`;
        notifMessage = `Please re-upload your ${doc.document_type_name}. ${rejectionReason || ''}`;
        notifType = 'warning';
      }

      await supabase.from('notifications').insert({
        user_id: employee.user_id,
        title: notifTitle,
        message: notifMessage,
        type: notifType,
        action_url: '/employee/documents',
      });
    }

    // Audit log
    await supabase.from('audit_logs').insert({
      user_id: adminUser?.id,
      action: `document_${action}`,
      entity_type: 'employee_document',
      entity_id: documentId,
      metadata: { document_type: doc.document_type_name, reason: rejectionReason },
    });

    return NextResponse.json({ success: true, document: doc });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
