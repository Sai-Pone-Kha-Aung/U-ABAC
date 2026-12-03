import { useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';

export interface ToastProps {
  message: string | null;
  onDismiss: () => void;
  durationMs?: number;
}

export function Toast({ message, onDismiss, durationMs = 4000 }: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss, durationMs]);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl bg-text text-surface px-5 py-3.5 shadow-modal max-w-md"
    >
      <CheckCircle2 size={18} className="text-positive-soft shrink-0" aria-hidden="true" />
      <span className="text-small font-medium">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-2 p-1 rounded-lg text-surface/75 hover:text-surface hover:bg-surface/10 cursor-pointer"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
