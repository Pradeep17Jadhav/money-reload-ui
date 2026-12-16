import { useCallback, useState } from "react";

/**
 * Holds the record a confirm dialog is asking about, so screens stop reaching
 * for `window.confirm`. `confirm` runs the delete and closes the dialog
 * whether it succeeds or fails; errors are the caller's to report.
 */
export const usePendingDelete = <T>(
  onDelete: (item: T) => Promise<void> | void,
) => {
  const [pending, setPending] = useState<T | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const ask = useCallback((item: T) => setPending(item), []);
  const cancel = useCallback(() => setPending(null), []);

  const confirm = useCallback(async () => {
    if (pending === null) return;
    setIsDeleting(true);
    try {
      await onDelete(pending);
    } finally {
      setIsDeleting(false);
      setPending(null);
    }
  }, [onDelete, pending]);

  return {
    pending,
    isOpen: pending !== null,
    isDeleting,
    ask,
    cancel,
    confirm,
  };
};
