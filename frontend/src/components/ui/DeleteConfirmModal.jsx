import React, { createContext, useContext, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Trash2, AlertTriangle, X } from 'lucide-react';

const DeleteConfirmContext = createContext({
  confirmDelete: () => Promise.resolve(false),
});

/**
 * Delete Confirmation Modal Dialog Component
 * Styled strictly with ZINMATT Foundation design tokens.
 */
export function DeleteConfirmModal({
  isOpen,
  title = 'Delete Confirmation',
  message,
  itemName = '',
  confirmText = 'Yes, Delete',
  cancelText = 'No, Cancel',
  onConfirm,
  onClose,
}) {
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Full-screen backdrop overlay covering sidebar, header, and entire window */}
      <div
        className="fixed inset-0 z-[9998] bg-[#242424]/45 backdrop-blur-md transition-all duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-[9999] bg-[#FFFFFF] rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] border border-[#EEEEEE] max-w-md w-full p-6 text-center animate-scale-up space-y-4 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close "X" button in top-right */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-[#666666] hover:text-[#242424] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Danger Trash Icon Badge */}
        <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center mx-auto shadow-xs">
          <Trash2 className="w-7 h-7 stroke-[2]" />
        </div>

        {/* Title */}
        <div>
          <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-xl text-[#242424]">
            {title}
          </h3>
          <p className="font-['Inter',_sans-serif] text-sm text-[#666666] mt-2 leading-relaxed">
            {message || (
              <>
                Are you sure you want to delete{' '}
                {itemName ? (
                  <span className="font-bold text-[#242424]">"{itemName}"</span>
                ) : (
                  'this item'
                )}
                ?
              </>
            )}
          </p>
          <p className="text-xs text-rose-500 font-semibold mt-1">
            This action cannot be undone.
          </p>
        </div>

        {/* Action Buttons: Yes / No */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFFFF] text-[#242424] font-bold text-sm hover:bg-[#F9FAFB] active:scale-95 transition-all cursor-pointer select-none"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all cursor-pointer select-none inline-flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-4 h-4 stroke-[2.2]" />
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/**
 * Global Delete Confirm Provider for React Component Tree
 */
export function DeleteConfirmProvider({ children }) {
  const [modalState, setModalState] = useState({
    isOpen: false,
    title: 'Delete Confirmation',
    message: '',
    itemName: '',
    confirmText: 'Yes, Delete',
    cancelText: 'No, Cancel',
    resolver: null,
    onConfirmCallback: null,
  });

  const confirmDelete = (options = {}) => {
    return new Promise((resolve) => {
      setModalState({
        isOpen: true,
        title: options.title || 'Delete Confirmation',
        message: options.message || '',
        itemName: options.itemName || '',
        confirmText: options.confirmText || 'Yes, Delete',
        cancelText: options.cancelText || 'No, Cancel',
        resolver: resolve,
        onConfirmCallback: typeof options.onConfirm === 'function' ? options.onConfirm : null,
      });
    });
  };

  const handleClose = () => {
    if (modalState.resolver) {
      modalState.resolver(false);
    }
    setModalState((prev) => ({ ...prev, isOpen: false, resolver: null, onConfirmCallback: null }));
  };

  const handleConfirm = () => {
    if (modalState.onConfirmCallback) {
      try {
        modalState.onConfirmCallback();
      } catch (err) {
        console.error('[DeleteConfirm Callback Error]', err);
      }
    }
    if (modalState.resolver) {
      modalState.resolver(true);
    }
    setModalState((prev) => ({ ...prev, isOpen: false, resolver: null, onConfirmCallback: null }));
  };

  return (
    <DeleteConfirmContext.Provider value={{ confirmDelete }}>
      {children}
      <DeleteConfirmModal
        isOpen={modalState.isOpen}
        title={modalState.title}
        message={modalState.message}
        itemName={modalState.itemName}
        confirmText={modalState.confirmText}
        cancelText={modalState.cancelText}
        onClose={handleClose}
        onConfirm={handleConfirm}
      />
    </DeleteConfirmContext.Provider>
  );
}

/**
 * Hook to consume delete confirmation anywhere in the Admin dashboard
 */
export function useDeleteConfirm() {
  const context = useContext(DeleteConfirmContext);
  return context || {
    confirmDelete: (options = {}) => {
      if (typeof options.onConfirm === 'function') {
        options.onConfirm();
      }
      return Promise.resolve(true);
    },
  };
}

export default DeleteConfirmModal;
