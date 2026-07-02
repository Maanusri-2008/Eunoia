// Modal component
export function Modal({ isOpen, onClose, title, children, size = '', footer }) {
  if (!isOpen) return null;
  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${size}`} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ margin: 0, color: 'var(--teal-800)' }}>{title}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose} style={{ fontSize: '1.1rem' }}>✕</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

// Loading Spinner
export function LoadingSpinner({ size = 36, color }) {
  return (
    <div style={{
      width: size, height: size,
      border: `3px solid var(--teal-100)`,
      borderTopColor: color || 'var(--teal-600)',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
      display: 'inline-block',
    }} />
  );
}

// Progress Bar
export function ProgressBar({ value = 0, color, height = 8, showLabel = false }) {
  const pct = Math.min(100, Math.max(0, value));
  const barColor = color || (pct === 100 ? 'var(--sage-500)' : 'var(--teal-500)');
  return (
    <div>
      <div className="progress-bar-container" style={{ height }}>
        <div className="progress-bar-fill" style={{ width: `${pct}%`, background: barColor }} />
      </div>
      {showLabel && (
        <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: 4, textAlign: 'right' }}>
          {pct}%
        </div>
      )}
    </div>
  );
}

// Confirm Dialog
export function ConfirmModal({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger = false }) {
  if (!isOpen) return null;
  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 420 }}>
        <div className="modal-header">
          <h3 style={{ margin: 0, color: danger ? 'var(--coral-600)' : 'var(--teal-800)' }}>{title}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--gray-600)', lineHeight: 1.6 }}>{message}</p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={() => { onConfirm(); onClose(); }}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// Empty State
export function EmptyState({ icon = '📭', title = 'Nothing here', text = '', action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <div className="empty-state-title">{title}</div>
      {text && <p className="empty-state-text">{text}</p>}
      {action && <div style={{ marginTop: '1.5rem' }}>{action}</div>}
    </div>
  );
}

// Star Rating
export function StarRating({ value = 0, max = 5 }) {
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} style={{ color: i < Math.round(value) ? '#E8A94A' : 'var(--gray-200)', fontSize: '0.9rem' }}>★</span>
      ))}
      <span style={{ fontSize: '0.8rem', color: 'var(--gray-500)', marginLeft: 4 }}>{value.toFixed(1)}</span>
    </div>
  );
}
