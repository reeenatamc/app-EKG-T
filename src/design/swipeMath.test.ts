import {
  clampDrag,
  isConfirmed,
  labelOpacity,
  swipeProgress,
  swipeTravel,
} from '@/design/swipeMath';
import { control, swipe } from '@/design/tokens';

describe('deslizar para confirmar', () => {
  const travel = swipeTravel(320, control.knob, control.knobInset);

  it('el recorrido descuenta el pomo y sus margenes', () => {
    expect(travel).toBe(320 - 48 - 10);
    expect(swipeTravel(20, 48, 5)).toBe(0);
  });

  it('el pomo no va hacia atras ni pasa del final', () => {
    expect(clampDrag(-30, travel)).toBe(0);
    expect(clampDrag(travel + 40, travel)).toBe(travel);
  });

  it('confirma a partir del 86 % del recorrido y no antes', () => {
    expect(swipe.threshold).toBe(0.86);
    expect(isConfirmed(travel * 0.85, travel, swipe.threshold)).toBe(false);
    expect(isConfirmed(travel * 0.86, travel, swipe.threshold)).toBe(true);
    expect(isConfirmed(travel, travel, swipe.threshold)).toBe(true);
  });

  it('sin pista medida no confirma nunca', () => {
    expect(isConfirmed(100, 0, swipe.threshold)).toBe(false);
    expect(swipeProgress(100, 0)).toBe(0);
  });

  it('la etiqueta se apaga antes de llegar al umbral', () => {
    expect(labelOpacity(0, swipe.labelFade)).toBe(1);
    expect(labelOpacity(swipe.labelFade, swipe.labelFade)).toBe(0);
    expect(labelOpacity(1, swipe.labelFade)).toBe(0);
    expect(labelOpacity(swipe.labelFade / 2, swipe.labelFade)).toBeCloseTo(0.5);
  });
});
