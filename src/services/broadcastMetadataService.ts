import rawManifest from '../data/broadcast-metadata.json' with { type: 'json' }
import type {
  BroadcastManifest,
  BroadcastSceneEvent,
} from '../types/broadcast.ts'

const broadcastManifest: BroadcastManifest = rawManifest as BroadcastManifest

export function getBroadcastManifest(): BroadcastManifest {
  return broadcastManifest
}

/**
 * Resolve a cena semântica ativa da emissora dado o `currentTimeSec` do player principal.
 * Garante retorno determinístico mesmo no limite final ou antes de `0s`.
 */
export function resolveSceneAtTime(
  currentTimeSec: number,
  manifest: BroadcastManifest = broadcastManifest,
): BroadcastSceneEvent {
  const scenes = manifest.scenes
  const safeTime = Number.isFinite(currentTimeSec)
    ? Math.max(0, currentTimeSec)
    : 0

  const exactMatch = scenes.find(
    (scene) => safeTime >= scene.startTimeSec && safeTime < scene.endTimeSec,
  )
  if (exactMatch) {
    return exactMatch
  }

  return scenes[scenes.length - 1]
}

/**
 * Calcula o tempo alvo do fluxo secundário (`PiP` / `Multiview`) para a cena ativa.
 * Quando há clipe dedicado (`secondaryVideoSrc`), aplica loop contínuo dentro da
 * duração real do clipe a partir do ângulo selecionado (`angleIndex`); caso contrário,
 * mantém a trava `<= primaryTimeSec` dentro da duração válida do vídeo principal.
 */
export function resolveSecondaryVideoTime(
  scene: BroadcastSceneEvent,
  primaryTimeSec: number,
  videoDurationSec: number,
  angleIndex = 0,
): number {
  if (!scene.secondaryCameraAvailable) {
    return 0
  }

  const safePrimary = Number.isFinite(primaryTimeSec)
    ? Math.max(0, primaryTimeSec)
    : 0
  const elapsedInScene = Math.max(0, safePrimary - scene.startTimeSec)

  if (scene.secondaryVideoSrc) {
    const clipDur =
      scene.secondaryClipDurationSec && scene.secondaryClipDurationSec > 1
        ? scene.secondaryClipDurationSec
        : videoDurationSec
    const safeLoopSpan = Math.max(1, clipDur - 0.3)
    const safeAngleIndex =
      Number.isInteger(angleIndex) && angleIndex >= 0 ? angleIndex : 0
    const angleStart = scene.secondaryAngles?.[safeAngleIndex]?.startSec ?? 0
    const loopedTime =
      (scene.secondaryOffsetSec + angleStart + elapsedInScene) % safeLoopSpan
    return Number(loopedTime.toFixed(3))
  }

  const rawTarget = Math.max(0, scene.secondaryOffsetSec + elapsedInScene)
  const nonFutureTarget = Math.min(rawTarget, safePrimary)
  const maxDuration = Math.max(1, videoDurationSec - 0.5)

  return Math.min(nonFutureTarget, maxDuration)
}
