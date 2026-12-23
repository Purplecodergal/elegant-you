import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ConsultationPreferences, RecommendationResponse } from '../types';
import { readStorage, removeStorage, STORAGE_KEYS, writeStorage } from '../lib/storage';

export type ConsultationStep =
  | 'style'
  | 'occasion_colors'
  | 'fit_comfort'
  | 'budget'
  | 'body_consent'
  | 'complexion'
  | 'fragrance'
  | 'results';

export interface SavedConsultationState {
  step: ConsultationStep;
  paused: boolean;
  preferences: ConsultationPreferences;
  result: RecommendationResponse | null;
  decisions: Record<string, 'approved' | 'rejected'>;
  updatedAt: string;
}

export const INITIAL_PREFERENCES: ConsultationPreferences = {
  styleGoal: '',
  stylePresets: [],
  occasions: [],
  preferredColors: [],
  fitPrefs: [],
  comfortNote: '',
  budget: 'flexible',
  complexion: '',
  bodyFitConsent: 'unset',
  bodyFitNotes: '',
  scentFamilies: [],
  scentIntensity: '',
};

const INITIAL_STATE: SavedConsultationState = {
  step: 'style',
  paused: false,
  preferences: INITIAL_PREFERENCES,
  result: null,
  decisions: {},
  updatedAt: new Date().toISOString(),
};

interface ConsultationContextValue {
  state: SavedConsultationState;
  setStep: (step: ConsultationStep) => void;
  setPaused: (paused: boolean) => void;
  updatePreferences: (patch: Partial<ConsultationPreferences>) => void;
  setResult: (result: RecommendationResponse | null) => void;
  setDecision: (productId: string, decision: 'approved' | 'rejected' | null) => void;
  resetConsultation: () => void;
}

const ConsultationContext = createContext<ConsultationContextValue | null>(null);

export function ConsultationProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SavedConsultationState>(() => {
    const saved = readStorage<SavedConsultationState | null>(STORAGE_KEYS.consultation, null);
    if (!saved || !saved.preferences) return INITIAL_STATE;
    return {
      ...INITIAL_STATE,
      ...saved,
      preferences: { ...INITIAL_PREFERENCES, ...saved.preferences },
    };
  });

  useEffect(() => {
    writeStorage(STORAGE_KEYS.consultation, { ...state, updatedAt: new Date().toISOString() });
  }, [state]);

  const setStep = (step: ConsultationStep) =>
    setState((prev) => ({ ...prev, step, paused: false }));

  const setPaused = (paused: boolean) =>
    setState((prev) => ({ ...prev, paused }));

  const updatePreferences = (patch: Partial<ConsultationPreferences>) =>
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        ...patch,
        // Ensure bodyFitNotes is cleared immediately if consent is not granted
        ...(patch.bodyFitConsent && patch.bodyFitConsent !== 'granted'
          ? { bodyFitNotes: '' }
          : {}),
      },
    }));

  const setResult = (result: RecommendationResponse | null) =>
    setState((prev) => ({ ...prev, result }));

  const setDecision = (productId: string, decision: 'approved' | 'rejected' | null) =>
    setState((prev) => {
      const next = { ...prev.decisions };
      if (!decision) {
        delete next[productId];
      } else {
        next[productId] = decision;
      }
      return { ...prev, decisions: next };
    });

  const resetConsultation = () => {
    removeStorage(STORAGE_KEYS.consultation);
    setState({ ...INITIAL_STATE, updatedAt: new Date().toISOString() });
  };

  return (
    <ConsultationContext.Provider
      value={{
        state,
        setStep,
        setPaused,
        updatePreferences,
        setResult,
        setDecision,
        resetConsultation,
      }}
    >
      {children}
    </ConsultationContext.Provider>
  );
}

export function useConsultation() {
  const ctx = useContext(ConsultationContext);
  if (!ctx) throw new Error('useConsultation must be used within ConsultationProvider');
  return ctx;
}
