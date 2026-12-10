import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export interface FormModalProps {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Reusable native HTML <dialog> modal for structured forms & managers
 * (e.g., Manage Shop Categories).
 */
export function FormModal({
  open,
  title,
  description,
  onClose,
  children,
}: FormModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="admin-dialog"
      aria-labelledby="form-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <div className="bg-surface rounded-[24px] p-7 sm:p-9 shadow-modal max-h-[88vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="form-modal-title" className="type-heading text-text">
              {title}
            </h2>
            {description && (
              <p className="text-small sm:text-body text-secondary mt-1.5">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center min-h-10 min-w-10 rounded-xl text-secondary hover:text-text hover:bg-surface-muted/70 cursor-pointer shrink-0"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6">{children}</div>
      </div>
    </dialog>
  );
}
