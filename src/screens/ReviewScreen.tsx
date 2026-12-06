import { useMemo, useState } from 'react';
import { Image, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

import type { CapturedPhoto } from '@/camera/capturePhoto';
import { computeContainRect, type Rect, type Size } from '@/camera/framing';
import {
  mapQuad,
  quadBounds,
  rectToQuad,
  remapPointBetweenRects,
  scaleQuad,
  translateQuadToOrigin,
  type Quad,
} from '@/camera/quad';
import { useQuadCorners, type CornerValues } from '@/camera/useQuadCorners';
import { Button } from '@/components/ui/Button';
import { CornerHandles } from '@/components/CornerHandles';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader, ScreenTitle } from '@/components/ui/ScreenHeader';
import { SwipeButton } from '@/components/ui/SwipeButton';
import { Notice } from '@/components/Notice';
import { PerspectivePreview } from '@/components/PerspectivePreview';
import { REVIEW_TEXT } from '@/constants/captureText';
import { reviewCopyFor } from '@/capture/reviewCopy';
import { useTheme } from '@/design/theme';
import { gap, shape } from '@/design/tokens';
import { type } from '@/design/type';

interface ReviewScreenProps {
  readonly photo: CapturedPhoto;
  /** Cierto mientras se prepara el recorte, para no lanzarlo dos veces. */
  readonly isCropping: boolean;
  /** Cierto si el ultimo intento de recorte no salio. */
  readonly hasCropFailed: boolean;
  readonly onDiscard: () => void;
  /** Gira la foto un cuarto de vuelta en sentido horario. */
  readonly onRotate: () => void;
  /** Recibe las esquinas en pixeles de la foto. */
  readonly onConfirm: (quad: Quad) => void;
}

/**
 * Ajuste del recorte con cuatro esquinas arrastrables.
 *
 * La imagen se apoya sobre superficie opaca, nunca sobre vidrio: es el dato
 * clinico de esta pantalla y §12.1 no admite excepciones. Se muestra completa,
 * sin recortar, porque si el contenedor recortase el usuario no podria llevar
 * una esquina hasta un borde que no ve.
 *
 * @param photo Foto capturada, con el marco original marcado.
 * @param isCropping Cierto mientras se prepara el recorte.
 * @param hasCropFailed Cierto si el ultimo recorte no salio.
 * @param onDiscard Descarta la foto y vuelve a la captura.
 * @param onRotate Gira la foto.
 * @param onConfirm Acepta el recorte, con las esquinas en pixeles de la foto.
 * @returns La pantalla de revision.
 */
export function ReviewScreen(props: ReviewScreenProps) {
  const { photo, isCropping, onDiscard, onRotate, onConfirm } = props;
  const review = useReviewState(photo);
  const copy = reviewCopyFor(photo.source);
  const canContinue = review.isValid && !isCropping;

  return (
    <Screen
      scroll={false}
      header={<ReviewHeader onBack={onDiscard} onRotate={isCropping ? null : onRotate} />}
      foot={
        <ReviewActions
          canContinue={canContinue}
          resetLabel={copy.reset}
          onDiscard={onDiscard}
          onConfirm={() => onConfirm(review.readInPhotoPixels())}
          onReset={review.resetCorners}
        />
      }
    >
      <ScreenTitle title={copy.title} subtitle={copy.hint} />
      {props.hasCropFailed ? (
        <Notice title={REVIEW_TEXT.cropFailure.title} action={REVIEW_TEXT.cropFailure.action} />
      ) : null}
      <CropWorkspace uri={photo.uri} review={review} />
    </Screen>
  );
}

function CropWorkspace({ uri, review }: { readonly uri: string; readonly review: ReviewState }) {
  return (
    <>
      <CropStage
        uri={uri}
        corners={review.corners}
        bounds={review.displayed}
        isValid={review.isValid}
        isMeasured={review.container !== null}
        onLayout={review.measure}
        onSettled={review.settle}
      />

      <RectifiedFeedback
        uri={uri}
        quad={review.previewQuad}
        sourceBounds={review.displayed}
        containerWidth={review.container?.width ?? null}
        isValid={review.isValid}
      />
    </>
  );
}

/**
 * Titulo e instruccion de la pantalla, y el boton de girar.
 *
 * Los textos dependen de si la imagen se fotografio o se importo: ver
 * reviewCopyFor.
 *
 * GIRAR VA JUNTO AL TITULO y no con las acciones de abajo: es lo primero que hay
 * que mirar —si el registro esta derecho— antes de tocar ninguna esquina, y abajo
 * ya hay tres botones con texto. Mientras se rehace la imagen se oculta, para que
 * dos toques no giren dos veces una foto que todavia no ha cambiado en pantalla.
 *
 * @param source De donde salio la imagen.
 * @param onRotate Gira la foto, o null mientras no se puede.
 * @returns La cabecera de la revision.
 */
interface ReviewHeaderProps {
  readonly onBack: () => void;
  readonly onRotate: (() => void) | null;
}

