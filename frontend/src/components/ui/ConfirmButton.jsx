import { useState } from "react";
import Modal from "./Modal";

export default function ConfirmButton({ children = "Delete", message = "Are you sure? This cannot be undone.", onConfirm, className = "btn-danger btn-sm" }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      setOpen(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && (
        <Modal title="Please confirm" onClose={() => setOpen(false)}>
          <p className="mb-5">{message}</p>
          <div className="flex justify-end gap-2">
            <button className="btn-secondary" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button className="btn border-red-600 bg-red-600 text-white hover:bg-red-700" disabled={busy} onClick={confirm}>
              {busy ? "Please wait..." : "Yes, continue"}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
