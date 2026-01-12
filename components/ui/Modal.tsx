import React, { ReactNode, useEffect } from 'react';
import { XIcon } from '../icons';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);

    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  if (!isOpen) return null;

  // This robust handler ensures that only a direct mousedown event on the backdrop
  // will close the modal. Clicks originating from within the modal content (e.g., on an input field)
  // will not trigger the close action, even if the mouse is released over the backdrop.
  const handleBackdropMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" 
        aria-modal="true" 
        role="dialog"
        onMouseDown={handleBackdropMouseDown}
    >
      <div 
        className="bg-hp-cream rounded-lg shadow-2xl p-6 w-full max-w-md m-4 border-2 border-hp-brown/20" 
        role="document"
      >
        <div className="flex justify-between items-center border-b-2 border-hp-brown/10 pb-3 mb-4">
          <h2 className="text-2xl font-serif text-hp-dark-green">{title}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-hp-brown/10" aria-label="Close modal">
            <XIcon className="w-6 h-6 text-hp-brown" />
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
};
