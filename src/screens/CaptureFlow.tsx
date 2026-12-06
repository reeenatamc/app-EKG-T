import { useState, type Dispatch, type SetStateAction } from 'react';

import type { CapturedPhoto } from '@/camera/capturePhoto';
import { discardCapture } from '@/camera/discardCapture';
import { DEFAULT_MOUNT_ID, type MountId } from '@/camera/mounts';
import type { Quad } from '@/camera/quad';
import { rotatePhoto } from '@/camera/rotatePhoto';
import { createAnonymousId } from '@/capture/createStudyId';
import { cropToQuad, type PreparedImage } from '@/capture/prepareStudy';
import { submitStudy, type StudyDraft } from '@/capture/submitStudy';
import { useUploadQueue } from '@/capture/uploadQueue';
import { playHaptic } from '@/design/haptics';
import { CameraScreen } from '@/screens/CameraScreen';
import { ConfirmScreen } from '@/screens/ConfirmScreen';
import { ReviewScreen } from '@/screens/ReviewScreen';
import { useGoBack } from '@/shell/useGoBack';
import { useTask } from '@/shell/useTask';
import { useTrial } from '@/trial/trialStore';

/**
 * Los tres pasos del flujo de captura.
 *
 * Modelado como union discriminada y no como varios estados sueltos: asi es
 * imposible representar un estado incoherente, como estar en la confirmacion
 * sin imagen recortada. Con dos booleanos y dos opcionales ese estado seria
 * representable y alguien acabaria alcanzandolo.
 */
type Stage =
  | { readonly kind: 'camera' }
  | { readonly kind: 'review'; readonly photo: CapturedPhoto }
  | {
      readonly kind: 'confirm';
      readonly photo: CapturedPhoto;
      readonly image: PreparedImage;
      readonly anonymousId: string;
    };

/**
 * Encadena captura, ajuste de esquinas y confirmacion.
 *
 * Con tres pasos y transiciones lineales, una biblioteca de navegacion solo
 * anadiria dependencias y configuracion: el propio estado dice que paso toca.
 *
 * La captura no lleva fondo Skia: la imagen en vivo ya ocupa las capas 0 a 3 y
 * montar un lienzo detras seria trabajo invisible. La revision y la
 * confirmacion si lo llevan, pero sin el latido difuso: la foto ya es un
 * trazado y un segundo trazado decorativo detras solo confundiria.
 *
 * @returns El paso activo del flujo de captura.
 */
export function CaptureFlow() {
  // En modo prueba todas las hojas son 3x4 con tira de ritmo: se preselecciona.
  const inTrial = useTrial((s) => s.active !== null);
  const [mount, setMount] = useState<MountId>(inTrial ? 'rhythm-3x4' : DEFAULT_MOUNT_ID);
  const flow = useCaptureFlow();
  const { stage } = flow;

  if (stage.kind === 'camera') {
    return (
      <CameraScreen
        onCaptured={flow.capture}
        mount={mount}
        onMountChange={setMount}
        onClose={flow.close}
      />
    );
  }

  return <PhotoStage stage={stage} mount={mount} flow={flow} />;
}

interface PhotoStageProps {
  /** Los pasos que ya tienen foto. `Exclude` los deriva del propio flujo: si
   *  manana aparece un cuarto paso con imagen, entra aqui solo. */
  readonly stage: Exclude<Stage, { kind: 'camera' }>;
  readonly mount: MountId;
  readonly flow: CaptureFlowControls;
}

/**
 * Los dos pasos que ya tienen foto: ajustar las esquinas y confirmar.
 *
 * Comparten fondo Skia, y por eso comparten componente: el lienzo se monta una
 * vez para los dos en lugar de montarse y desmontarse al pasar de uno al otro.
 * Va sin el latido difuso, porque la foto ya es un trazado y un segundo trazado
 * decorativo detras solo confundiria.
 *
 * @param stage Paso activo, ya con foto.
 * @param mount Montaje elegido en la camara.
 * @param flow Transiciones del flujo.
 * @returns El paso renderizado sobre su fondo.
 */
function PhotoStage({ stage, mount, flow }: PhotoStageProps) {
  // Cada pantalla monta su propio fondo con `Screen`.
  return (
    <>
      {stage.kind === 'review' ? (
        <ReviewScreen
          // Una foto girada es otra foto: otras medidas y otro marco. Con la clave
          // en la ruta, la revision empieza de cero con ella en vez de intentar
          // llevar las esquinas de la anterior, que apuntarian a otro sitio.
          key={stage.photo.uri}
          photo={stage.photo}
          isCropping={flow.isCropping}
          hasCropFailed={flow.hasCropFailed}
          onDiscard={() => flow.discard(stage.photo)}
          onRotate={() => flow.rotate(stage.photo)}
          onConfirm={(quad) => flow.adjust(stage.photo, quad)}
        />
      ) : (
        <ConfirmScreen
          image={stage.image}
          mount={mount}
          suggestedId={stage.anonymousId}
          onBack={() => flow.back(stage.photo, stage.image)}
          onSubmit={(draft) => flow.submit(stage.photo, stage.image, draft)}
        />
      )}
    </>
  );
}

