// Modal.jsx - Reusable modal container.
const Modal = ({ isOpen, title, children, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <div className="form-actions" style={{ justifyContent: 'space-between' }}>
          <h3>{title}</h3>
          <button type="button" onClick={onClose} className="primary-button">
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
