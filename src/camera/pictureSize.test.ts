import {
  MAX_CAPTURE_PIXELS,
  parsePictureSize,
  selectLargestPictureSize,
} from '@/camera/pictureSize';

describe('parsePictureSize', () => {
  it('interpreta el formato ancho x alto', () => {
    expect(parsePictureSize('4000x3000')).toEqual({ width: 4000, height: 3000 });
  });

  it('ignora los nombres de preajuste que publica iOS', () => {
    expect(parsePictureSize('photo')).toBeNull();
    expect(parsePictureSize('hd1920x1080')).toBeNull();
  });

  it('rechaza una dimension nula', () => {
    expect(parsePictureSize('0x3000')).toBeNull();
  });
});

describe('selectLargestPictureSize', () => {
  // El caso que motiva el modulo: sin elegir, la camara usa su tamano por
  // defecto, que aqui seria el de en medio y costaria mas de la mitad de los
  // pixeles por milimetro.
  it('elige la resolucion de mayor area', () => {
    const available = ['1280x720', '1920x1080', '4000x3000', '3264x2448'];

    expect(selectLargestPictureSize(available)).toBe('4000x3000');
  });

  it('prefiere el area sobre el ancho', () => {
    // 4:3 de 12 MP frente a 16:9 de 9 MP: el segundo es mas ancho pero recorta
    // arriba y abajo en vez de anadir detalle.
    expect(selectLargestPictureSize(['4032x2268', '4000x3000'])).toBe('4000x3000');
  });

  // EL FALLO QUE MOTIVA EL TOPE. Un sensor Quad-Bayer de 50 Mpx trabaja en 12
  // Mpx juntando los pixeles de cuatro en cuatro, y publica ademas su modo de
  // resolucion completa. Pedir ese modo a la vez que la vista previa cerraba la
  // aplicacion al abrir la camara en un Redmi Note 12 Pro y en un Galaxy S23,
  // mientras el telefono de referencia del proyecto, de 12 Mpx, no podia
  // reproducirlo porque su lista no llega tan arriba.
  it('descarta el modo de resolucion completa de un sensor de 50 Mpx', () => {
    const galaxyS23 = ['1920x1080', '3264x2448', '4080x3060', '8160x6120'];

    expect(selectLargestPictureSize(galaxyS23)).toBe('4080x3060');
  });

  it('descarta tambien el del Redmi Note 12 Pro', () => {
    expect(selectLargestPictureSize(['4096x3072', '8192x6144'])).toBe('4096x3072');
  });

  // El tope no es una rebaja general: deja pasar los modos agrupados de los
  // sensores grandes, que son los que de verdad anaden pixeles por milimetro.
  it('admite un modo agrupado de 16 Mpx', () => {
    const available = ['4000x3000', '4624x3472', '9248x6936'];

    expect(selectLargestPictureSize(available)).toBe('4624x3472');
  });

  it('acepta una resolucion que cae justo en el tope', () => {
    const atBudget = `${MAX_CAPTURE_PIXELS / 1000}x1000`;

    expect(selectLargestPictureSize(['1920x1080', atBudget])).toBe(atBudget);
  });

  // Ninguna camara conocida publica solo modos enormes, pero si ocurriera, la
  // menor de las grandes es mejor que rendirse: devolver null deja a la camara
  // en su tamano por defecto, que es justo la perdida de resolucion que este
  // modulo existe para evitar.
  it('se queda con la menor cuando todas pasan del tope', () => {
    expect(selectLargestPictureSize(['12000x9000', '8160x6120'])).toBe('8160x6120');
  });

  it('devuelve null cuando ninguna resolucion es interpretable', () => {
    expect(selectLargestPictureSize(['photo', 'high'])).toBeNull();
  });

  it('devuelve null con la lista vacia', () => {
    expect(selectLargestPictureSize([])).toBeNull();
  });
});
