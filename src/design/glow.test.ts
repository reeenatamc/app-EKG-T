import { glowGeometry } from '@/design/glow';

describe('brillo del fondo', () => {
  it('queda centrado en horizontal y por encima del borde superior', () => {
    const light = glowGeometry(360, 'light');
    expect(light.cx).toBe(180);
    expect(light.cy * light.squash).toBeCloseTo(-50);
    const dark = glowGeometry(360, 'dark');
    expect(dark.cy * dark.squash).toBeCloseTo(-70);
  });

  it('en la maqueta de 360 puntos asoma 175 puntos en claro y 140 en oscuro', () => {
    // Semieje vertical ya apagado (75 %) menos lo que queda por encima del borde.
    const light = glowGeometry(360, 'light');
    const dark = glowGeometry(360, 'dark');
    expect(light.radius).toBeCloseTo(345);
    expect(light.rectHeight * light.squash).toBeCloseTo(175, 0);
    expect(dark.rectHeight * dark.squash).toBeCloseTo(140, 0);
  });

  it('crece con el ancho de la pantalla', () => {
    expect(glowGeometry(720, 'light').radius).toBeCloseTo(2 * glowGeometry(360, 'light').radius);
  });

  it('sin ancho no pinta nada', () => {
    expect(glowGeometry(0, 'dark').rectHeight).toBe(0);
  });
});
