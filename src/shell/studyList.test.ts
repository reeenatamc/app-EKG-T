import type { EcgAnalysis, EcgObservation } from '@/ecg/EcgAnalysisService';
import {
  artSeed,
  dayGroup,
  groupByDay,
  headlineObservation,
  matchesFilter,
} from '@/shell/studyList';

const NOW = new Date(2026, 11, 5, 15, 0);

function iso(daysAgo: number, hour = 10): string {
  return new Date(2026, 11, 5 - daysAgo, hour, 0).toISOString();
}

function observation(
  label: string,
  confidence: number,
  aboveThreshold: boolean | null,
): EcgObservation {
  return {
    id: label,
    label,
    leads: [],
    confidence,
    needsReview: true,
    aboveThreshold,
    category: 'ritmo',
  } as EcgObservation;
}

function analysis(
  observations: readonly EcgObservation[],
  status: EcgAnalysis['status'] = 'ready',
): EcgAnalysis {
  return {
    studyId: 's',
    status,
    signal: null,
    measurements: null,
    observations,
    failure: null,
    completedAt: null,
  };
}

describe('filtros del historial', () => {
  it('«Todos» deja pasar los fallidos', () => {
    expect(matchesFilter('failed', 'all')).toBe(true);
  });

  it('«Listos» solo los listos', () => {
    expect(matchesFilter('ready', 'ready')).toBe(true);
    expect(matchesFilter('analyzing', 'ready')).toBe(false);
    expect(matchesFilter('failed', 'ready')).toBe(false);
  });

  it('«En curso» lo que espera, se envia o se analiza', () => {
    expect(matchesFilter('waiting', 'inProgress')).toBe(true);
    expect(matchesFilter('sending', 'inProgress')).toBe(true);
    expect(matchesFilter('analyzing', 'inProgress')).toBe(true);
    expect(matchesFilter('ready', 'inProgress')).toBe(false);
    expect(matchesFilter('failed', 'inProgress')).toBe(false);
  });
});

describe('grupos por fecha', () => {
  it('hoy, esta semana y antes', () => {
    expect(dayGroup(iso(0, 0), NOW)).toBe('today');
    expect(dayGroup(iso(1, 23), NOW)).toBe('week');
    expect(dayGroup(iso(6), NOW)).toBe('week');
    expect(dayGroup(iso(7), NOW)).toBe('earlier');
  });

  it('agrupa en orden y el mas reciente primero, sin grupos vacios', () => {
    const items = [
      { id: 'a', metadata: { capturedAt: iso(3) } },
      { id: 'b', metadata: { capturedAt: iso(0, 9) } },
      { id: 'c', metadata: { capturedAt: iso(0, 11) } },
    ];
    const groups = groupByDay(items as never, NOW) as unknown as readonly {
      group: string;
      items: readonly { id: string }[];
    }[];
    expect(groups.map((g) => g.group)).toEqual(['today', 'week']);
    expect(groups[0]?.items.map((i) => i.id)).toEqual(['c', 'b']);
  });
});

describe('titular de un estudio listo', () => {
  it('sin analisis listo no hay titular', () => {
    expect(headlineObservation(undefined)).toBeNull();
    expect(headlineObservation(analysis([observation('AF', 0.9, true)], 'processing'))).toBeNull();
  });

  it('prefiere la que supera el umbral aunque puntue menos', () => {
    const top = headlineObservation(
      analysis([observation('SR', 0.95, false), observation('AF', 0.6, true)]),
    );
    expect(top?.label).toBe('AF');
  });

  it('entre iguales, la de mayor puntuacion', () => {
    const top = headlineObservation(
      analysis([observation('SR', 0.5, null), observation('AF', 0.7, null)]),
    );
    expect(top?.label).toBe('AF');
  });
});

describe('semilla de la imagen precargada', () => {
  it('es estable y positiva', () => {
    expect(artSeed('estudio-1')).toBe(artSeed('estudio-1'));
    expect(artSeed('')).toBeGreaterThan(0);
    expect(artSeed('estudio-1')).not.toBe(artSeed('estudio-2'));
  });
});
