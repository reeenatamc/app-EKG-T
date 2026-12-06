/**
 * Fuente unica de tokens de diseno. Implementa SKILL.md §2.
 *
 * Un literal de color, tamano, radio o duracion fuera de este archivo es un
 * bug. Si falta un valor, se anade aqui; no se escribe suelto en un estilo.
 *
 * La identidad de la aplicacion es **carmin, hueso y ciruela**. El sujeto es
 * una hoja de electrocardiograma: papel hueso, retícula carmin, tinta ciruela
 * casi negra. Todo lo demas se deriva de esos tres valores.
 */

/**
 * Los tres colores de la identidad. Ninguna otra familia los redefine.
 *
 * - **carmin** es la marca. Es rojo porque el corazon es rojo y porque el papel
 *   de electrocardiograma se imprime en rojo; fingir otra cosa seria elegir un
 *   color de rueda cromatica en vez del color del instrumento. Se derivo del
 *   rojo de retícula del papel llevado a densidad de tinta. Ver la desviacion
 *   D-18: la medicion sobre fotos digitalizadas propias esta **pendiente**,
 *   porque el dispositivo no tiene ningun estudio todavia.
 * - **hueso** es blanco calido. Queda como color de identidad; las pantallas de
 *   producto del tema claro pasaron a blanco neutro por decision de la autora
 *   (ver `paperLight.canvasFlat`).
 * - **ciruela** es el #171019 del tema oscuro, ahora estructural: es la tinta
 *   del tema claro, el lienzo del oscuro y la sombra de los dos.
 */
export const identity = {
  carmine: '#9E1B32',
  bone: '#FCF8F4',
  plum: '#171019',
} as const;

/**
 * Marca. **Relleno grande, nunca estado.**
 *
 * REGLA DE TAMANO (§12.9). El carmin profundo solo rellena superficies grandes:
 * el boton de accion principal a ancho completo, el modulo hero del inicio y la
 * identidad. Nunca rellena un elemento pequeno que se lea como estado —punto
 * activo, opcion elegida, pulgar de interruptor, borde de seleccion—, porque a
 * ese tamano un rojo saturado es indistinguible de una alarma. El estado lo
 * lleva la tinta.
 *
 * La prohibicion simetrica vive en `semantic`: alarma solo en superficie
 * pequena, nunca como fondo grande. Las dos se comprueban en `palette.test.ts`.
 *
 * `edge` existe solo como **borde** del relleno de marca: da al boton primario
 * un limite de 3:1 contra el lienzo en los dos temas, que es lo que pide la
 * WCAG 1.4.11 para el contorno de un control. No rellena nada.
 */
export const brand = {
  carmine: identity.carmine,
  edge: '#C8455E',
  /** Tinta sobre carmin. Medida: 7.47:1 contra el relleno, en los dos temas. */
  onCarmine: identity.bone,
} as const;

/**
 * Tarjeta principal del inicio: volumen de carmin con la luz arriba a la izquierda.
 *
 * `focus` es donde da la luz y `edge` la esquina contraria, en un degradado radial;
 * `sheen` es el brillo superior, la superficie del tema con alfa. `rim` y `shade`
 * son el bisel, iluminado arriba y a la izquierda y en sombra abajo y a la derecha,
 * como las tarjetas escarchadas.
 *
 * EN OSCURO NO ES CARMIN SATURADO. Sobre ciruela profunda un bloque de #9E1B32 chocaba
 * con el tema; ahi el volumen va en vino hacia la ciruela y el carmin queda en el
 * boton. Contraste del texto medido en `contrast.test.ts` sobre los extremos, con el
 * brillo encima (D-28).
 */
export const hero = {
  light: {
    focus: '#B32340',
    edge: '#7A1226',
    rim: 'rgba(254, 254, 253, 0.34)',
    shade: 'rgba(23, 16, 25, 0.28)',
  },
  dark: {
    focus: '#5E1A2C',
    edge: '#241220',
    rim: 'rgba(245, 235, 241, 0.22)',
    shade: 'rgba(23, 16, 25, 0.5)',
  },
  sheen: 'rgba(254, 254, 253, 0.1)',
} as const;

