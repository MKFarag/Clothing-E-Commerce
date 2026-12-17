import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  AlertCircleIcon,
  CheckCircleIcon,
  CloseIcon,
  InfoCircleIcon,
} from '../icons/Icons';

export type ToastVariant = 'info' | 'success' | 'error';

export interface ToastProps {
  message: string;
  variant?: ToastVariant;
  onDismiss?: () => void;
}

const VARIANT_STYLES: Record<ToastVariant, string> = {
  info: 'bg-ink text-cream border-ink',
  success: 'bg-ink text-cream border-ink',
  error: 'bg-blush text-ink border-ink',
};

function ToastIcon({ variant }: { variant: ToastVariant }) {
  if (variant === 'success') return <CheckCircleIcon className="w-5 h-5 shrink-0" />;
  if (variant === 'error') return <AlertCircleIcon className="w-5 h-5 shrink-0" />;
  return <InfoCircleIcon className="w-5 h-5 shrink-0" />;
}

export function Toast({ message, variant = 'info', onDismiss }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-between gap-3 min-w-[260px] max-w-sm px-4 py-3 rounded-2xl border shadow-md ${VARIANT_STYLES[variant]}`}
    >
      <div className="flex items-center gap-2.5 text-sm font-medium">
        <ToastIcon variant={variant} />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="إغلاق الإشعار"
          className="min-h-11 min-w-11 -my-2 -me-2 inline-flex items-center justify-center rounded-full hover:opacity-75 transition-opacity cursor-pointer"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback((message: string, variant: ToastVariant = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, variant }]);
  }, []);

  useEffect(() => {
    if (toasts.length === 0) return;

    const latest = toasts[0];
    const timer = window.setTimeout(() => {
      dismissToast(latest.id);
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [toasts, dismissToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toasts.length > 0 && (
        <div className="fixed bottom-5 start-5 z-50 flex flex-col gap-2">
          {toasts.map((toast) => (
            <Toast
              key={toast.id}
              message={toast.message}
              variant={toast.variant}
              onDismiss={() => dismissToast(toast.id)}
            />
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
