export type SyncAction = 'aligned' | 'rate_nudge' | 'hard_seek'

export interface SyncDecision {
  action: SyncAction
  targetTimeSec: number
  driftSec: number
  recommendedPlaybackRate: number
}

export interface EvaluateSecondarySyncParams {
  targetTimeSec: number
  secondaryCurrentTimeSec: number
  primaryPlaybackRate: number
  isSecondarySeeking: boolean
  forceHardSeek: boolean
  msSinceLastSeek: number
  seekCooldownMs?: number
}

const DEFAULT_SEEK_COOLDOWN_MS = 1500
const ALIGNED_DRIFT_THRESHOLD_SEC = 0.32
const SOFT_HARD_SEEK_DRIFT_SEC = 1.4
const FORCED_HARD_SEEK_DRIFT_SEC = 0.85
const RATE_NUDGE_GAIN = 0.08
const MAX_RATE_NUDGE_DELTA = 0.06
const MIN_NUDGE_PLAYBACK_RATE = 0.94
const MAX_NUDGE_PLAYBACK_RATE = 1.06

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/**
 * Avalia deterministicamente como o segundo player `<video>` deve se sincronizar
 * com o tempo alvo sem causar travamentos por seeks frequentes em MP4 com keyframes
 * espaçados (~6 s).
 */
export function avaliarSincronizacaoSecundaria(
  params: EvaluateSecondarySyncParams,
): SyncDecision {
  const safeTarget = Number.isFinite(params.targetTimeSec)
    ? Math.max(0, params.targetTimeSec)
    : 0
  const safeSecondaryTime = Number.isFinite(params.secondaryCurrentTimeSec)
    ? Math.max(0, params.secondaryCurrentTimeSec)
    : 0
  const safePrimaryRate =
    Number.isFinite(params.primaryPlaybackRate) && params.primaryPlaybackRate > 0
      ? clamp(params.primaryPlaybackRate, 0.25, 4)
      : 1
  const cooldown =
    params.seekCooldownMs !== undefined && Number.isFinite(params.seekCooldownMs)
      ? Math.max(0, params.seekCooldownMs)
      : DEFAULT_SEEK_COOLDOWN_MS
  const safeMsSinceLastSeek = Number.isFinite(params.msSinceLastSeek)
    ? Math.max(0, params.msSinceLastSeek)
    : 0

  const signedDrift = Number((safeTarget - safeSecondaryTime).toFixed(6))
  const absDrift = Math.abs(signedDrift)

  if (params.isSecondarySeeking) {
    return {
      action: 'aligned',
      targetTimeSec: safeTarget,
      driftSec: signedDrift,
      recommendedPlaybackRate: safePrimaryRate,
    }
  }

  const outsideCooldown = safeMsSinceLastSeek >= cooldown

  if (
    params.forceHardSeek &&
    absDrift > FORCED_HARD_SEEK_DRIFT_SEC &&
    outsideCooldown
  ) {
    return {
      action: 'hard_seek',
      targetTimeSec: safeTarget,
      driftSec: signedDrift,
      recommendedPlaybackRate: safePrimaryRate,
    }
  }

  if (
    !params.forceHardSeek &&
    absDrift > SOFT_HARD_SEEK_DRIFT_SEC &&
    outsideCooldown
  ) {
    return {
      action: 'hard_seek',
      targetTimeSec: safeTarget,
      driftSec: signedDrift,
      recommendedPlaybackRate: safePrimaryRate,
    }
  }

  if (absDrift > ALIGNED_DRIFT_THRESHOLD_SEC) {
    const rawNudge = clamp(
      signedDrift * RATE_NUDGE_GAIN,
      -MAX_RATE_NUDGE_DELTA,
      MAX_RATE_NUDGE_DELTA,
    )
    const minRate =
      safePrimaryRate === 1
        ? MIN_NUDGE_PLAYBACK_RATE
        : Math.max(0.5, safePrimaryRate - MAX_RATE_NUDGE_DELTA)
    const maxRate =
      safePrimaryRate === 1
        ? MAX_NUDGE_PLAYBACK_RATE
        : Math.min(4, safePrimaryRate + MAX_RATE_NUDGE_DELTA)
    const smoothedRate = clamp(safePrimaryRate + rawNudge, minRate, maxRate)

    return {
      action: 'rate_nudge',
      targetTimeSec: safeTarget,
      driftSec: signedDrift,
      recommendedPlaybackRate: Number(smoothedRate.toFixed(4)),
    }
  }

  return {
    action: 'aligned',
    targetTimeSec: safeTarget,
    driftSec: signedDrift,
    recommendedPlaybackRate: safePrimaryRate,
  }
}