/**
 * Tema claro. Es la identidad por defecto de la aplicacion.
 *
 * El lienzo es MAS OSCURO que la superficie, al contrario que antes. Es la
 * relacion fisica correcta —la hoja se apoya sobre algo, y ese algo esta en
 * sombra— y es lo unico que le da a una tarjeta un borde propio: medido, el
 * par anterior (#FDF6F3 contra #FFFBF9) estaba en 1.04:1, o sea invisible.
 */
export const paperLight = {
  canvas: '#EADFD9',
  /** Fondo gris ciruela suave que separa las tarjetas blancas del lienzo. */
  canvasFlat: '#F3F1F5',
  surface: '#FEFEFD',
  /** Color del trazado digitalizado: la tinta con que se imprimio en papel. */
  ink: '#150F1A',
  /** Filo de toda superficie opaca. Sin el, la forma la dibuja el fondo. */
  edge: '#CDB6B2',
  gridFine: '#E3CBCE',
  gridBold: '#D0A4AB',
  textHigh: '#1F1622',
  textLow: '#6B5560',
  /** Latido difuso de la capa 2. Mas oscuro que su fondo: es una sombra. */
  bloom: '#8C2F4A',
} as const;

/**
 * Tema oscuro. Es la hoja vista en ciruela, no un monitor.
 *
 * Misma familia cromatica —ciruela y carmin apagado— con tinta clara sobre
 * fondo ciruela profundo. Nunca verde de fosforo: ese color pertenece al mundo
 * de la telemetria y usarlo aqui fingiria que la senal viene de un monitor
 * cuando en realidad se digitalizo de papel.
 */
export const paperDark = {
  canvas: identity.plum,
  /** En oscuro el extremo ya era el lienzo, asi que plano y con atmosfera coinciden. */
  canvasFlat: identity.plum,
  surface: '#31233A',
  /** El trazado se invierte con el tema: tinta clara sobre fondo oscuro. */
  ink: '#F5EBF1',
  /** 1.84:1 contra la superficie, igualado al 1.82:1 del tema claro. */
  edge: '#61476E',
  gridFine: '#4A3348',
  gridBold: '#67465C',
  textHigh: '#F5EBF1',
  textLow: '#B9A4BC',
  /** Aqui el latido es mas claro que su fondo: es un resplandor. */
  bloom: '#E0728C',
} as const;

/**
 * RESERVADO. Paleta de monitor de constantes vitales.
 *
 * Esta bien definida y sigue la convencion de los monitores multiparametro,
 * pero NO se usa en la interfaz: esta aplicacion captura, digitaliza y revisa;
 * no hace telemetria. Despierta el dia que exista senal en vivo, por ejemplo un
 * dispositivo vestible o una captura en tiempo real. Ese dia el verde de
 * fosforo sera correcto, porque la senal vendra de verdad de un sensor.
 */
export const monitor = {
  canvas: '#07090C',
  surface: '#11151B',
  textHigh: '#E8EEF2',
  textLow: '#7C8A96',
} as const;

/**
 * RESERVADO, junto con monitor. Color por parametro de senal en vivo.
 *
 * Convencion de monitores, no decoracion. No aparece sobre senal digitalizada
 * desde papel: para eso estan paperLight.ink y paperDark.ink.
 */
export const trace = {
  ecg: '#3DF57E',
  spo2: '#34D5F5',
  resp: '#F5D93D',
  abp: '#FF5C7A',
} as const;

/**
 * Atmosfera de la capa 1. **Solo fondo.**
 *
 * Tres blobs, no cuatro, y ninguno vale como acento de interfaz: el error de la
 * paleta anterior fue que `aurora.rose` era a la vez la niebla del fondo y el
 * color de todos los controles, asi que la aplicacion entera hablaba con la voz
 * de un blob decorativo. Ahora la marca es `brand.carmine` y esta familia no
 * sale nunca del lienzo. Lo comprueba `palette.test.ts`.
 */
