import React from 'react';

const DeleteModal = ({ student, onConfirm, onClose, loading }) => {
  if (!student) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 420 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title" style={{ color: 'var(--accent-danger)' }}>
            🗑 Delete Student
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: 'var(--text-muted)' }}>×</button>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            Are you sure you want to delete <strong style={{ color: 'var(--text-primary)' }}>{student.fullName}</strong>?
            This action <strong style={{ color: 'var(--accent-danger)' }}>cannot be undone</strong>.
          </p>
          <div style={{ marginTop: 16, padding: 14, background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 8 }}>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              <div>📧 {student.email}</div>
              <div>🏫 {student.department} • {student.course}</div>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn btn-danger" onClick={() => onConfirm(student.id)} disabled={loading}>
            {loading ? 'Deleting...' : '🗑 Delete Student'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;
