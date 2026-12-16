import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { avaliarSincronizacaoSecundaria } from '../src/services/videoSyncService.ts'

describe('Subfase 3.3 — Sincronização Suave do Segundo Player (RBT Nível 2)', () => {
  it('retorna aligned com primaryPlaybackRate quando absDrift <= 0.32s', () => {
    const exact = avaliarSincronizacaoSecundaria({
      targetTimeSec: 12.5,
      secondaryCurrentTimeSec: 12.5,
      primaryPlaybackRate: 1,
      isSecondarySeeking: false,
      forceHardSeek: false,
      msSinceLastSeek: 3000,
    })
    assert.equal(exact.action, 'aligned')
    assert.equal(exact.recommendedPlaybackRate, 1)
    assert.equal(exact.driftSec, 0)

    const boundaryPos = avaliarSincronizacaoSecundaria({
      targetTimeSec: 20.32,
      secondaryCurrentTimeSec: 20.0,
      primaryPlaybackRate: 1.25,
      isSecondarySeeking: false,
      forceHardSeek: true,
      msSinceLastSeek: 5000,
    })
    assert.equal(boundaryPos.action, 'aligned')
    assert.equal(boundaryPos.recommendedPlaybackRate, 1.25)

    const boundaryNeg = avaliarSincronizacaoSecundaria({
      targetTimeSec: 20.0,
      secondaryCurrentTimeSec: 20.31,
      primaryPlaybackRate: 1,
      isSecondarySeeking: false,
      forceHardSeek: false,
      msSinceLastSeek: 5000,
    })
    assert.equal(boundaryNeg.action, 'aligned')
    assert.equal(boundaryNeg.recommendedPlaybackRate, 1)
  })

  it('usa rate_nudge dentro de [0.94, 1.06] para drift positivo e negativo entre 0.33s e 1.4s sem hard_seek', () => {
    const behind = avaliarSincronizacaoSecundaria({
      targetTimeSec: 30.8,
      secondaryCurrentTimeSec: 30.0,
      primaryPlaybackRate: 1,
      isSecondarySeeking: false,
      forceHardSeek: false,
      msSinceLastSeek: 4000,
    })
    assert.equal(behind.action, 'rate_nudge')
    assert.ok(behind.recommendedPlaybackRate > 1)
    assert.ok(behind.recommendedPlaybackRate <= 1.06)

    const ahead = avaliarSincronizacaoSecundaria({
      targetTimeSec: 30.0,
      secondaryCurrentTimeSec: 31.3,
      primaryPlaybackRate: 1,
      isSecondarySeeking: false,
      forceHardSeek: false,
      msSinceLastSeek: 4000,
    })
    assert.equal(ahead.action, 'rate_nudge')
    assert.ok(ahead.recommendedPlaybackRate < 1)
    assert.ok(ahead.recommendedPlaybackRate >= 0.94)

    const slightDrift = avaliarSincronizacaoSecundaria({
      targetTimeSec: 15.35,
      secondaryCurrentTimeSec: 15.0,
      primaryPlaybackRate: 1,
      isSecondarySeeking: false,
      forceHardSeek: false,
      msSinceLastSeek: 4000,
    })
    assert.equal(slightDrift.action, 'rate_nudge')
    assert.ok(slightDrift.recommendedPlaybackRate >= 0.94)
    assert.ok(slightDrift.recommendedPlaybackRate <= 1.06)
  })

  it('dispara hard_seek apenas quando absDrift > 1.4s fora do cooldown (ou > 0.85s com forceHardSeek)', () => {
    const bigDrift = avaliarSincronizacaoSecundaria({
      targetTimeSec: 119,
      secondaryCurrentTimeSec: 114,
      primaryPlaybackRate: 1,
      isSecondarySeeking: false,
      forceHardSeek: false,
      msSinceLastSeek: 2000,
    })
    assert.equal(bigDrift.action, 'hard_seek')
    assert.equal(bigDrift.targetTimeSec, 119)
    assert.equal(bigDrift.recommendedPlaybackRate, 1)

    const forcedJump = avaliarSincronizacaoSecundaria({
      targetTimeSec: 67.9,
      secondaryCurrentTimeSec: 67.0,
      primaryPlaybackRate: 1,
      isSecondarySeeking: false,
      forceHardSeek: true,
      msSinceLastSeek: 1500,
    })
    assert.equal(forcedJump.action, 'hard_seek')
    assert.equal(forcedJump.targetTimeSec, 67.9)
  })

  it('nunca dispara hard_seek durante o cooldown (msSinceLastSeek < 1200) ou quando isSecondarySeeking=true', () => {
    const insideCooldown = avaliarSincronizacaoSecundaria({
      targetTimeSec: 80,
      secondaryCurrentTimeSec: 70,
      primaryPlaybackRate: 1,
      isSecondarySeeking: false,
      forceHardSeek: true,
      msSinceLastSeek: 900,
    })
    assert.notEqual(insideCooldown.action, 'hard_seek')
    assert.equal(insideCooldown.action, 'rate_nudge')
    assert.ok(insideCooldown.recommendedPlaybackRate >= 0.94)
    assert.ok(insideCooldown.recommendedPlaybackRate <= 1.06)

    const alreadySeeking = avaliarSincronizacaoSecundaria({
      targetTimeSec: 120,
      secondaryCurrentTimeSec: 100,
      primaryPlaybackRate: 1,
      isSecondarySeeking: true,
      forceHardSeek: true,
      msSinceLastSeek: 5000,
    })
    assert.equal(alreadySeeking.action, 'aligned')
    assert.equal(alreadySeeking.recommendedPlaybackRate, 1)
  })
})