/**
 * Recorta la foto y avanza a la confirmacion.
 *
 * Vive fuera del gancho porque no necesita nada de React salvo el actualizador,
 * y dentro engordaba el cuerpo del gancho hasta hacerlo ilegible.
 *
 * El identificador anonimo se genera aqui, cuando el recorte ya existe: hacerlo
 * antes gastaria uno cada vez que el recorte falla.
 *
 * @param photo Foto de partida.
 * @param quad Esquinas elegidas, en pixeles de la foto.
 * @param setStage Actualizador del paso del flujo.
 */
async function cropAndAdvance(
  photo: CapturedPhoto,
  quad: Quad,
  setStage: Dispatch<SetStateAction<Stage>>,
): Promise<void> {
  const image = await cropToQuad(photo, quad);

  setStage({ kind: 'confirm', photo, image, anonymousId: createAnonymousId(new Date()) });
}

/**
 * Gira la foto y vuelve a la revision con la girada.
 *
 * La de antes se borra solo cuando la nueva ya existe: si el giro falla, sigue
 * siendo la unica copia.
 *
 * @param photo Foto a girar.
 * @param setStage Actualizador del paso del flujo.
 */
async function rotateAndReview(
  photo: CapturedPhoto,
  setStage: Dispatch<SetStateAction<Stage>>,
): Promise<void> {
  const rotated = await rotatePhoto(photo);

  discardCapture(photo);
  setStage({ kind: 'review', photo: rotated });
}

interface CaptureFlowControls {
  readonly stage: Stage;
  readonly capture: (photo: CapturedPhoto) => void;
  readonly discard: (photo: CapturedPhoto) => void;
  /** Gira la foto un cuarto de vuelta y la revisa de nuevo. */
  readonly rotate: (photo: CapturedPhoto) => void;
  readonly adjust: (photo: CapturedPhoto, quad: Quad) => void;
  readonly back: (photo: CapturedPhoto, image: PreparedImage) => void;
  readonly submit: (photo: CapturedPhoto, image: PreparedImage, draft: StudyDraft) => void;
  /** Abandona la captura sin haber tomado nada. */
  readonly close: () => void;
  /** Cierto mientras se prepara el recorte o se gira la foto. */
  readonly isCropping: boolean;
  /** Cierto si el ultimo recorte no salio. */
  readonly hasCropFailed: boolean;
}

/**
 * Gobierna las transiciones del flujo y la limpieza de archivos.
 *
 * QUIEN BORRA QUE. Cada paso limpia lo que deja de hacer falta, porque son
 * fotografias de pacientes y no deben acumularse. Al descartar en la revision
 * se borra la foto; al volver de la confirmacion se borra el recorte, que se
 * rehara al continuar; al enviar se borra la foto de partida, porque la imagen
 * definitiva ya se ha trasladado al almacen de la cola.
 *
 * @returns El paso actual y las transiciones disponibles.
 */
function useCaptureFlow(): CaptureFlowControls {
  const goBack = useGoBack('/home');
  const crop = useTask('[capture] no se pudo recortar');
  const addToQueue = useUploadQueue((state) => state.add);
  const [stage, setStage] = useState<Stage>({ kind: 'camera' });
  const trial = useTrial();

  return {
    stage,
    close: () => {
      trial.cancel();
      goBack();
    },
    isCropping: crop.isBusy,
    hasCropFailed: crop.hasFailed,
    ...photoActions(setStage, crop.run, trial),
    submit: (photo, image, draft) => {
      const sheet = trial.finish();
      const finalDraft: StudyDraft = sheet
        ? { ...draft, anonymousId: `HOJA-${sheet.caseNumber}`, trial: sheet }
        : draft;
      addToQueue(submitStudy(image, finalDraft, new Date()));
      discardCapture(photo);
      playHaptic('success');
      goBack();
    },
  };
}

type PhotoActions = Pick<CaptureFlowControls, 'capture' | 'discard' | 'rotate' | 'adjust' | 'back'>;

/**
 * Lo que se hace con la foto entre la camara y el envio: repetirla, girarla,
 * recortarla o volver a las esquinas. Repetir y girar cuentan para las medidas
 * de uso del modo prueba.
 */
function photoActions(
  setStage: Dispatch<SetStateAction<Stage>>,
  run: (task: () => Promise<void>) => void,
  trial: { readonly retake: () => void; readonly rotate: () => void },
): PhotoActions {
  return {
    capture: (photo) => setStage({ kind: 'review', photo }),
    discard: (photo) => {
      trial.retake();
      discardCapture(photo);
      setStage({ kind: 'camera' });
    },
    rotate: (photo) => {
      trial.rotate();
      run(() => rotateAndReview(photo, setStage));
    },
    adjust: (photo, quad) => run(() => cropAndAdvance(photo, quad, setStage)),
    back: (photo, image) => {
      discardCapture(image);
      setStage({ kind: 'review', photo });
    },
  };
}
