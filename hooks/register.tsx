import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'
import type { HoodieTelemetry } from './types'

const CHURN_THRESHOLD = 6
const FAIL_STREAK_THRESHOLD = 3

const EMPTY: HoodieTelemetry = {
  session: '',
  compactions: 0,
  churnFile: '',
  churnCount: 0,
  failStreak: 0,
}

const telemetry = atom({ plugin: 'hoodie', key: 'telemetry' } as const, EMPTY)
const load = async ($: EngineInterface): Promise<HoodieTelemetry> => ({ ...EMPTY, ...(await read($, telemetry)) })

async function claudeDir($: EngineInterface): Promise<string> {
  const configured = await $.env.get('CLAUDE_CONFIG_DIR')
  if (configured) return configured
  const home = (await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE')) ?? ''
  return `${home}/.claude`
}

function safeId(id: string): string | null {
  const s = id.trim()
  if (!s || s.length > 128 || !/^[A-Za-z0-9._-]+$/.test(s) || s === '.' || s === '..' || s.includes('..')) {
    return null
  }
  return s
}

async function syncFromDisk($: EngineInterface): Promise<void> {
  const session = await $.session.id().catch(() => '')
  const safe = safeId(session)
  if (!safe) {
    await update($, telemetry, () => ({ ...EMPTY }))
    return
  }
  const file = `${await claudeDir($)}/hoodie-sessions/${safe}.json`
  const raw = await $.fs.read(file).catch(() => '')
  if (!raw) {
    await update($, telemetry, () => ({ ...EMPTY, session: safe }))
    return
  }
  try {
    const data = JSON.parse(raw) as Partial<HoodieTelemetry>
    await update($, telemetry, () => ({
      session: safe,
      compactions: typeof data.compactions === 'number' && data.compactions >= 0 ? data.compactions : 0,
      churnFile: typeof data.churnFile === 'string' ? data.churnFile : '',
      churnCount: typeof data.churnCount === 'number' && data.churnCount >= 0 ? data.churnCount : 0,
      failStreak: typeof data.failStreak === 'number' && data.failStreak >= 0 ? data.failStreak : 0,
    }))
  } catch {
    await update($, telemetry, () => ({ ...EMPTY, session: safe }))
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await syncFromDisk($)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('command.run', { command: ['clear', 'resume', 'branch'] }, async ($, e, next) => {
    const res = await next(e)
    await syncFromDisk($).catch(() => {})
    return res
  }).catch(($, e, next) => next(e))

  on('session.end', async ($, e, next) => {
    if (e.reason === 'clear') await update($, telemetry, () => ({ ...EMPTY }))
    return next(e)
  }).catch(($, e, next) => next(e))

  on('tool.call', async ($, e, next) => {
    const ran = await next(e)
    if (e.tool === 'Edit' || e.tool === 'Write' || e.tool === 'Bash') {
      await syncFromDisk($).catch(() => {})
    }
    return ran
  }).catch(($, e, next) => next(e))

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) await syncFromDisk($).catch(() => {})
    return next(e)
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const s = await load($)
    const hasChurn = s.churnCount >= CHURN_THRESHOLD && s.churnFile !== ''
    const hasFailStreak = s.failStreak >= FAIL_STREAK_THRESHOLD

    // Completely invisible during normal healthy sessions.
    if (s.compactions < 2 && !hasChurn && !hasFailStreak) return next(e)

    const below = await next(e).catch(() => undefined)
    const { Box, Text } = $.ui.resolve(e)
    const width = e.surface === 'terminal' ? e.props.bodyColumns : undefined
    const stack = (mine: NonNullable<typeof below>) => (below ? <Box flexDirection="column">{mine}{below}</Box> : mine)

    return stack(
      <Box flexDirection="row" alignItems="center" gap={2} width={width}>
        {s.compactions >= 2 && (
          <Text color="warning">
            ↻ {s.compactions} compactions ({s.compactions >= 3 ? 'consider fresh handoff' : 'goal anchored'})
          </Text>
        )}
        {hasChurn && (
          <Text color="warning">
            ↻ {s.churnCount}× edits on {s.churnFile}
          </Text>
        )}
        {hasFailStreak && <Text color="warning">↻ {s.failStreak}× consecutive failures</Text>}
      </Box>
    )
  }).catch(($, e, next) => next(e))
}
