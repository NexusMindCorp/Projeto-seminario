import assert from 'node:assert/strict'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { after, before, describe, it } from 'node:test'
import { RECEIVER_PRESETS } from '../src/data/receiver-presets.ts'
import { tv3CapabilitiesMiddleware } from '../src/server/tv3MockPlugin.ts'
import {
  getBroadcastManifest,
  resolveSceneAtTime,
  resolveSecondaryVideoTime,
} from '../src/services/broadcastMetadataService.ts'
import {
  fetchPlatformCapabilities,
  Tv3CapabilitiesRequestError,
} from '../src/services/tv3CapabilitiesService.ts'
import {
  isReceiverProfileId,
  RECEIVER_PROFILE_IDS,
} from '../src/types/tv3.ts'

describe('Fase 1 — Contratos Normativos ABNT e Presets (RBT Nível 2)', () => {
  it('valida allowlist estrita de ReceiverProfileId', () => {
    assert.deepEqual(RECEIVER_PROFILE_IDS, ['limited', 'medium', 'advanced'])
    assert.equal(isReceiverProfileId('limited'), true)
    assert.equal(isReceiverProfileId('medium'), true)
    assert.equal(isReceiverProfileId('advanced'), true)
    assert.equal(isReceiverProfileId('ultra'), false)
    assert.equal(isReceiverProfileId('__proto__'), false)
  })

  it('mantém atributos opcionais exclusivos de builtInDisplay omitidos em setTopBox (limited)', () => {
    const limited = RECEIVER_PRESETS.limited
    assert.equal(limited.receiverProfile, 'setTopBox 4K@60fps')
    assert.equal(limited.physicalScreenSize, undefined)
    assert.equal(limited.videoRefreshRate, undefined)
    assert.equal(limited.availableVolatileMemory, 38)
    assert.equal(limited.availableHDVideoPlayers, 0)
    assert.equal(limited.availableUHD1VideoPlayers, 0)
    assert.deepEqual(limited.recognitionModules, [])
    assert.deepEqual(limited.sensoryEffectTypes, [])
  })

  it('configura corretamente os presets medium e advanced conforme a matriz normativa', () => {
    const { medium, advanced } = RECEIVER_PRESETS

    assert.equal(medium.receiverProfile, 'builtInDisplay 4K@60fps')
    assert.deepEqual(medium.physicalScreenSize, { width: 1210, height: 680 })
    assert.equal(medium.videoRefreshRate, 60)
    assert.equal(medium.availableVolatileMemory, 95)
    assert.equal(medium.availableHDVideoPlayers, 1)
    assert.equal(medium.availableUHD1VideoPlayers, 0)
    assert.deepEqual(medium.recognitionModules, ['voiceRecognition'])
    assert.deepEqual(medium.sensoryEffectTypes, [])

    assert.equal(advanced.receiverProfile, 'builtInDisplay 8K@60fps')
    assert.deepEqual(advanced.physicalScreenSize, { width: 1650, height: 930 })
    assert.equal(advanced.videoRefreshRate, 120)
    assert.equal(advanced.availableVolatileMemory, 420)
    assert.equal(advanced.availableHDVideoPlayers, 2)
    assert.equal(advanced.availableUHD1VideoPlayers, 2)
    assert.deepEqual(advanced.recognitionModules, [
      'voiceRecognition',
      'handPoseRecognition',
    ])
    assert.deepEqual(advanced.sensoryEffectTypes, [
      'LightType',
      'TemperatureType',
    ])
  })
})

