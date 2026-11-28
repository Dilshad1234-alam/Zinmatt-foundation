import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const DonateModalContext = createContext(null);

/**
 * Global Donate Modal Context for ZINMATT Foundation
 * Allows any component or CTA across the site to trigger the donation modal,
 * optionally pre-selecting a cause, frequency, or amount.
 */
export function DonateModalProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [modalOptions, setModalOptions] = useState({
    cause: 'General Fund',
    amount: 1200,
    frequency: 'one-time',
  });

  const openDonateModal = useCallback((options = {}) => {
    const safeOptions =
      options && typeof options === 'object' && !('nativeEvent' in options)
        ? options
        : {};
    setModalOptions({
      cause: safeOptions.cause || 'General Fund',
      amount:
        typeof safeOptions.amount === 'number' && !isNaN(safeOptions.amount) && safeOptions.amount > 0
          ? safeOptions.amount
          : 1200,
      frequency: safeOptions.frequency || 'one-time',
    });
    setIsOpen(true);
  }, []);

  const closeDonateModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Lock body scroll while the modal is open
  useEffect(() => {
    if (typeof document === 'undefined' || !document.body) return;
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen]);

  // Close modal when pressing Escape key
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        closeDonateModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeDonateModal]);

  return (
    <DonateModalContext.Provider
      value={{
        isOpen,
        openDonateModal,
        closeDonateModal,
        modalOptions,
      }}
    >
      {children}
    </DonateModalContext.Provider>
  );
}

export function useDonateModal() {
  const context = useContext(DonateModalContext);
  if (!context) {
    throw new Error('useDonateModal must be used within a DonateModalProvider');
  }
  return context;
}
