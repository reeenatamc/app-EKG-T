import type { QueuedStudy, StudyStatus } from '@/capture/study';
import { latestLocalFor, sheetGroup, sheetStage } from '@/trial/sheetStage';
import type { TrialSheet } from '@/trial/trialApi';

function sheet(overrides: Partial<TrialSheet> = {}): TrialSheet {
  return {
    number: 3,
    studyId: null,
    status: 'pending',
    trustGiven: false,
    guessGiven: false,
    ...overrides,
  };
}

function local(status: StudyStatus, caseNumber = 3, id = 'l-1'): QueuedStudy {
  // Solo importan el estado y la hoja; el resto del estudio no se lee.
  return { id, status, metadata: { trial: { caseNumber } } } as unknown as QueuedStudy;
}

describe('etapa de una hoja de la prueba', () => {
  it('sin foto, esta pendiente y va a «Por fotografiar»', () => {
    expect(sheetStage(sheet(), undefined)).toBe('pending');
    expect(sheetGroup('pending')).toBe('shoot');
  });

  it('mientras la foto sigue en la cola local, se esta enviando', () => {
    expect(sheetStage(sheet(), local('uploading'))).toBe('sending');
    expect(sheetStage(sheet(), local('failed'))).toBe('sendFailed');
    expect(sheetGroup('sendFailed')).toBe('progress');
  });

  it('con la foto en el servidor y sin resultado, se analiza', () => {
    expect(sheetStage(sheet({ studyId: 'r', status: 'processing' }), local('uploaded'))).toBe(
      'analyzing',
    );
  });

  it('con resultado, primero pregunta y despues pide calificar', () => {
    const ready = sheet({ studyId: 'r', status: 'ready' });
    expect(sheetStage(ready, local('uploaded'))).toBe('guess');
    expect(sheetStage({ ...ready, guessGiven: true }, local('uploaded'))).toBe('rate');
    expect(sheetGroup('guess')).toBe('answer');
  });

  it('con resultado pero sin la foto en este telefono, hay que repetirla', () => {
    expect(sheetStage(sheet({ studyId: 'r', status: 'ready' }), undefined)).toBe('reshoot');
  });

  it('si el servidor no pudo leerla, hay que repetirla', () => {
    expect(sheetStage(sheet({ studyId: 'r', status: 'failed' }), local('uploaded'))).toBe('retake');
    expect(sheetGroup('retake')).toBe('shoot');
  });

  it('calificada, esta lista pase lo que pase con la cola', () => {
    expect(sheetStage(sheet({ trustGiven: true }), local('failed'))).toBe('done');
  });

  it('usa la captura mas reciente de esa hoja', () => {
    const studies = [
      local('failed', 3, 'vieja'),
      local('uploaded', 4, 'otra'),
      local('uploaded', 3, 'nueva'),
    ];
    expect(latestLocalFor(studies, 3)?.id).toBe('nueva');
    expect(latestLocalFor(studies, 9)).toBeUndefined();
  });
});