/** Volver repite la foto; a la derecha, girar la imagen un cuarto de vuelta. */
function ReviewHeader({ onBack, onRotate }: ReviewHeaderProps) {
  return (
    <ScreenHeader
      onBack={onBack}
      right={
        onRotate === null ? undefined : (
          <IconButton icon="refresh" label={REVIEW_TEXT.rotate} onPress={onRotate} />
        )
      }
    />
  );
}

interface ReviewState {
  readonly container: Size | null;
  readonly displayed: Rect;
  readonly corners: CornerValues;
  readonly isValid: boolean;
  readonly previewQuad: Quad;
  readonly measure: (event: LayoutChangeEvent) => void;
  readonly settle: () => void;
  readonly resetCorners: () => void;
  /** Las esquinas actuales, ya convertidas a pixeles de la foto. */
  readonly readInPhotoPixels: () => Quad;
}

/** Un recorte ya ajustado, con el area de pantalla en la que se leyo. */
interface AdjustedQuad {
  readonly quad: Quad;
  readonly bounds: Rect;
}

/**
 * Las esquinas que debe dibujar la previsualizacion, en el area actual.
 *
 * @param adjusted Recorte ajustado a mano, o null si no se ha tocado.
 * @param initialRect Marco de partida, para cuando no se ha tocado nada.
 * @param displayed Area donde se dibuja la foto ahora mismo.
 * @returns Las esquinas en coordenadas de `displayed`.
 */
function previewQuadOf(adjusted: AdjustedQuad | null, initialRect: Rect, displayed: Rect): Quad {
  if (adjusted === null) {
    return rectToQuad(initialRect);
  }

  return mapQuad(adjusted.quad, (point) =>
    remapPointBetweenRects(point, adjusted.bounds, displayed),
  );
}

/**
 * Reune la medida del contenedor, la geometria y las cuatro esquinas.
 *
 * La conversion final a pixeles de la foto vive aqui y no en la pantalla porque
 * es la operacion delicada del modulo: quitar el origen del area dibujada y
 * deshacer la escala, las dos con funciones ya probadas. Equivocarla produce un
 * recorte que no coincide con lo que el usuario vio, que es el mismo fallo que
 * resolvio la captura.
 *
 * @param photo Foto capturada.
 * @returns El estado de la revision y sus acciones.
 */
function useReviewState(photo: CapturedPhoto): ReviewState {
  const { container, measure } = useContainerSize();
  const { displayed, scale, initialRect } = useReviewGeometry(photo, container);
  const { corners, isValid, read, reset } = useQuadCorners(initialRect);
  // Se guarda junto al area en la que se leyo. Las esquinas son puntos de
  // pantalla, asi que en cuanto esa area cambia de tamano dejan de apuntar donde
  // apuntaban: la previa se dibujaba con unas esquinas viejas sobre un area nueva
  // y salia torcida. Con el area al lado, se traducen al vuelo y siempre casan.
  const [adjusted, setAdjusted] = useState<AdjustedQuad | null>(null);

  return {
    container,
    displayed,
    corners,
    isValid,
    previewQuad: previewQuadOf(adjusted, initialRect, displayed),
    // Se ignora una medida que no cambia nada. onLayout se dispara tambien
    // cuando la previa enderezada de debajo cambia de alto, y devuelve un
    // objeto nuevo cada vez: guardarlo tal cual renderizaba de nuevo toda la
    // pantalla por nada, y arrastraba consigo el recolocado de las esquinas.
    // Devolver el anterior hace que React se ahorre la actualizacion entera.
    measure,
    settle: () => setAdjusted({ quad: read(), bounds: displayed }),
    resetCorners: () => {
      reset();
      setAdjusted(null);
    },
    // Si las esquinas leidas no tienen area (no llegaron a colocarse), se usa lo
    // que la previa esta mostrando: el recorte ajustado o el marco de partida.
    // Mejor enviar el marco entero que un recorte de ancho cero que no sale.
    readInPhotoPixels: () => {
      const current = read();
      const usable = quadBounds(current).width > 8 && quadBounds(current).height > 8;
      const quad = usable ? current : previewQuadOf(adjusted, initialRect, displayed);
      return scaleQuad(translateQuadToOrigin(quad, displayed), 1 / scale);
    },
  };
}

/** Tamano del lienzo de recorte, sin renders de mas si no cambia. */
function useContainerSize() {
  const [container, setContainer] = useState<Size | null>(null);
  const measure = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setContainer((previous) =>
      previous !== null && previous.width === width && previous.height === height
        ? previous
        : { width, height },
    );
  };
  return { container, measure };
}

interface CropStageProps {
  readonly uri: string;
  readonly corners: CornerValues;
  readonly bounds: Rect;
  readonly isValid: boolean;
  /** Falso hasta que onLayout ha medido el contenedor. */
  readonly isMeasured: boolean;
  readonly onLayout: (event: LayoutChangeEvent) => void;
  readonly onSettled: () => void;
}

