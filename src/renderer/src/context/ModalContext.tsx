import React, { createContext, useContext, useState, useCallback } from 'react';
import AlertModal from '../components/modals/AlertModal';

type ModalType = 'alert' | 'confirm' | 'success' | 'danger';

interface ModalState {
  isOpen: boolean;
  type: ModalType;
  title: string;
  message: string;
  onConfirm?: () => void;
}

interface ModalContextType {
  showAlert: (title: string, message: string, type?: ModalType) => void;
  showConfirm: (title: string, message: string, onConfirm: () => void) => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export function ModalProvider({ children }: { children: React.ReactNode }) {
  const [modal, setModal] = useState<ModalState>({
    isOpen: false, type: 'alert', title: '', message: ''
  });

  // Basit bilgi/uyarı kutusu
  const showAlert = useCallback((title: string, message: string, type: ModalType = 'alert') => {
    setModal({ isOpen: true, type, title, message });
  }, []);

  // Onay kutusu (Evet/Hayır)
  const showConfirm = useCallback((title: string, message: string, onConfirm: () => void) => {
    setModal({ isOpen: true, type: 'confirm', title, message, onConfirm });
  }, []);

  const close = () => setModal(prev => ({ ...prev, isOpen: false }));

  return (
    <ModalContext.Provider value={{ showAlert, showConfirm }}>
      {children}
      {/* Modal Bileşeni Burada Render Edilir */}
      <AlertModal config={modal} onClose={close} />
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) throw new Error('useModal must be used within a ModalProvider');
  return context;
}