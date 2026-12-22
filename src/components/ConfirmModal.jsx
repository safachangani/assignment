export default function ConfirmModal({
  title, body, discardLabel = 'Discard', saveLabel, stayLabel,
  onDiscard, onSave, onStay, saving,
}) {
  return (
    <div className="cm-overlay" onMouseDown={(e) => e.target === e.currentTarget && onStay()}>
      <div className="cm" role="alertdialog" aria-modal="true">
        <h2>{title}</h2>
        <p>{body}</p>
        <div className="cm-row">
          <button type="button" className="cm-discard" onClick={onDiscard}>{discardLabel}</button>
          <button type="button" className="cm-save" disabled={saving} onClick={onSave}>
            {saving ? 'Saving…' : saveLabel}
          </button>
        </div>
        <button type="button" className="cm-stay" onClick={onStay}>{stayLabel}</button>
      </div>
    </div>
  )
}