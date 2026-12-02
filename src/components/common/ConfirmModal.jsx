import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#26352E]/40 backdrop-blur-xs p-4"
    >
      <div className="animate-modal-in bg-white rounded-3xl shadow-2xl border border-[#E8E5DD] max-w-md w-full p-7">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div
              className={`p-3 rounded-2xl ${
                variant === 'danger'
                  ? 'bg-red-50 text-[#C74747]'
                  : 'bg-[#F5DCC7] text-[#9A4228]'
              }`}
            >
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#26352E]">{title}</h3>
          </div>
          <button
            onClick={onCancel}
            className="text-[#69766D] hover:text-[#26352E] p-1.5 rounded-xl hover:bg-[#F1EEE6] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-4 text-base text-[#69766D] leading-relaxed">{message}</p>

        <div className="mt-7 flex items-center justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-5 py-2.5 text-sm font-semibold text-[#26352E] bg-[#F1EEE6] hover:bg-[#E8E5DD] rounded-xl transition-colors active:scale-98"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`px-5 py-2.5 text-sm font-bold text-white rounded-xl transition-all active:scale-98 ${
              variant === 'danger'
                ? 'bg-[#C74747] hover:bg-red-700'
                : 'bg-[#174D3A] hover:bg-[#287A59]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
