/**
 * Textos del modo prueba (piloto con estudiantes).
 *
 * Todo el texto de las pantallas de `src/trial` sale de aqui. Los textos del
 * cuestionario (SUS y confianza) NO: los manda el servidor, para que la app y el
 * analisis usen exactamente las mismas frases.
 */

export const TRIAL_JOIN_TEXT = {
  label: 'Modo prueba',
  title: 'Participar en la prueba',
  code: 'Código de la prueba',
  codeHint: 'Te lo da el facilitador, por ejemplo PRUEBA-UTPL',
  fullName: 'Nombre y apellido',
  email: 'Correo',
  password: 'Contraseña',
  passwordHint: 'Ocho caracteres o más',
  program: 'Carrera y semestre',
  programPlaceholder: 'Por ejemplo: Medicina, 8.º ciclo',
  experience: '¿Cuántas veces has leído un electrocardiograma?',
  experienceOptions: { never: 'Nunca', few: 'Pocas veces', often: 'Seguido' },
  usedAi: '¿Has usado apps con inteligencia artificial?',
  yes: 'Sí',
  no: 'No',
  consentLead: 'Acepto participar.',
  consent:
    'Participas de forma voluntaria en la evaluación de EKG Reader, un prototipo de tesis de la UTPL. Vas a fotografiar electrocardiogramas impresos de una base pública y anónima; no se usan datos de pacientes ni tuyos más allá de tu nombre y tus respuestas, que se guardan solo para la investigación. Puedes dejar la prueba cuando quieras.',
  submit: 'Desliza para entrar',
  missing: 'Completa todos los campos. La contraseña debe tener al menos 8 caracteres.',
  noConsent: 'Para participar tienes que aceptar el consentimiento.',
} as const;

export const TRIAL_HUB_TEXT = {
  loading: 'Cargando tus hojas…',
  goHome: 'Ir al inicio',
  progress: 'Tu avance',
  progressValue: (done: number, total: number) => `${done} de ${total} hojas`,
  toShoot: 'Por fotografiar',
  toAnswer: 'Por responder',
  inProgress: 'En curso',
  done: 'Listas',
  beforeEach: 'Antes de cada foto',
  tips: [
    'Hoja plana, con buena luz y sin sombras.',
    'Celular en horizontal, paralelo al papel.',
    'Toda la hoja dentro del marco y las 4 esquinas marcadas.',
    'En formato elige «3×4 con tira de ritmo»: todas las hojas de la prueba lo son.',
  ],
  sheet: (n: number) => `Hoja ${n}`,
  shoot: (n: number) => `Fotografiar hoja ${n}`,
  surveyTitle: 'Terminaste las hojas',
  surveyBody: 'Último paso: unas preguntas cortas, unos 3 minutos.',
  surveyAction: 'Responder el cuestionario',
} as const;

/** Lo que dice cada hoja segun en que punto esta. */
export const TRIAL_STAGE_TEXT = {
  pending: 'Pendiente',
  retake: 'No se pudo leer. Tómala de nuevo, más recta.',
  reshoot: 'Tómala de nuevo desde este teléfono',
  sending: 'Enviando la foto…',
  sendFailed: 'No se pudo enviar. Revisa el internet.',
  analyzing: 'Analizando… de 20 a 40 segundos',
  guess: '¿Qué crees que es? Responde y mira el resultado',
  rate: 'Resultado listo. Califícalo',
  done: 'Lista',
} as const;

export const TRIAL_THANKS_TEXT = {
  lead: 'Gracias,',
  body: 'Terminaste la prueba. Tus respuestas ayudan a mejorar EKG Reader.',
  sheets: 'Hojas',
  questions: 'Preguntas',
  of: (done: number, total: number) => `${done} de ${total}`,
  sent: 'Enviado',
  survey: 'Cuestionario',
  signOut: 'Cerrar sesión',
} as const;

export const TRIAL_GUESS_TEXT = {
  title: '¿Qué crees que es?',
  subtitle: 'Mira la hoja impresa y elige. Después verás lo que dijo la app.',
  options: 'Diagnóstico que crees',
  unsure: 'No sé',
  submit: 'Desliza para responder',
  missing: 'Elige una opción. Si no estás seguro, toca «No sé».',
} as const;

export const TRIAL_RESULT_TEXT = {
  title: 'Resultado',
  findings: 'Otros hallazgos',
  trust: '¿Cuánto confías en el resultado?',
  trustLow: 'Nada',
  trustHigh: 'Totalmente',
  failedTitle: (n: number) => `Hoja ${n}: no se pudo leer`,
  failedBody:
    'Vuelve a «Mis hojas» y tómala de nuevo: hoja entera, más recta, con buena luz y las 4 esquinas en el papel.',
  back: 'Volver a mis hojas',
  note: 'El resultado es orientativo. Todo hallazgo requiere confirmación clínica.',
} as const;

export const TRIAL_SURVEY_TEXT = {
  counter: (n: number, total: number) => `${n} / ${total}`,
  low: 'Nada de acuerdo',
  high: 'Muy de acuerdo',
  scale: 'De 1, nada de acuerdo, a 5, muy de acuerdo',
  next: 'Siguiente',
  back: 'Anterior',
  commentTitle: '¿Qué te costó más?',
  commentHint: 'Opcional. Puedes dejarlo en blanco.',
  commentPlaceholder: 'Escribe aquí',
  commentLabel: 'Comentario',
  send: 'Enviar respuestas',
  missing: (numbers: readonly number[]) =>
    numbers.length === 1
      ? `Falta responder la pregunta ${numbers[0]}.`
      : `Faltan las preguntas ${numbers.slice(0, -1).join(', ')} y ${numbers[numbers.length - 1]}.`,
} as const;

export const TRIAL_BANNER_TEXT = {
  title: 'Modo prueba',
  progress: (done: number, total: number) => `Llevas ${done} de ${total} hojas.`,
  finished: 'Ya completaste la prueba. Gracias.',
  action: 'Ir a mis hojas',
} as const;
