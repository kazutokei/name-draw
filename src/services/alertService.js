// File: src/services/alertService.js
import Swal from 'sweetalert2';

// YOUR BRAND COLORS
const COLORS = {
  primary: 'var(--night-700)', // Night blue
  danger: 'var(--red)',  // Theme action colour
  warning: '#FF9800', // Orange
  text: 'var(--ink)'     // Night ink
};

// Always pass titles as `titleText`, never `title`: SweetAlert2 renders `title`
// as HTML, and titles can contain player names.

// 1. Error Message
export const showError = (title, text) => {
  return Swal.fire({
    titleText: title || 'Oops!',
    text: text,
    icon: 'error',
    confirmButtonColor: COLORS.danger,
    confirmButtonText: 'Try Again',
    background: '#fff',
    color: COLORS.text,
    padding: '2rem'
  });
};

// 2. Confirmation Dialog
export const showConfirm = async (title, text, confirmText = 'Yes, do it!') => {
  const result = await Swal.fire({
    titleText: title,
    text: text,
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: COLORS.primary,
    cancelButtonColor: COLORS.danger,
    confirmButtonText: confirmText,
    cancelButtonText: 'Cancel',
    background: '#fff',
    color: COLORS.text,
    reverseButtons: true
  });
  return result.isConfirmed;
};

// 3. Toast Notification (lightweight queued store rendered by ToastViewport)
const MAX_TOASTS = 3;
const TOAST_DURATION_MS = 2800;

let nextToastId = 1;
let toasts = [];
const timers = new Map();
const listeners = new Set();

const notify = () => {
  listeners.forEach((listener) => listener());
};

const scheduleDismiss = (id, delay) => {
  const existing = timers.get(id);
  if (existing) clearTimeout(existing.handle);
  const startedAt = Date.now();
  const handle = setTimeout(() => {
    dismissToast(id);
  }, delay);
  timers.set(id, { handle, startedAt, remaining: delay });
};

export const dismissToast = (id) => {
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer.handle);
    timers.delete(id);
  }
  const next = toasts.filter((t) => t.id !== id);
  if (next.length !== toasts.length) {
    toasts = next;
    notify();
  }
};

export const pauseToast = (id) => {
  const timer = timers.get(id);
  if (!timer || !timer.handle) return;
  clearTimeout(timer.handle);
  const elapsed = Date.now() - timer.startedAt;
  timers.set(id, {
    handle: null,
    startedAt: 0,
    remaining: Math.max(400, timer.remaining - elapsed),
  });
};

export const resumeToast = (id) => {
  const timer = timers.get(id);
  if (!timer || timer.handle) return;
  scheduleDismiss(id, timer.remaining);
};

export const clearToasts = () => {
  timers.forEach((timer) => {
    if (timer.handle) clearTimeout(timer.handle);
  });
  timers.clear();
  if (toasts.length > 0) {
    toasts = [];
    notify();
  }
};

export const getToasts = () => toasts;

export const subscribeToasts = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const showToast = (title, icon = 'success') => {
  const message = String(title ?? '').trim();
  if (!message) return null;

  const id = nextToastId++;
  const type = ['success', 'info', 'warning', 'error'].includes(icon) ? icon : 'info';

  const next = [...toasts, { id, message, type }];
  while (next.length > MAX_TOASTS) {
    const evicted = next.shift();
    const timer = timers.get(evicted.id);
    if (timer?.handle) clearTimeout(timer.handle);
    timers.delete(evicted.id);
  }

  toasts = next;
  scheduleDismiss(id, TOAST_DURATION_MS);
  notify();
  return id;
};