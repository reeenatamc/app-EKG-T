import type { MountId } from '@/camera/mounts';
import type { QualityIssue } from '@/camera/quality';
import type { UploadFailureReason } from '@/capture/study';

/**
 * Textos del modulo de fotografia.
 *
 * Viven fuera de los componentes por el mismo motivo que los de autenticacion:
 * la redaccion de un aviso se revisa distinto que la logica que lo dispara, y
 * cuando estan mezclados no se revisa ninguna de las dos.
 */

export const CAMERA_TEXT = {
  instruction: 'Encuadra el registro dentro del marco',
  aligned: 'Encuadre correcto',
  tiltLabel: 'Inclinación',
  tiltWarning: 'Mantén el teléfono paralelo al papel',
  /**
   * Postura que ha deducido el nivel.
   *
   * Se dice en pantalla porque el instrumento cambia de pregunta solo, y un
   * instrumento que cambia de criterio sin avisar se lee como averiado: quien
   * levanta el teléfono ve el punto saltar y no sabe si es él o es la aplicación.
   * Dos palabras lo explican.
   */
  tiltModeFlat: 'Papel en mesa',
  tiltModeUpright: 'Papel en vertical',
  dimWarning: 'Hay poca luz para fotografiar papel',
  fromGallery: 'Elegir de la galería',
  shutterLabel: 'Capturar',
  /**
   * Salida de la captura.
   *
   * La cámara se abre como modal a pantalla completa, que en iOS no se cierra
   * deslizando y no lleva cabecera del router: sin este control no hay ninguna
   * salida en pantalla, solo el botón físico de Android.
   */
  closeLabel: 'Cerrar la cámara',
  formatLabel: 'Formato de la hoja',
  formatHint: 'Toca para cambiar el formato',
  formatClose: 'Cerrar la lista de formatos',
  /**
   * Avisos de acción fallida, en una línea.
   *
   * Van en una línea y no en el bloque de título y acción que usa el resto de la
   * aplicación porque comparten sitio con los avisos en vivo, justo encima del
   * obturador: ahí el usuario está mirando el papel, no la pantalla, y un
   * párrafo no se lee.
   */
  shutterFailure: 'La foto no se llegó a tomar. Vuelve a pulsar',
  importFailure: 'No se pudo abrir esa imagen. Prueba con otra',
  /**
   * Invitación a girar el teléfono.
   *
   * Un registro estándar es apaisado y el sensor del teléfono también: de pie, la
   * hoja ocupa un tercio del alto de la foto; en horizontal, casi toda. Se dice
   * mientras el teléfono está de pie y el montaje es apaisado, y desaparece en
   * cuanto se gira.
   */
  sidewaysHint: 'Gira el teléfono en horizontal: sale más grande',
} as const;

export interface MountCopy {
  readonly label: string;
  /** Una linea que diga que es, para quien no reconozca el nombre. */
  readonly hint: string;
}

/**
 * Nombres de los montajes.
 *
 * Cada uno lleva una linea de apoyo porque quien captura no siempre es quien
 * imprimio: un estudiante en practicas reconoce la hoja antes que el nombre del
 * reparto, y elegir mal aqui estropea toda la digitalizacion.
 */
export const MOUNT_COPY: Record<MountId, MountCopy> = {
  'standard-3x4': {
    label: '3x4 estándar',
    hint: 'Doce derivaciones en cuatro columnas de 2,5 s',
  },
  'rhythm-3x4': {
    label: '3x4 + tiras de ritmo',
    hint: 'El reparto estándar con una tira continua al pie',
  },
  'right-3x3': {
    label: '3x3 derechas (V4R-V6R)',
    hint: 'Precordiales derechas, ante sospecha de infarto de ventrículo derecho',
  },
  'six-2': {
    label: '6x2',
    hint: 'Doce derivaciones en dos columnas de 5 s',
  },
  'twelve-1': {
    label: '12x1',
    hint: 'Las doce apiladas, diez segundos cada una',
  },
};

export interface QualityCopy {
  /** Que pasa. Describe la foto, nunca a quien la tomo. */
  readonly title: string;
  /** Por que importa, en una linea y en el idioma de quien captura. */
  readonly why: string;
  /** Que hacer para mejorarlo. */
  readonly action: string;
}

