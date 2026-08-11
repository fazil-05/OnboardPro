'use client';

export default function AdminMentorsPage() {
  return (
    <div>
      <h1 className="page-title">Mentor Management</h1>
      <p className="page-subtitle">Assign and manage mentors for new joiners</p>
      <div className="card" style={{ marginTop: 20 }}>
        <div className="empty-state">
          <div className="empty-state-icon">
            <span style={{ fontSize: 32 }}>👨‍🏫</span>
          </div>
          <h3>Mentor Directory</h3>
          <p>View all mentors, their mentee assignments, and onboarding progress.</p>
        </div>
      </div>
    </div>
  );
}
