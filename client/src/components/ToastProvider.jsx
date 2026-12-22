import { createContext, useCallback, useContext, useState } from 'react';
import { CheckIcon, AlertIcon, CloseIcon } from './Icons';

const ToastContext = createContext(null);
const TOAST_DURATION_MS = 3500;
let nextToastId = 1;

/**
 * Lightweight toast notification system.
 * Any component can call showToast(message, type) through the useToast() hook.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = nextToastId++;
      setToasts((current) => [...current, { id, message, type }]);
      setTimeout(() => dismissToast(id), TOAST_DURATION_MS);
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-container" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'}>
            {toast.type === 'error' ? <AlertIcon /> : <CheckIcon />}
            <span>{toast.message}</span>
            <button className="icon-button" onClick={() => dismissToast(toast.id)} aria-label="Dismiss notification">
              <CloseIcon />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>');
  return context;
}
