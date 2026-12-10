import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { TextArea } from './FormControls';

export interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  reasonLabel?: string;
  defaultReason?: string;
  reasonPlaceholder?: string;
  cancelLabel?: string;
  confirmLabel: string;
  confirmVariant?: 'primary' | 'danger';
  extraContent?: ReactNode;
  footerNote?: string;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

/**
 * Native HTML <dialog> Confirmation Modal
 * Implements Figma modals (7:122, 7:123, 7:124) and supports optional
 * extraContent (e.g., role summary or duration selector) & danger variant.
 */
export function ConfirmModal({
  open,
  title,
  description,
  reasonLabel = 'Reason for this action',
  defaultReason = '',
  reasonPlaceholder = 'Enter a clear reason...',
  cancelLabel = 'Cancel',
  confirmLabel,
  confirmVariant = 'primary',
  extraContent,
  footerNote = 'This action is recorded in the admin activity log.',
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState(defaultReason);

  useEffect(() => {
    setReason(defaultReason);
  }, [defaultReason, open]);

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
      aria-labelledby="confirm-modal-title"
      aria-describedby="confirm-modal-desc"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onCancel();
        }
      }}
    >
      <div className="bg-surface rounded-[24px] p-8 sm:p-10 shadow-modal">
        <h2 id="confirm-modal-title" className="type-heading text-text">
          {title}
        </h2>
        <p id="confirm-modal-desc" className="text-body text-secondary mt-3 leading-relaxed">
          {description}
        </p>

        {extraContent && <div className="mt-5">{extraContent}</div>}

        <div className="mt-6">
          <TextArea
            label={reasonLabel}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={reasonPlaceholder}
            rows={3}
            surface="canvas"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
          <Button variant="secondary" size="lg" fullWidth onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant={confirmVariant}
            size="lg"
            fullWidth
            onClick={() => onConfirm(reason.trim() || defaultReason)}
          >
            {confirmLabel}
          </Button>
        </div>

        {footerNote && (
          <p className="text-small text-secondary mt-5">{footerNote}</p>
        )}
      </div>
    </dialog>
  );
}
