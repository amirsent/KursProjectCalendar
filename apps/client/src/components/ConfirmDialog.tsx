import { AlertTriangle } from "lucide-react";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmText: string;
  cancelText?: string;
  onConfirm: () => void;
  onClose: () => void;
};

export function ConfirmDialog({
  open,
  title,
  description,
  confirmText,
  cancelText = "Оставить",
  onConfirm,
  onClose
}: ConfirmDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="confirm-icon">
          <AlertTriangle size={24} />
        </div>
        <div>
          <h2 id="confirm-title">{title}</h2>
          <p>{description}</p>
        </div>
        <div className="confirm-actions">
          <button className="secondary-button compact" onClick={onClose}>
            {cancelText}
          </button>
          <button className="danger-button solid" onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
