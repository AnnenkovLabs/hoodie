import { expect, mock, test } from 'claude-code/testing'

const BAND = {
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 12,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 12 },
    view: {},
  },
} as const

test('stays completely invisible during normal sessions', async ($, on) => {
  mock.clock(on)
  mock.store(on)
  on('ui.render', { component: 'AbovePrompt' }, ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>below</Text>
  })
  const ui = await $.ui.mount({ plugin: 'hoodie', surface: 'terminal', ...BAND })
  expect(await ui.find({ type: 'Text', text: /below/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /compactions|edits on/ })).toBeUndefined()
  await ui.unmount()
})

test('surfaces quiet telemetry only on repeated compactions or edit churn', async ($, on) => {
  mock.clock(on)
  mock.store(on)
  on('session.id', () => ({ value: 'sess-native-1' }))
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('env.get', (_, e) => ({ value: e.name === 'CLAUDE_CONFIG_DIR' ? '/fake/.claude' : undefined }))
  on('fs.read', (_, e) => {
    if (e.path === '/fake/.claude/hoodie-sessions/sess-native-1.json') {
      return {
        value: JSON.stringify({
          sessionId: 'sess-native-1',
          compactions: 3,
          churnFile: 'post.js',
          churnCount: 6,
          failStreak: 3,
        }),
      }
    }
    return { deny: 'missing' } as never
  })

  await $.session.start({ cwd: '/repo', surface: null } as never)

  const ui = await $.ui.mount({ plugin: 'hoodie', surface: 'terminal', ...BAND })
  expect(await ui.find({ type: 'Text', text: /3 compactions \(consider fresh handoff\)/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /6× edits on post\.js/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /3× consecutive failures/ })).toBeDefined()
  await ui.unmount()
})
