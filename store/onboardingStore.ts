
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface OnboardingState {
  isComplete: boolean;
  isVisible: boolean; // For the wizard modal
  currentStep: number; // For the wizard modal
  tooltipStep: number; // 0 = off, 1 = first tooltip, etc.
  actions: {
    start: () => void;
    nextStep: () => void;
    finish: () => void; // Finishes wizard, starts tooltips
    close: () => void; // Closes wizard
    nextTooltip: () => void;
    hideTooltips: () => void;
    reset: () => void;
  };
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      // Default to false so new users MUST go through setup
      isComplete: false, 
      isVisible: false,
      currentStep: 1,
      tooltipStep: 0,
      actions: {
        start: () => {
            if (!get().isComplete) {
                set({ isVisible: true, currentStep: 1 });
            }
        },
        nextStep: () => set(state => ({ currentStep: state.currentStep + 1 })),
        finish: () => {
            set({ isVisible: false, isComplete: true, tooltipStep: 1 });
        },
        close: () => set({ isVisible: false }),
        nextTooltip: () => set(state => ({ tooltipStep: state.tooltipStep + 1 })),
        hideTooltips: () => set({ tooltipStep: 0 }),
        reset: () => {
            set({ isComplete: false, isVisible: true, currentStep: 1, tooltipStep: 0 });
        }
      },
    }),
    {
      name: 'harvestpak-onboarding',
    }
  )
);