/**
 * Opacidad de la malla por tema. BAJADAS DE 0.5 Y 0.42.
 *
 * A los valores anteriores el aurora seguia siendo lo primero que se veia al
 * abrir la aplicacion: sobre el hueso, el lobulo ciruela caia justo detras del
 * titular de las pantallas de acceso y lo dejaba lavado, con las esquinas de la
 * pantalla en dos tonos distintos. La pantalla se leia sucia, no atmosferica.
 *
 * Es la misma conclusion de D.1 —«el aurora era el elemento mas fuerte de las
 * doce pantallas»— llevada hasta el final. Alli se resolvio quitando el aurora
 * de las pantallas de producto y bajandolo a 0.42 en las de entrada; esto
 * segundo se anoto entonces como que «ayudo sin arreglarlo». Esto lo arregla.
 * D-25 lo devuelve a las pestanas en modo suave, con estos mismos valores.
 *
 * El oscuro baja menos: sobre ciruela profundo el mismo valor se ve la mitad, y
 * ahi el aurora es lo unico que separa el fondo de un negro plano.
 */
export const auroraOpacity = { light: 0.2, dark: 0.38 } as const;

export const aurora = {
  carmine: '#BE4A5E',
  plum: '#6E3A63',
  haze: '#E8C9C6',
} as const;

/**
 * Tono de cada estado de un estudio en el historial y el inicio.
 *
 * FUERA DE `semantic` A PROPOSITO. Lo natural seria verde para listo, ambar para
 * en curso y rojo para fallido, y son exactamente los colores de la jerarquia de
 * alarma de la IEC 60601-1-8. Ensenar aqui que verde es "bien" es un aprendizaje
 * que el usuario se lleva a la pantalla donde verde significa "paciente estable".
 * Estos tonos salen de la propia paleta: tinta, ciruela, carmin y gris.
 *
 * NUNCA VAN SOLOS (§12.3). Analizando y fallido tienen casi la misma luminosidad
 * —1,09:1 entre ellos en los dos temas— y solo los separa el tono, que alguien
 * con daltonismo no distingue. Por eso cada estado lleva siempre su texto, y los
 * fallidos ademas su causa.
 *
 * El carmin de `failed` es TINTE de un punto y una etiqueta, no relleno: la misma
 * excepcion que usa la pestana activa (§12.9). Contraste medido contra `surface`
 * de cada tema, todos por encima de 6:1; lo fija `studyTone.test.ts`.
 */
export const studyTone = {
  light: {
    waiting: '#6B5560',
    sending: '#6B5560',
    analyzing: '#6E3A63',
    ready: '#1F1622',
    failed: '#9E1B32',
  },
  dark: {
    waiting: '#B9A4BC',
    sending: '#B9A4BC',
    analyzing: '#D9B3D6',
    ready: '#F5EBF1',
    failed: '#F4A0AE',
  },
} as const;

/**
 * RESERVADO. Jerarquia de prioridad de alarma de la IEC 60601-1-8.
 *
 * Nunca como decoracion, acento de marca, estado pulsado, borde o relleno
 * ilustrativo. Un boton "Guardar" rojo es una alarma inventada. El texto sobre
 * estos colores va en tinta oscura, no en blanco: ver la enmienda D-3.
 *
 * REGLA DE TAMANO (§12.9), mitad simetrica de la de `brand`: la alarma solo
 * ocupa superficies pequenas, siempre con icono y texto al lado, y **nunca es
 * un fondo grande**. Un rojo de alarma a ancho de pantalla convierte la
 * pantalla entera en la alarma.
 */
export const semantic = {
  alarmHigh: '#FF2D3E',
  alarmMedium: '#FFC53D',
  alarmLow: '#4CC9F0',
  ok: '#3DF57E',
} as const;

/**
 * Radios compartidos.
 *
 * `pill` queda solo para lo que de verdad es redondo —el pulgar de un
 * interruptor, un avatar, el disparador—. Botones, campos y opciones son
 * rectangulos redondeados (ver `shape`), nunca pastillas.
 */
export const radius = { pill: 999, card: 22, tile: 18, chip: 12 } as const;

export const gap = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;

// ---------------------------------------------------------------------------
// Rediseno «vidrio v6»: fondo con un brillo carmin arriba y vidrio blanco.
// ---------------------------------------------------------------------------