/**
 * La foto con las cuatro esquinas encima.
 *
 * Las esquinas no se montan hasta que el contenedor esta medido: antes de eso
 * no se sabe donde acaba dibujada la imagen, y colocarlas en el origen las
 * haria saltar visiblemente a su sitio en el primer fotograma.
 */
function CropStage({
  uri,
  corners,
  bounds,
  isValid,
  isMeasured,
  onLayout,
  onSettled,
}: CropStageProps) {
  const theme = useTheme();

  return (
    <View style={[styles.stage, { backgroundColor: theme.surface }]} onLayout={onLayout}>
      <Image
        source={{ uri }}
        style={StyleSheet.absoluteFill}
        resizeMode="contain"
        accessible
        accessibilityLabel={REVIEW_TEXT.imageLabel}
      />
      {isMeasured ? (
        <CornerHandles corners={corners} bounds={bounds} isValid={isValid} onSettled={onSettled} />
      ) : null}
    </View>
  );
}

interface RectifiedFeedbackProps {
  readonly uri: string;
  readonly quad: Quad;
  readonly sourceBounds: Rect;
  /** Nulo hasta que el contenedor esta medido. */
  readonly containerWidth: number | null;
  readonly isValid: boolean;
}

/**
 * Lo que devuelve la pantalla sobre el recorte en curso.
 *
 * Con las esquinas cruzadas no se dibuja la previsualizacion: la homografia de
 * un cuadrilatero cruzado pliega la imagen sobre si misma y lo que saldria seria
 * ilegible. Se dice con palabras lo que ha pasado y como salir de ahi.
 */
function RectifiedFeedback({
  uri,
  quad,
  sourceBounds,
  containerWidth,
  isValid,
}: RectifiedFeedbackProps) {
  const theme = useTheme();

  if (!isValid) {
    return (
      <Text style={[type.textStrong, styles.crossed, { color: theme.textHigh }]}>
        {REVIEW_TEXT.crossedQuad}
      </Text>
    );
  }

  if (containerWidth === null) {
    return null;
  }

  return (
    <PerspectivePreview
      uri={uri}
      quad={quad}
      sourceBounds={sourceBounds}
      availableWidth={containerWidth}
    />
  );
}

interface ReviewActionsProps {
  readonly canContinue: boolean;
  readonly resetLabel: string;
  readonly onDiscard: () => void;
  readonly onConfirm: () => void;
  readonly onReset: () => void;
}

/**
 * Pie de la pantalla: deslizar para seguir y, debajo, repetir la foto o
 * devolver las esquinas a su sitio.
 */
function ReviewActions({
  canContinue,
  resetLabel,
  onDiscard,
  onConfirm,
  onReset,
}: ReviewActionsProps) {
  return (
    <>
      <SwipeButton
        label={REVIEW_TEXT.continueSwipe}
        onConfirm={onConfirm}
        disabled={!canContinue}
      />
      <View style={styles.actions}>
        <Button
          label={REVIEW_TEXT.discardShort}
          onPress={onDiscard}
          variant="secondary"
          style={styles.half}
        />
        <Button label={resetLabel} onPress={onReset} variant="secondary" style={styles.half} />
      </View>
    </>
  );
}

interface ReviewGeometry {
  /** Region donde acaba dibujada la foto dentro del contenedor. */
  readonly displayed: Rect;
  /** Factor entre pixeles de la foto y puntos de pantalla. */
  readonly scale: number;
  /** Rectangulo de partida de las esquinas, en puntos de pantalla. */
  readonly initialRect: Rect;
}

const EMPTY_RECT: Rect = { x: 0, y: 0, width: 0, height: 0 };

/**
 * Traduce entre pixeles de la foto y puntos de pantalla.
 *
 * Es la misma clase de correspondencia que resolvio la captura, y equivocarla
 * tiene el mismo efecto: un recorte que no coincide con lo que se vio. Por eso
 * se apoya en computeContainRect, que esta probado, en lugar de deducir la
 * escala a ojo.
 *
 * @param photo Foto capturada.
 * @param container Contenedor medido, o null antes del primer diseno.
 * @returns La geometria derivada.
 */
function useReviewGeometry(photo: CapturedPhoto, container: Size | null): ReviewGeometry {
  const { width, height, framedRegion } = photo;

  return useMemo(() => {
    if (container === null) {
      return { displayed: EMPTY_RECT, scale: 1, initialRect: EMPTY_RECT };
    }

    const displayed = computeContainRect(container, { width, height });
    // Un solo factor para los dos ejes: computeContainRect no deforma.
    const scale = displayed.width / width;

    return {
      displayed,
      scale,
      initialRect: {
        x: displayed.x + framedRegion.x * scale,
        y: displayed.y + framedRegion.y * scale,
        width: framedRegion.width * scale,
        height: framedRegion.height * scale,
      },
    };
  }, [container, width, height, framedRegion]);
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    marginTop: gap.lg,
    borderRadius: shape.card,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  actions: { flexDirection: 'row', gap: gap.sm },
  half: { flex: 1 },
  crossed: { marginTop: gap.md },
});