/**
 * Como se cuenta cada defecto.
 *
 * Tres reglas que se siguen en las cuatro entradas:
 *
 * Se describe la foto, no a la persona. "La foto salio movida", no "moviste la
 * camara". El aviso llega en un momento en que alguien esta trabajando deprisa
 * y hacerle sentir torpe no mejora la siguiente foto.
 *
 * Se explica la consecuencia, no la medida. "Resolucion insuficiente" es cierto
 * y no dice nada; que el trazo mide menos de un milimetro y que a esa escala se
 * pierde senal, si.
 *
 * Se dice que hacer. Un aviso sin salida es una queja.
 */
export const QUALITY_COPY: Record<QualityIssue, QualityCopy> = {
  'low-resolution': {
    title: 'La foto tiene poco detalle',
    why: 'El trazo mide menos de un milímetro de ancho. A esta resolución se pierde parte de la señal, y eso no se recupera después.',
    action: 'Acércate hasta que el papel llene el marco.',
  },
  blurry: {
    title: 'La foto salió movida',
    why: 'Los bordes del trazo están difusos, y el borde es justo lo que se mide para reconstruir la señal.',
    action: 'Apoya los codos y espera a que la cámara enfoque antes de disparar.',
  },
  glare: {
    title: 'Hay un reflejo sobre el papel',
    why: 'Debajo del brillo no queda retícula ni trazo que leer: esa parte del registro llega en blanco.',
    action: 'Cambia el ángulo o aparta la lámpara que se refleja.',
  },
  underexposed: {
    title: 'La foto salió oscura',
    why: 'Con poca luz el ruido del sensor tiene el mismo grosor que el trazo, y se confunden.',
    action: 'Busca más luz antes de repetirla.',
  },
};

/**
 * Nombre de cada esquina, en el orden del contrato de Quad.
 *
 * Sirven para que un lector de pantalla pueda decir cual es cual. El ajuste con
 * el dedo no es accesible de por si, pero tampoco es obligatorio: las esquinas
 * parten del marco ya encuadrado y el flujo se completa sin tocarlas.
 */
export const CORNER_LABELS = [
  'Esquina superior izquierda',
  'Esquina superior derecha',
  'Esquina inferior derecha',
  'Esquina inferior izquierda',
] as const;

export const REVIEW_TEXT = {
  title: 'Ajusta las esquinas',
  hint: 'Arrastra cada esquina hasta el borde del papel. La perspectiva se corrige sola.',
  /**
   * La misma pantalla, cuando la imagen viene de la galeria.
   *
   * NO ES UNA VARIANTE DE TONO: es que la instruccion de arriba solo vale para una
   * fotografia. Una foto es una hoja sobre una mesa y llevar las esquinas al borde
   * del papel quita el fondo, que es justo lo que hay que hacer. Una imagen de
   * galeria ya suele ser la hoja entera, y ahi esa misma instruccion recorta el
   * electrocardiograma.
   *
   * Medido sobre un registro de 1800x649: entero se lee como standard_3x4 con un
   * coste de 0.034, el mejor del corpus; ajustado a la rejilla pasa a
   * precordial_3x2, y basta quitarle la columna de texto de la derecha para que se
   * rompa. Las esquinas ya parten de los bordes, asi que lo correcto casi siempre
   * es no tocarlas -- y la pantalla pedia lo contrario.
   */
  gallery: {
    title: 'Comprueba las esquinas',
    hint: 'Si la imagen ya es solo el electrocardiograma, déjalas donde están. Muévelas solo si sobra mesa, dedos o fondo alrededor del papel.',
    reset: 'Usar la imagen entera',
  },
  crossedQuad: 'Las esquinas se han cruzado. Devuelve una a su sitio para seguir.',
  preview: 'Con la perspectiva corregida',
  previewHint: 'Así quedará el registro una vez enderezado.',
  reset: 'Volver al encuadre',
  /**
   * Girar la imagen un cuarto de vuelta.
   *
   * La cámara la endereza sola según cómo se sostenía el teléfono, pero con el
   * teléfono ya plano sobre la mesa desde el principio no hay de dónde saberlo,
   * y una imagen de galería puede venir de lado. Enviar un registro de lado o
   * boca abajo es enviar doce derivaciones mal leídas.
   */
  rotate: 'Girar la imagen',
  discard: 'Repetir la foto',
  continueAction: 'Continuar',
  continueSwipe: 'Desliza para continuar',
  discardShort: 'Repetir foto',
  resetShort: 'Usar entera',
  imageLabel: 'Fotografía del electrocardiograma con las esquinas ajustables',
  /**
   * El recorte no salió.
   *
   * Lo primero que se dice es que la foto sigue ahí. Quien acaba de fotografiar
   * un registro necesita saber eso antes que nada: el fallo cuesta un toque, no
   * el viaje hasta el paciente.
   */
  cropFailure: {
    title: 'No se pudo preparar el recorte',
    action: 'La foto y las esquinas siguen como estaban. Vuelve a darle a continuar.',
  },
} as const;