/**
 * Paleta de interfaz del rediseno, por tema.
 *
 * Sale de la maqueta aprobada (fondo «brillo arriba»): un gris casi blanco con
 * un unico resplandor carmin arriba al centro, y encima vidrio mas blanco que
 * el de la version con manchas. En oscuro, ciruela casi negra con el mismo
 * resplandor algo mas fuerte y vidrio apenas insinuado.
 *
 * - `ground*` y `glow*` solo los consume el fondo.
 * - `glass` es la tarjeta y `glassStrong` lo que se toca (campos, opciones, la
 *   barra de pestanas). `solid*` son sus caidas opacas cuando la transparencia
 *   esta reducida (§12.6).
 * - `primary` es el relleno de la accion principal: casi negro en claro y casi
 *   blanco en oscuro, con `onPrimary` invertido encima.
 * - `accent` es el carmin de los DETALLES: barras de progreso y de resultado,
 *   estrellas, radio elegido, interruptores, esquinas. Nunca rellena un boton.
 *
 * `textLow` en claro mide 3.57:1 sobre el fondo, por debajo del 4.5:1 de §7. Es
 * el gris que pidio la autora para el texto secundario; el texto que hay que
 * leer para decidir algo va siempre en `textHigh`.
 */
export const ui = {
  light: {
    groundTop: '#FBFAFA',
    groundBottom: '#F2EFF0',
    glow: 'rgba(201, 86, 107, 0.2)',
    glowClear: 'rgba(201, 86, 107, 0)',
    textHigh: '#141214',
    textLow: '#857B80',
    mute: '#BDB3B8',
    line: 'rgba(20, 18, 20, 0.08)',
    hairline: 'rgba(20, 18, 20, 0.06)',
    glass: 'rgba(255, 255, 255, 0.72)',
    glassStrong: 'rgba(255, 255, 255, 0.9)',
    solid: '#FFFFFF',
    solidStrong: '#FFFFFF',
    primary: '#141214',
    onPrimary: '#FFFFFF',
    accent: '#9E1B32',
    accentSoft: '#C9566B',
    ok: '#2F8A5B',
    knob: '#FFFFFF',
    shadow: '#28141E',
  },
  dark: {
    groundTop: '#17121A',
    groundBottom: '#0F0C11',
    glow: 'rgba(208, 74, 98, 0.28)',
    glowClear: 'rgba(208, 74, 98, 0)',
    textHigh: '#F4EEF1',
    textLow: '#9C8F97',
    mute: '#5A4F57',
    line: 'rgba(255, 255, 255, 0.08)',
    hairline: 'rgba(255, 255, 255, 0.08)',
    glass: 'rgba(255, 255, 255, 0.05)',
    glassStrong: 'rgba(255, 255, 255, 0.08)',
    solid: '#1D1720',
    solidStrong: '#251E29',
    primary: '#F4EEF1',
    onPrimary: '#141214',
    accent: '#D9506A',
    accentSoft: '#EE8FA1',
    ok: '#7FD3A3',
    knob: '#FFFFFF',
    shadow: '#000000',
  },
} as const;

/**
 * Hoja de electrocardiograma de las imagenes precargadas (`EcgArt`).
 *
 * NO ES LA RETICULA DE MEDICION. Es ilustracion: miniaturas de hojas y
 * estudios que antes ensenaban la foto del usuario. La retícula calibrada del
 * visor real sigue en `gridFine`/`gridBold` de `paperLight`/`paperDark`.
 */
export const ecgArt = {
  light: {
    paper: '#FBF6F6',
    gridFine: '#F0D9DC',
    gridBold: '#E3B7BE',
    ink: '#1F1622',
    label: '#857B80',
  },
  dark: {
    paper: '#1C1520',
    gridFine: '#2C2030',
    gridBold: '#46304A',
    ink: '#F5EBF1',
    label: '#9C8F97',
  },
  /** Paso de la cuadricula fina; la gruesa cada `boldEvery` cuadros. */
  cell: 6,
  cellLarge: 8,
  boldEvery: 5,
  fineStroke: 0.6,
  boldStroke: 0.9,
  ink: 1.6,
  inkThin: 1.1,
  inkBold: 2.2,
} as const;

