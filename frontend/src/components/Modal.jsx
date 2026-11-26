// Popup window. Shown only while the parent renders it:
// {showForm && <Modal title="New task" onClose={() => setShowForm(false)}> ... </Modal>}
export default function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      {/* stopPropagation so clicks inside the box don't close it */}
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="btn btn-ghost btn-sm modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
