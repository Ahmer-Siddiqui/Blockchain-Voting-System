import { toast, ToastOptions } from 'react-toastify';

// Common toast configuration
const defaultToastOptions: ToastOptions = {
  position: 'top-right',
  autoClose: 4000,
  closeOnClick: true,
  theme: 'dark'
};

// Define type for the title parameter
type ToastMessage = string;

export const showToast = (
  type: 'success' | 'info' | 'warning' | 'error',
  title: ToastMessage
): void => {
  toast.dismiss();
  toast[type](title, defaultToastOptions);
};