/**
 * Controles sobre el video de la camara, que siempre es oscuro.
 *
 * Vidrio blanco muy tenue y marcas finas blancas: la camara no cambia con el
 * tema, porque lo que hay debajo es la escena y no el lienzo.
 */
export const cameraChrome = {
  glass: 'rgba(255, 255, 255, 0.16)',
  border: 'rgba(255, 255, 255, 0.22)',
  bar: 'rgba(20, 20, 20, 0.35)',
  barBorder: 'rgba(255, 255, 255, 0.14)',
  message: 'rgba(0, 0, 0, 0.3)',
  ink: '#FFFFFF',
} as const;

/**
 * Radios del rediseno. Sin pastillas: todo es rectangulo redondeado.
 *
 * Tarjetas ~22, botones y opciones 14-16, controles pequenos 10-14.
 */
export const shape = {
  hero: 24,
  card: 22,
  tabBar: 22,
  tile: 18,
  art: 18,
  swipe: 18,
  control: 16,
  field: 14,
  option: 14,
  iconButton: 14,
  knob: 14,
  segment: 14,
  segmentTile: 10,
  thumb: 10,
  tag: 8,
  check: 7,
  bar: 4,
} as const;

/** Alturas y lados de los controles del rediseno, en puntos. */
export const control = {
  button: 56,
  swipe: 58,
  knob: 48,
  knobInset: 5,
  field: 54,
  option: 50,
  iconButton: 44,
  segment: 38,
  segmentPad: 4,
  codeCell: 58,
  scaleCell: 58,
  toggleWidth: 46,
  toggleHeight: 28,
  toggleThumb: 22,
  toggleInset: 3,
  radio: 22,
  radioRing: 1.5,
  radioFill: 7,
  checkbox: 22,
  progress: 4,
  tabBar: 66,
  tabCapture: 52,
  avatar: 44,
  avatarLarge: 56,
  star: 32,
  thumbWidth: 64,
  thumbHeight: 46,
  sheetGo: 40,
  icon: 20,
  iconSmall: 16,
  focusRing: 1.5,
} as const;

/** Margenes de composicion del rediseno. */
export const layout = {
  /** Margen lateral de toda pantalla. */
  screen: 20,
  /** La barra de pestanas flota a esta distancia de los lados. */
  tabInset: 16,
  /** El pie de accion flota a esta distancia de los lados. */
  footInset: 12,
  sectionTop: 26,
  sectionBottom: 12,
  labelTop: 24,
  heroArt: 110,
  sheetCard: 232,
  sheetArt: 150,
  guessArt: 150,
  resultArt: 130,
  onboardingArt: 300,
  analyzingArt: 170,
  twelveLead: 250,
} as const;

/**
 * Deslizar para confirmar.
 *
 * `threshold` es la fraccion del recorrido que confirma; antes de eso, soltar
 * devuelve el pomo a su sitio. `labelFade` es la fraccion a la que la etiqueta
 * ya se ha desvanecido del todo.
 */
export const swipe = { threshold: 0.86, labelFade: 0.55, doneHoldMs: 450 } as const;

export const motion = { micro: 200, card: 350, screen: 500 } as const;

// ---------------------------------------------------------------------------
// Extensiones a §2. Ver el registro de desviaciones en src/design/README.md.
// ---------------------------------------------------------------------------

/**
 * Velos oscuros sobre contenido en vivo.
 *
 * Derivados de la ciruela de la identidad en lugar de un negro arbitrario, para
 * que el oscurecimiento comparta tinte con la paleta y no introduzca un gris
 * ajeno.
 */
export const scrim = {
  soft: 'rgba(23, 16, 25, 0.35)',
  strong: 'rgba(23, 16, 25, 0.62)',
} as const;