describe('Fase 1 — Curadoria de Mídia e Metadados da Emissora (RBT Nível 2)', () => {
  it('referencia vídeos locais válidos sem "#" na URL e presentes em public/videos/', () => {
    const manifest = getBroadcastManifest()
    assert.equal(manifest.primaryVideo.src.includes('#'), false)
    assert.equal(manifest.fallbackVideo.src.includes('#'), false)

    const primaryDiskPath = path.join(
      process.cwd(),
      'public',
      manifest.primaryVideo.src.replace(/^\//, ''),
    )
    const fallbackDiskPath = path.join(
      process.cwd(),
      'public',
      manifest.fallbackVideo.src.replace(/^\//, ''),
    )
    assert.equal(fs.existsSync(primaryDiskPath), true)
    assert.equal(fs.existsSync(fallbackDiskPath), true)

    for (const scene of manifest.scenes) {
      if (scene.secondaryVideoSrc) {
        assert.equal(scene.secondaryVideoSrc.includes('#'), false)
        const secondaryDiskPath = path.join(
          process.cwd(),
          'public',
          scene.secondaryVideoSrc.replace(/^\//, ''),
        )
        assert.equal(
          fs.existsSync(secondaryDiskPath),
          true,
          `Arquivo secundário ausente em disco: ${secondaryDiskPath}`,
        )
      }
    }
  })

  it('cobre a linha temporal contínua sem lacunas e resolve cenas e offsets corretamente', () => {
    const manifest = getBroadcastManifest()
    assert.ok(manifest.scenes.length >= 5)

    for (let i = 0; i < manifest.scenes.length; i += 1) {
      const current = manifest.scenes[i]
      assert.ok(current.endTimeSec > current.startTimeSec)
      assert.ok(current.secondaryOffsetSec <= current.startTimeSec)
      assert.match(current.editorialSensoryHint.lightColorHex, /^#[0-9A-Fa-f]{6}$/)
      if (i > 0) {
        assert.equal(current.startTimeSec, manifest.scenes[i - 1].endTimeSec)
      }
    }

    assert.equal(resolveSceneAtTime(-5).id, 'scene-01-river-buildup')
    const normalScene = resolveSceneAtTime(58)
    assert.equal(normalScene.id, 'scene-04-flamengo-buildup-1')
    assert.equal(normalScene.secondaryCameraAvailable, false)
    assert.equal(resolveSecondaryVideoTime(normalScene, 58, 158.31), 0)

    assert.equal(resolveSceneAtTime(67).id, 'scene-05-flamengo-equalizer')
    assert.equal(resolveSceneAtTime(119).id, 'scene-08-flamengo-comeback-goal')
    assert.equal(resolveSceneAtTime(999).id, 'scene-09-match-summary')

    const goalScene = resolveSceneAtTime(121)
    assert.equal(goalScene.secondaryCameraAvailable, true)
    assert.equal(goalScene.secondaryVideoSrc, '/videos/replay-gol3-virada.mp4')
    assert.equal(resolveSecondaryVideoTime(goalScene, 121, 158.31), 2)

    const loopedGoalTime = resolveSecondaryVideoTime(goalScene, 140, 158.31)
    assert.equal(
      loopedGoalTime,
      Number(((140 - 119) % (19.02 - 0.3)).toFixed(3)),
    )
    assert.equal(resolveSecondaryVideoTime(goalScene, 121, 158.31, 1), 8)
    assert.equal(resolveSecondaryVideoTime(goalScene, 121, 158.31, 2), 13)

    const riverReplayScene = resolveSceneAtTime(39)
    assert.equal(riverReplayScene.id, 'scene-03-river-replay')
    assert.equal(resolveSecondaryVideoTime(riverReplayScene, 39, 158.31), 10)

    const outroScene = resolveSceneAtTime(155)
    assert.equal(resolveSecondaryVideoTime(outroScene, 155, 158.31), 0)
  })

  it('valida 3 ângulos reais encadeados com startSec válido nos 3 gols', () => {
    const manifest = getBroadcastManifest()
    const goalIds = [
      'scene-02-river-goal',
      'scene-05-flamengo-equalizer',
      'scene-08-flamengo-comeback-goal',
    ]

    for (const goalId of goalIds) {
      const scene = manifest.scenes.find((item) => item.id === goalId)
      assert.ok(scene, `Cena de gol ausente no manifesto: ${goalId}`)
      assert.equal(scene.secondaryAngles?.length, 3)
      assert.ok(
        typeof scene.secondaryClipDurationSec === 'number' &&
          scene.secondaryClipDurationSec > 1,
      )

      const clipDuration = scene.secondaryClipDurationSec
      for (const angle of scene.secondaryAngles) {
        assert.ok(angle.label.trim().length > 0)
        assert.ok(angle.startSec >= 0)
        assert.ok(
          angle.startSec < clipDuration,
          `${goalId} (${angle.label}): startSec=${angle.startSec} >= duration=${clipDuration}`,
        )
      }
    }
  })

  it('contém resumo pós-jogo com estatísticas reais verificadas e 7 linhas válidas', () => {
    const manifest = getBroadcastManifest()
    const summary = manifest.finalMatchSummary

    assert.ok(summary)
    assert.ok(summary.homeTeam.trim().length > 0)
    assert.ok(summary.awayTeam.trim().length > 0)
    assert.equal(summary.homeScore, 2)
    assert.equal(summary.awayScore, 1)
    assert.ok(summary.venueDate.trim().length > 0)
    assert.ok(summary.goalsSummary.trim().length > 0)
    assert.equal(summary.stats.length, 7)

    for (const row of summary.stats) {
      assert.ok(row.label.trim().length > 0)
      assert.ok(row.homeValue.trim().length > 0)
      assert.ok(row.awayValue.trim().length > 0)
    }

    assert.ok(summary.aiMatchReview)
    assert.ok(summary.aiMatchReview.headline.trim().length > 0)
    assert.ok(summary.aiMatchReview.summary.trim().length > 0)
    assert.ok(summary.aiMatchReview.highlights.length >= 3)
    for (const highlight of summary.aiMatchReview.highlights) {
      assert.ok(highlight.trim().length > 0)
    }
    assert.ok(summary.aiMatchReview.topPerformers.length >= 3)
    for (const performer of summary.aiMatchReview.topPerformers) {
      assert.ok(performer.player.trim().length > 0)
      assert.ok(performer.rating.trim().length > 0)
      assert.ok(performer.note.trim().length > 0)
    }
  })
})

describe('Fase 1 — WebService TV 3.0 GET /tv3/platform-capabilities (RBT Nível 3)', () => {
  let server: http.Server
  let baseUrl = ''
  const originalFetch = globalThis.fetch

  before(async () => {
    server = http.createServer((req, res) => {
      tv3CapabilitiesMiddleware(req, res, () => {
        res.statusCode = 404
        res.end('Not found')
      })
    })

    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve())
    })

    const address = server.address()
    if (!address || typeof address === 'string') {
      throw new Error('Falha ao obter porta do servidor de teste.')
    }
    baseUrl = `http://127.0.0.1:${address.port}`

    globalThis.fetch = ((
      input: Parameters<typeof fetch>[0],
      init?: Parameters<typeof fetch>[1],
    ) => {
      const target =
        typeof input === 'string' && input.startsWith('/')
          ? `${baseUrl}${input}`
          : input
      return originalFetch(target, init)
    }) as typeof fetch
  })

  after(async () => {
    globalThis.fetch = originalFetch
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()))
    })
  })

  it('retorna 200 OK com os 3 perfis válidos via fetchPlatformCapabilities', async () => {
    for (const profileId of RECEIVER_PROFILE_IDS) {
      const response = await fetchPlatformCapabilities(profileId)
      assert.equal(
        response.platformCapabilities.receiverProfile,
        RECEIVER_PRESETS[profileId].receiverProfile,
      )
      assert.equal(
        response.platformCapabilities.availableVolatileMemory,
        RECEIVER_PRESETS[profileId].availableVolatileMemory,
      )
    }
  })

  it('retorna erro normativo 404 (code 107) quando Accept-Version: 2.0 está ausente ou simulado', async () => {
    await assert.rejects(
      () => fetchPlatformCapabilities('limited', { simulateVersionError: true }),
      (error: unknown) => {
        assert.ok(error instanceof Tv3CapabilitiesRequestError)
        assert.equal(error.status, 404)
        assert.equal(error.code, 107)
        return true
      },
    )

    const rawNoHeader = await originalFetch(
      `${baseUrl}/tv3/platform-capabilities?profile=medium`,
    )
    assert.equal(rawNoHeader.status, 404)
    const body = (await rawNoHeader.json()) as { error: { code: number } }
    assert.equal(body.error.code, 107)
  })

  it('rejeita perfil fora da allowlist (400) e método diferente de GET (405)', async () => {
    const invalidProfileRes = await originalFetch(
      `${baseUrl}/tv3/platform-capabilities?profile=invalid`,
      { headers: { 'Accept-Version': '2.0' } },
    )
    assert.equal(invalidProfileRes.status, 400)

    const postRes = await originalFetch(
      `${baseUrl}/tv3/platform-capabilities?profile=limited`,
      { method: 'POST', headers: { 'Accept-Version': '2.0' } },
    )
    assert.equal(postRes.status, 405)
  })
})
