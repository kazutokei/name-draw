import React, { useSyncExternalStore } from 'react';
import { Check, Info, AlertTriangle, AlertCircle, X } from 'lucide-react';
import {
  getToasts,
  subscribeToasts,
  dismissToast,
  pauseToast,
  resumeToast,
} from '../services/alertService';

const ICONS = {
  success: Check,
  info: Info,
  warning: AlertTriangle,
  error: AlertCircle,
};

export default function ToastViewport() {
  const toasts = useSyncExternalStore(subscribeToasts, getToasts, getToasts);

  return (
    <div
      className="toast-viewport"
      aria-live="polite"
      aria-relevant="additions text"
    >
      {toasts.map((toast) => {
        const Icon = ICONS[toast.type] || Info;
        return (
          <div
            key={toast.id}
            className={`toast-pill toast-pill--${toast.type}`}
            role={toast.type === 'error' ? 'alert' : 'status'}
            onMouseEnter={() => pauseToast(toast.id)}
            onMouseLeave={() => resumeToast(toast.id)}
            onFocus={() => pauseToast(toast.id)}
            onBlur={() => resumeToast(toast.id)}
          >
            <span className="toast-icon" aria-hidden="true">
              <Icon size={14} strokeWidth={2.4} />
            </span>
            <span className="toast-message">{toast.message}</span>
            <button
              type="button"
              className="toast-close"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
            >
              <X size={14} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
