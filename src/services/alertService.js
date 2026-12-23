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

// 1. Success Message
export const showSuccess = (title, text) => {
  return Swal.fire({
    titleText: title,
    text: text,
    icon: 'success',
    confirmButtonColor: COLORS.primary,
    confirmButtonText: 'Awesome',
    background: '#fff',
    color: COLORS.text,
    borderRadius: '20px',
    padding: '2rem'
  });
};

// 2. Error Message
export const showError = (title, text) => {
  return Swal.fire({
    titleText: title || 'Oops!',
    text: text,
    icon: 'error',
    confirmButtonColor: COLORS.danger,
    confirmButtonText: 'Try Again',
    background: '#fff',
    color: COLORS.text,
    borderRadius: '20px',
    padding: '2rem'
  });
};

// 3. Confirmation Dialog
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
    borderRadius: '20px',
    reverseButtons: true
  });
  return result.isConfirmed;
};

// 4. Toast Notification
export const showToast = (title, icon = 'success') => {
  const Toast = Swal.mixin({
    toast: true,
    position: window.matchMedia && window.matchMedia('(max-width: 600px)').matches ? 'bottom' : 'top-end',
    showConfirmButton: false,
    timer: 2200,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.addEventListener('mouseenter', Swal.stopTimer)
      toast.addEventListener('mouseleave', Swal.resumeTimer)
    }
  });

  Toast.fire({
    icon: icon,
    titleText: title
  });
};