/** Opacidades reutilizadas. Evita decimales sueltos por los estilos. */
export const opacity = {
  ambientGrid: 0.06,
  /**
   * Latido difuso del fondo. Un solo valor para los dos temas: la separacion
   * por tema se probo y se retiro por falta de evidencia (D-10). Lo que cambia
   * con el tema es el **color**, no la opacidad.
   */
  bloom: 0.3,
  disabled: 0.35,
  /**
   * Derivación fuera de foco en el visor.
   *
   * NO ES `disabled`. Una derivación atenuada no está desactivada ni fuera de
   * juego: sigue siendo señal registrada del mismo paciente, y hay que poder
   * leerla para saber que el trazado está completo. Lo único que dice este
   * valor es «la observación que estás mirando no se apoya en esta».
   *
   * Por eso queda por encima de la retícula ambiente y por debajo de lo
   * desactivado: bastante contraste para seguir el trazo, bastante diferencia
   * para que el ojo vaya solo a las que importan.
   */
  leadUnfocused: 0.25,
  pressed: 0.7,
  /**
   * Guia de encuadre mientras se busca el encuadre.
   *
   * Al alinearse sube a 1. Ese cambio de luminancia, junto con el de grosor de
   * size.frameBorderAligned, ES el momento firma: la guia no cambia de tono.
   * Ver la nota de size.frameBorderAligned.
   */
  guideIdle: 0.5,
} as const;

/**
 * Tamanos en puntos.
 *
 * touchTarget es el minimo de §7 y no se baja por motivos esteticos: la app se
 * usa con guantes y con prisa.
 */
export const size = {
  noticeIcon: 20,
  summaryTile: 96,
  tabHeight: 52,
  tabLabelLineHeight: 18,
  tabIcon: 24,
  tabExpandedMinWidth: 300,
  tabExpandedMaxFontScale: 1.2,
  touchTarget: 44,
  hairline: 1,
  frameBorder: 3,
  /**
   * Grosor de la guia de encuadre cuando el encuadre esta alineado.
   *
   * POR QUE EL ESTADO CORRECTO NO CAMBIA DE COLOR. Lo natural seria ponerla
   * verde, pero el verde de "todo bien" es semantic.ok, que pertenece a la
   * jerarquia de alarma de la IEC 60601-1-8 y esta reservado. Usarlo aqui
   * ensenaria al usuario que en esta aplicacion el verde significa "correcto", y
   * ese aprendizaje se lo llevaria puesto a la pantalla donde el verde
   * significa "paciente estable". Diluir un vocabulario de alarma para adornar
   * un visor de camara es justo lo que §12 prohibe.
   *
   * La alternativa que se aplica es la de un instrumento optico: al enfocar, la
   * reticula no cambia de tono, se afila. Aqui la guia gana grosor y luminancia
   * durante los 200 ms de motion.micro y no toca el tono. Ver la desviacion
   * D-13 en src/design/README.md.
   */
  frameBorderAligned: 5,
  /**
   * Lado del icono que acompana a un campo de formulario.
   *
   * Mas pequeno que el de navegacion: aqui el icono no es el objeto que se toca,
   * es una marca de que se pide en ese hueco. Quien manda en la fila es el texto
   * que se escribe.
   */
  fieldIcon: 18,

  /** Area agarrable de una esquina de recorte. Igual al minimo tactil de §7. */
  cornerHandle: 44,
  /** Punto visible de la esquina, centrado en su area agarrable. */
  cornerHandleDot: 18,
  /** Diametro del nivel de burbuja que indica la inclinacion. */
  levelOuter: 56,
  /** Diametro de la zona central que corresponde a un encuadre alineado. */
  levelTarget: 16,
  /** Diametro del punto movil del nivel. */
  levelBubble: 12,
  /**
   * Grosor de la linea de cinco milimetros de la retícula de medicion.
   *
   * Doble que la fina, como en el papel: es lo que permite contar cuadros
   * grandes de un vistazo sin pararse a contar los pequenos.
   */
  gridBold: 2,
  /**
   * Grosor del trazado.
   *
   * Del orden del ancho real del trazo de un electrocardiografo, que ronda los
   * 0,4 mm. Mas fino se pierde sobre la retícula; mas grueso engorda las
   * deflexiones y falsea la lectura de amplitudes pequenas.
   */
  trace: 1.6,
  shutterOuter: 76,
  shutterInner: 62,
} as const;

