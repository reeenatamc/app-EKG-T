import { loadToken, saveToken } from '@/auth/tokenStorage';
import { saveSession } from '@/auth/sessionStorage';
import type { Session } from '@/auth/AuthService';
import { httpRequest, NetworkUnreachableError } from '@/net/http';

/**
 * Modo prueba: lo que el participante hace ademas de la captura de siempre.
 *
 * El estudiante no diagnostica. Fotografia hojas numeradas, dice cuanto confia
 * en cada resultado y al final contesta el SUS y cuatro preguntas de confianza.
 * El acierto lo calcula el servidor contra el diagnostico real de cada hoja.
 */

export type TrialSheetStatus =
  'pending' | 'queued' | 'processing' | 'ready' | 'failed' | 'sin analizar';

export interface TrialSheet {
  readonly number: number;
  readonly studyId: string | null;
  readonly status: TrialSheetStatus;
  readonly trustGiven: boolean;
  /** Ya dijo que cree que es la hoja; se pregunta antes de mostrar el resultado. */
  readonly guessGiven?: boolean;
}

export type Guess = 'normal' | 'afib' | 'brady' | 'tachy' | 'block' | 'infarct' | 'unsure';

export const GUESS_OPTIONS: readonly { readonly value: Guess; readonly label: string }[] = [
  { value: 'normal', label: 'Ritmo normal' },
  { value: 'afib', label: 'Fibrilación auricular' },
  { value: 'brady', label: 'Ritmo lento (bradicardia)' },
  { value: 'tachy', label: 'Ritmo rápido (taquicardia)' },
  { value: 'block', label: 'Bloqueo de rama' },
  { value: 'infarct', label: 'Infarto' },
  { value: 'unsure', label: 'No sé' },
];

export interface TrialState {
  readonly campaign: { readonly code: string; readonly name: string };
  readonly participant: { readonly fullName: string; readonly setIndex: number };
  readonly sheets: readonly TrialSheet[];
  readonly completed: number;
  readonly total: number;
  readonly surveyDone: boolean;
  readonly susItems: readonly string[];
  readonly trustItems: readonly string[];
}

export type Experience = 'never' | 'few' | 'often';

export interface JoinInput {
  readonly code: string;
  readonly fullName: string;
  readonly email: string;
  readonly password: string;
  readonly program: string;
  readonly ecgExperience: Experience;
  readonly usedAiApps: boolean;
  readonly consent: boolean;
}

export type TrialFailure =
  | 'campaign-not-found'
  | 'credentials-mismatch'
  | 'payload-rejected'
  | 'not-participant'
  | 'network-unreachable'
  | 'unexpected';

export type TrialResult<T> = { ok: true; value: T } | { ok: false; reason: TrialFailure };

const KNOWN: readonly TrialFailure[] = [
  'campaign-not-found',
  'credentials-mismatch',
  'payload-rejected',
  'not-participant',
];

function isState(value: unknown): value is TrialState {
  const v = value as Partial<TrialState> | null;
  return (
    typeof v === 'object' && v !== null && Array.isArray(v.sheets) && typeof v.total === 'number'
  );
}

async function call(
  path: string,
  method: 'GET' | 'POST',
  json?: unknown,
  withToken = true,
): Promise<TrialResult<unknown>> {
  try {
    const token = withToken ? await loadToken() : null;
    const { status, body } = await httpRequest(path, { method, json, token });
    if (status >= 200 && status < 300) {
      return { ok: true, value: body };
    }
    const reason = (body as { reason?: unknown } | null)?.reason;
    const known = KNOWN.find((k) => k === reason);
    return { ok: false, reason: known ?? 'unexpected' };
  } catch (error) {
    // Degradacion, no fallo silencioso: el motivo vuelve a la pantalla, que lo
    // pinta con TRIAL_FAILURE_TEXT. Aqui solo queda rastro para depurar.
    console.warn('[trial] la peticion no llego al servidor', path, error);
    return {
      ok: false,
      reason: error instanceof NetworkUnreachableError ? 'network-unreachable' : 'unexpected',
    };
  }
}

/**
 * Crea la cuenta dentro de la campana y abre la sesion.
 *
 * No pasa por el codigo de verificacion por correo: la prueba se hace en un aula
 * con un facilitador, y el codigo de la campana es la puerta.
 */
export async function joinTrial(
  input: JoinInput,
): Promise<TrialResult<{ session: Session; trial: TrialState }>> {
  const result = await call('/trials/join/', 'POST', input, false);
  if (!result.ok) {
    return result;
  }
  const body = result.value as { token?: unknown; session?: Session; trial?: unknown };
  if (typeof body.token !== 'string' || !body.session || !isState(body.trial)) {
    return { ok: false, reason: 'unexpected' };
  }
  await saveToken(body.token);
  await saveSession(body.session);
  return { ok: true, value: { session: body.session, trial: body.trial } };
}

export async function fetchTrial(): Promise<TrialResult<TrialState>> {
  const result = await call('/trials/me/', 'GET');
  if (!result.ok) {
    return result;
  }
  return isState(result.value)
    ? { ok: true, value: result.value }
    : { ok: false, reason: 'unexpected' };
}

export async function sendTrust(
  remoteStudyId: string,
  trust: number,
  resultViewSeconds: number,
): Promise<TrialResult<TrialState>> {
  const result = await call(`/trials/captures/${remoteStudyId}/trust/`, 'POST', {
    trust,
    resultViewSeconds,
  });
  if (!result.ok) {
    return result;
  }
  return isState(result.value)
    ? { ok: true, value: result.value }
    : { ok: false, reason: 'unexpected' };
}

export async function sendGuess(
  remoteStudyId: string,
  guess: Guess,
): Promise<TrialResult<TrialState>> {
  const result = await call(`/trials/captures/${remoteStudyId}/guess/`, 'POST', { guess });
  if (!result.ok) {
    return result;
  }
  return isState(result.value)
    ? { ok: true, value: result.value }
    : { ok: false, reason: 'unexpected' };
}

export async function sendSurvey(
  sus: readonly number[],
  trust: readonly number[],
  comment: string,
): Promise<TrialResult<TrialState>> {
  const result = await call('/trials/survey/', 'POST', { sus, trust, comment });
  if (!result.ok) {
    return result;
  }
  return isState(result.value)
    ? { ok: true, value: result.value }
    : { ok: false, reason: 'unexpected' };
}

export const TRIAL_FAILURE_TEXT: Record<TrialFailure, string> = {
  'campaign-not-found': 'Ese código de prueba no existe. Revísalo con el facilitador.',
  'credentials-mismatch': 'Ese correo ya está registrado con otra contraseña.',
  'payload-rejected':
    'Revisa los datos: la contraseña debe tener al menos 8 caracteres y hay que aceptar participar.',
  'not-participant': 'Esta cuenta no está en ninguna prueba.',
  'network-unreachable':
    'No hay conexión con el servidor. Revisa el internet e inténtalo de nuevo.',
  unexpected: 'Algo no salió bien. Inténtalo de nuevo.',
};
