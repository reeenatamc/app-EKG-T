import { create } from 'zustand';

import { fetchTrial, type TrialState } from '@/trial/trialApi';

/**
 * Estado del modo prueba en la app.
 *
 * `state` es lo ultimo que dijo el servidor. `active` es la hoja que se esta
 * fotografiando ahora: se fija al tocar «Fotografiar hoja N» y se consume al
 * enviar, junto con las medidas de uso de esa captura.
 */
export interface ActiveSheet {
  readonly caseNumber: number;
  readonly startedAt: number;
  readonly retakes: number;
  readonly rotations: number;
}

export interface TrialMetrics {
  readonly captureSeconds: number;
  readonly retakes: number;
  readonly rotations: number;
}

interface TrialStore {
  readonly state: TrialState | null;
  readonly isParticipant: boolean;
  readonly active: ActiveSheet | null;
  readonly set: (state: TrialState) => void;
  readonly refresh: () => Promise<void>;
  readonly start: (caseNumber: number) => void;
  readonly retake: () => void;
  readonly rotate: () => void;
  readonly finish: () => { caseNumber: number; metrics: TrialMetrics } | null;
  readonly cancel: () => void;
  readonly reset: () => void;
}

export const useTrial = create<TrialStore>((set, get) => ({
  state: null,
  isParticipant: false,
  active: null,

  set: (state) => set({ state, isParticipant: true }),

  refresh: async () => {
    const result = await fetchTrial();
    if (result.ok) {
      set({ state: result.value, isParticipant: true });
    } else if (result.reason === 'not-participant') {
      set({ state: null, isParticipant: false });
    }
  },

  start: (caseNumber) =>
    set({ active: { caseNumber, startedAt: Date.now(), retakes: 0, rotations: 0 } }),

  retake: () => {
    const a = get().active;
    if (a) set({ active: { ...a, retakes: a.retakes + 1 } });
  },

  rotate: () => {
    const a = get().active;
    if (a) set({ active: { ...a, rotations: a.rotations + 1 } });
  },

  finish: () => {
    const a = get().active;
    if (!a) return null;
    set({ active: null });
    return {
      caseNumber: a.caseNumber,
      metrics: {
        captureSeconds: Math.round((Date.now() - a.startedAt) / 100) / 10,
        retakes: a.retakes,
        rotations: a.rotations,
      },
    };
  },

  cancel: () => set({ active: null }),

  reset: () => set({ state: null, isParticipant: false, active: null }),
}));
