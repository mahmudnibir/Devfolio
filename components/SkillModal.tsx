import React, { useEffect, useRef } from 'react';
import type { Skill } from '../types';

interface SkillModalProps {
  isOpen: boolean;
  onClose: () => void;
  // FIX: The `skill` prop passed from the parent component includes an `icon` property which is a ReactNode.
  // The type is updated to reflect this, resolving the TypeScript error.
  skill: Skill & { icon: React.ReactNode };
}

const SkillModal: React.FC<SkillModalProps> = ({ isOpen, onClose, skill }) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if(isOpen) {
      modalRef.current?.focus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4 transition-opacity duration-300"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="skill-modal-title"
    >
      <div
        ref={modalRef}
        className="bg-cream-100 rounded-lg shadow-2xl w-full max-w-lg mx-auto transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
        style={{ animationFillMode: 'forwards' }}
      >
        <div className="p-6 md:p-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="text-amber-500">{skill.icon}</div>
              <h2 id="skill-modal-title" className="text-2xl font-bold text-stone-800">
                {skill.name}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="text-stone-400 hover:text-stone-600 transition-colors"
              aria-label="Close modal"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <p className="mt-4 text-stone-600">{skill.description}</p>

          <div className="mt-6">
            <h4 className="font-semibold text-stone-700 mb-3">My Experience Includes:</h4>
            <ul className="space-y-2 list-disc list-inside text-stone-600">
              {skill.details.map((detail, index) => (
                <li key={index}>{detail}</li>
              ))}
            </ul>
          </div>
        </div>
         <div className="bg-cream-200/50 px-6 py-4 rounded-b-lg text-right">
             <button
              onClick={onClose}
              className="bg-amber-500 text-white font-semibold py-2 px-5 rounded-md hover:bg-amber-600 transition-all duration-300"
            >
              Close
            </button>
        </div>
      </div>
    </div>
  );
};

export default SkillModal;