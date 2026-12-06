import {
  beatsFor,
  gridPath,
  seededRandom,
  stripPath,
  variantForLabel,
  variantForSheet,
} from '@/ecg/artPath';

/** Coordenadas Y de los puntos de una ruta, en orden. */
function ys(d: string): number[] {
  return [...d.matchAll(/[MLQ]\s?(-?[\d.]+) (-?[\d.]+)/g)].map((m) => Number(m[2]));
}

/** Posiciones X de los picos del QRS (el punto mas alto de cada latido). */
function qrsPeaks(d: string, base: number, amp: number): number[] {
  return [...d.matchAll(/L(-?[\d.]+) (-?[\d.]+)/g)]
    .filter((m) => Math.abs(Number(m[2]) - (base - amp)) < 0.01)
    .map((m) => Number(m[1]));
}

describe('imagen precargada de electrocardiograma', () => {
  it('el generador con semilla es determinista', () => {
    const a = seededRandom(7);
    const b = seededRandom(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    expect(stripPath(0, 50, 300, 30, { variant: 'afib', beats: 5, seed: 3 })).toBe(
      stripPath(0, 50, 300, 30, { variant: 'afib', beats: 5, seed: 3 }),
    );
  });

  it('un ritmo normal tiene RR regulares y un QRS por latido', () => {
    const peaks = qrsPeaks(
      stripPath(0, 50, 400, 30, { variant: 'normal', beats: 4, seed: 1 }),
      50,
      30,
    );
    expect(peaks).toHaveLength(4);
    const rr = peaks.slice(1).map((x, i) => x - (peaks[i] ?? 0));
    expect(Math.max(...rr) - Math.min(...rr)).toBeLessThan(0.05);
  });

  it('la fibrilacion tiene RR irregulares', () => {
    const peaks = qrsPeaks(
      stripPath(0, 50, 400, 30, { variant: 'afib', beats: 5, seed: 5 }),
      50,
      30,
    );
    const rr = peaks.slice(1).map((x, i) => x - (peaks[i] ?? 0));
    expect(Math.max(...rr) - Math.min(...rr)).toBeGreaterThan(10);
  });

  it('la fibrilacion no dibuja onda P (no hay curvas antes del QRS)', () => {
    const normal = stripPath(0, 50, 300, 30, { variant: 'normal', beats: 3, seed: 1 });
    const afib = stripPath(0, 50, 300, 30, { variant: 'afib', beats: 3, seed: 1 });
    // Normal: una curva P y una curva T por latido. Fibrilacion: solo la T.
    expect(normal.match(/Q/g)).toHaveLength(6);
    expect(afib.match(/Q/g)).toHaveLength(3);
  });

  it('la onda T invertida baja por debajo de la linea de base', () => {
    const up = stripPath(0, 50, 100, 30, { variant: 'normal', beats: 1, seed: 1 });
    const down = stripPath(0, 50, 100, 30, { variant: 'invertedT', beats: 1, seed: 1 });
    // El punto de control de la T: 9 por encima de la base, o 9 por debajo.
    expect(ys(up)).toContain(41);
    expect(ys(down)).toContain(59);
  });

  it('el bloqueo de rama ensancha el QRS', () => {
    const narrow = stripPath(0, 50, 100, 30, { variant: 'normal', beats: 1, seed: 1 });
    const wide = stripPath(0, 50, 100, 30, { variant: 'wide', beats: 1, seed: 1 });
    expect(narrow).not.toBe(wide);
    expect(wide).toContain('L53.6 50');
    expect(narrow).toContain('L52 50');
  });

  it('la bradicardia pone menos latidos en el mismo ancho', () => {
    expect(beatsFor(320, 'brady')).toBeLessThan(beatsFor(320, 'normal'));
    expect(beatsFor(40, 'normal')).toBe(2);
  });

  it('la cuadricula traza una linea por paso en cada eje', () => {
    const d = gridPath(30, 12, 6);
    expect(d.match(/M[\d.]+ 0V/g)).toHaveLength(4);
    expect(d.match(/M0 [\d.]+H/g)).toHaveLength(1);
    expect(gridPath(30, 30, 0)).toBe('');
  });

  it('elige la morfologia por el diagnostico', () => {
    expect(variantForLabel('Fibrilación auricular')).toBe('afib');
    expect(variantForLabel('Bloqueo de rama derecha')).toBe('wide');
    expect(variantForLabel('Bradicardia sinusal')).toBe('brady');
    expect(variantForLabel('Alteración de onda T')).toBe('invertedT');
    expect(variantForLabel('Ritmo sinusal normal')).toBe('normal');
    expect(variantForLabel(null)).toBe('normal');
  });

  it('cada hoja tiene siempre la misma morfologia', () => {
    expect(variantForSheet(5)).toBe(variantForSheet(5));
    expect(new Set([1, 2, 3, 4, 5].map(variantForSheet)).size).toBe(5);
  });
});