export const CONFIRM_TEXT = {
  title: 'Antes de enviar',
  qualitySection: 'Calidad de la imagen',
  qualityClean: 'La foto cumple lo que necesita la digitalización.',
  qualityWarningNote: 'Puedes enviarla igualmente. Esto es un aviso, no un bloqueo.',
  mountSection: 'Montaje',
  mountHint:
    'Es el dato que más condiciona la lectura: indica cómo están repartidas las derivaciones en la hoja.',
  calibrationSection: 'Calibración',
  calibrationHint:
    'Los valores estándar son 25 mm/s y 10 mm/mV. Cámbialos si la hoja dice otra cosa.',
  speedLabel: 'Velocidad del papel',
  gainLabel: 'Amplitud',
  identitySection: 'Identificación',
  identityLabel: 'Identificador del estudio',
  /**
   * La ayuda dice explicitamente que no se escriban nombres.
   *
   * No es una barrera tecnica —nadie puede impedir que alguien teclee un
   * apellido— sino la unica forma honesta de dejar claro que esta aplicacion no
   * quiere ese dato y no tiene donde guardarlo.
   */
  identityHint:
    'Se genera solo. Puedes sustituirlo por el código de tu propio registro. No escribas nombres de pacientes: esta aplicación no los pide ni los guarda.',
  submit: 'Enviar estudio',
  submitSwipe: 'Desliza para enviar',
  label: 'Revisión',
  back: 'Volver a las esquinas',
} as const;

export const QUEUE_TEXT = {
  title: 'Estudios en cola',
  empty: 'No hay estudios esperando.',
  pending: 'En espera',
  uploading: 'Enviando',
  failed: 'No se pudo enviar',
  uploaded: 'Enviado',
  retry: 'Reintentar',
  discard: 'Descartar',
  discardedNote: 'Descartar borra la foto del dispositivo.',
  /**
   * El vaciado manual de la cola ni siquiera arrancó.
   *
   * No es lo mismo que un envío fallido: eso lo cuenta cada estudio en su fila,
   * con su causa. Esto es que el intento se rompió antes de llegar a ninguna,
   * así que no hay ninguna fila donde contarlo.
   */
  drainFailure: {
    title: 'El envío no llegó a empezar',
    action: 'Comprueba la conexión y vuelve a deslizar hacia abajo.',
  },

  /**
   * Deslizar hacia abajo cuando ya no queda nada por enviar.
   *
   * Un gesto que no responde se lee como una aplicación rota, y este no tenía
   * forma de distinguirse de eso: la cola se recorría entera, no encontraba
   * nada y terminaba en silencio.
   */
  nothingToSend: {
    title: 'No queda nada por enviar',
    action: 'Todos los estudios están en el servidor.',
  },
} as const;

/**
 * Por que no salio un envio.
 *
 * Mismo criterio que en autenticacion: se dice que paso y que se puede hacer,
 * sin codigos de estado ni jerga de red.
 */
export const UPLOAD_FAILURE_COPY: Record<UploadFailureReason, string> = {
  'network-unreachable':
    'No hay conexión. El estudio se queda guardado y se enviará cuando vuelva.',
  unauthorized: 'La sesión caducó. Vuelve a entrar y el envío se reanuda.',
  'payload-rejected':
    'El servidor no aceptó la imagen. Revisa el montaje elegido y vuelve a intentarlo.',
  'server-error': 'El servidor no responde ahora mismo. El estudio sigue guardado aquí.',
  unexpected: 'Algo falló al enviar. El estudio no se ha perdido: sigue en la cola.',
};