/**
 * Composicion del vidrio de §3.
 *
 * LOS TINTES SUBIERON, y no por estetica. Desde que el objetivo de desenfoque
 * incluye el contenido que se desplaza —y no solo el fondo, que era el fallo de
 * D.4—, lo que puede pasar por debajo del vidrio ya no es una malla suave: es
 * un bloque de tinta o de carmin a ancho completo. Medido contra ese peor caso,
 * el 0.42 anterior dejaba las etiquetas de la barra en 3.67:1. Con 0.55 en claro
 * y 0.68 en oscuro ningun compuesto baja de 4.5:1. Ver §2 del README y D-18.
 */
export const glass = {
  tintLight: 'rgba(254, 254, 253, 0.55)',
  tintDark: 'rgba(49, 35, 58, 0.68)',
  borderLight: 'rgba(252, 248, 244, 0.55)',
  borderDark: 'rgba(245, 235, 241, 0.20)',
  /**
   * La burbuja que marca la pestana activa, dentro de la barra de vidrio.
   *
   * Un velo, no un relleno. Una segunda capa de desenfoque dentro de la barra
   * costaria otra pasada de vidrio en cada fotograma de la animacion, en un
   * telefono donde ya se midio un 30 % de fotogramas a tirones; un velo
   * translucido con su filo claro se lee como vidrio sobre vidrio sin ese coste.
   *
   * En claro lleva un punto de carmin para que se distinga de la propia barra,
   * que tambien es clara; a este porcentaje es un tinte, no el relleno de carmin
   * que la regla 12.9 prohibe en superficies pequenas.
   */
  selectionLight: 'rgba(190, 74, 94, 0.13)',
  selectionDark: 'rgba(245, 235, 241, 0.14)',
  shadow: '#5A1C2E',
} as const;

/**
 * Reticula ambiental de la capa 3.
 *
 * UN SOLO PASO, sin linea gruesa. La version anterior tenia paso fino 8 y paso
 * grueso 40: una relacion de 1 a 5 que es exactamente la del papel de
 * electrocardiograma real, asi que invitaba a contar cuadros grandes sobre una
 * textura que no esta calibrada. Con la retícula de medicion de la Etapa 4 ya en
 * escena, §12.5 —«una retícula de medicion esta calibrada o no existe»— lo
 * convierte en un riesgo de lectura, no en un adorno neutro.
 *
 * Con un solo nivel no hay cuadro grande que contar, y la retícula de dos
 * niveles queda como vocabulario exclusivo del componente que si mide. El paso
 * es 11 a proposito: no guarda relacion entera con ningun milimetro.
 */
export const ambientGrid = { step: 11, offset: 3 } as const;

/** Desenfoques de §3 y §8. Por encima de 80 el vidrio parece plastico. */
export const blur = {
  card: 28,
  chrome: 60,
  aurora: 14,
  bloom: 48,
} as const;

/**
 * Superficie escarchada de las tarjetas informativas de las pestanas.
 *
 * NO ES VIDRIO CON DESENFOQUE. Un BlurView dentro del contenido que se desplaza
 * queda dentro de su propio objetivo y cae a un tinte plano (ver
 * `AuthScreenLayout`). Esto es translucidez sin desenfoque: deja pasar el color de
 * la atmosfera suave sin pagar una pasada de GPU por tarjeta. El relleno es la
 * superficie del tema con alfa; el contraste se mide sobre el blob mas contrario
 * de la atmosfera en `contrast.test.ts`.
 */
export const frost = {
  // `rim` es el filo iluminado (arriba e izquierda) y `edge` el que queda en sombra
  // (abajo y derecha). La luz llega de arriba, como en el resto de la app, y ese
  // contraste entre filos es lo que da volumen a la tarjeta sin pintar vidrio.
  light: {
    fill: 'rgba(254, 254, 253, 0.72)',
    rim: 'rgba(254, 254, 253, 0.95)',
    edge: 'rgba(205, 182, 178, 0.55)',
  },
  // En oscuro la sombra usa el mismo filo que la barra de vidrio.
  dark: {
    fill: 'rgba(49, 35, 58, 0.62)',
    rim: 'rgba(245, 235, 241, 0.34)',
    edge: glass.borderDark,
  },
} as const;
