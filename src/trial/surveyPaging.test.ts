import { answerFor, missingQuestions, surveyPages, withAnswer } from '@/trial/surveyPaging';

describe('cuestionario de una pregunta por pantalla', () => {
  it('pone las SUS, despues las de confianza y al final el comentario', () => {
    const pages = surveyPages(2, 1);
    expect(pages).toEqual([
      { kind: 'sus', index: 0, number: 1 },
      { kind: 'sus', index: 1, number: 2 },
      { kind: 'trust', index: 0, number: 3 },
      { kind: 'comment' },
    ]);
  });

  it('sin preguntas queda solo el comentario', () => {
    expect(surveyPages(0, 0)).toEqual([{ kind: 'comment' }]);
  });

  it('cada pagina lee y escribe en su propia lista, sin tocar la otra', () => {
    const sus = [null, null];
    const trust = [null];
    const [, second, third] = surveyPages(2, 1);
    if (second === undefined || third === undefined || third.kind === 'comment') throw new Error();
    expect(answerFor(second, withAnswer(sus, 1, 4), trust)).toBe(4);
    expect(withAnswer(trust, third.index, 2)).toEqual([2]);
    expect(sus).toEqual([null, null]);
  });

  it('numera lo que falta seguido entre las dos listas', () => {
    expect(missingQuestions([1, null, 3], [null, 5])).toEqual([2, 4]);
    expect(missingQuestions([1], [2])).toEqual([]);
  });
});
