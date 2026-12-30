export type HoodieTelemetry = {
  session: string
  compactions: number
  churnFile: string
  churnCount: number
  failStreak: number
}

declare module 'claude-code' {
  interface PluginState {
    hoodie: { telemetry: HoodieTelemetry }
  }
}
