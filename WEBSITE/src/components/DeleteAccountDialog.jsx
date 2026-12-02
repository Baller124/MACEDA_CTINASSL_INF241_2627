export function DeleteAccountDialog({ deleting, onCancel, onConfirm }) {
  return (
    <div className="delete-account-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !deleting) onCancel()
    }}>
      <section className="delete-account-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-account-title" aria-describedby="delete-account-description">
        <p className="delete-account-dialog__eyebrow">Account action</p>
        <h2 id="delete-account-title">Delete your account?</h2>
        <p id="delete-account-description">This permanently removes your Urban Roll profile, including your saved contact information and profile image. This action cannot be undone.</p>
        <div className="delete-account-dialog__actions">
          <button type="button" className="delete-account-cancel" onClick={onCancel} disabled={deleting}>Cancel</button>
          <button type="button" className="delete-account-confirm" onClick={onConfirm} disabled={deleting}>{deleting ? 'Deleting...' : 'Delete Account'}</button>
        </div>
      </section>
    </div>
  )
}
