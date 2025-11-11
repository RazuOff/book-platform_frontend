import React, { useEffect } from 'react';

const ANIMATION_TIME = 200; // ms

export default function Toast({ open, message, onClose, type = 'success' }) {
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(onClose, 2000);
    return () => clearTimeout(timer);
  }, [open, onClose]);

  return (
    <div
      aria-live="polite"
      className={`fixed left-1/2 bottom-8 z-50 pointer-events-none flex flex-col items-center ${open ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} transition-all duration-200`}
      style={{ transform: 'translate(-50%, 0)' }}
    >
      <div
        className={`shadow-lg rounded px-6 py-3 text-sm font-medium bg-white text-gray-900 border
          ${type === 'success' ? 'border-green-300 bg-green-50 text-green-800'
            : type === 'error' ? 'border-red-300 bg-red-50 text-red-800'
            : 'border-blue-300 bg-blue-50 text-blue-800'}
        `}
        style={{ minWidth: '200px', textAlign: 'center', pointerEvents: 'auto' }}
      >
        {message}
      </div>
    </div>
  );
}
