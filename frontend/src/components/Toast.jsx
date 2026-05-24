// Toast.jsx - Short-lived feedback message.
import { useEffect } from 'react';

const Toast = ({ message, type = 'success', onClose, duration = 2800 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onClose) onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!message) return null;
  return <div className={`toast ${type}`}>{message}</div>;
};

export default Toast;
