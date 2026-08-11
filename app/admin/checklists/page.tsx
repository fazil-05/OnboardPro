'use client';

export default function AdminChecklistsPage() {
  return (
    <div>
      <h1 className="page-title">Checklist Management</h1>
      <p className="page-subtitle">Create and manage onboarding checklists</p>
      <div className="card" style={{ marginTop: 20 }}>
        <div className="empty-state">
          <div className="empty-state-icon">
            <span style={{ fontSize: 32 }}>✅</span>
          </div>
          <h3>Checklist Manager</h3>
          <p>Create, edit, and assign checklists to new joiners based on department and office.</p>
        </div>
      </div>
    </div>
  );
}
