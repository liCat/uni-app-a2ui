export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }

export interface A2uiTheme {
  __a2uiTheme?: boolean
  key?: string
  color: Record<string, string>
  typography: Record<string, string>
  radius: Record<string, string>
  spacing: Record<string, string>
  size: Record<string, string>
  shadow: Record<string, string>
  motion: Record<string, string>
}

export type ThemeInput = string | Partial<A2uiTheme> | { key?: string; overrides?: Partial<A2uiTheme> }

export const A2UI_VERSION: '1.0'
export const BASIC_CATALOG_ID: string
export const DEFAULT_THEME: A2uiTheme
export const PRESET_THEMES: Record<string, Partial<A2uiTheme>>

export function createTheme(input?: ThemeInput): A2uiTheme
export function deepMerge<T extends Record<string, any>>(base: T, patch: Partial<T>): T
export function themeToCssVars(input?: ThemeInput): Record<string, string>
export function themeToStyle(input?: ThemeInput): Record<string, string>
export function withTheme(input: ThemeInput, patch: Partial<A2uiTheme>): A2uiTheme

export interface A2uiDiagnostic {
  code: string
  message: string
  surfaceId?: string
  componentId?: string
  property?: string
  path?: string
}

export interface A2uiCheckResult {
  valid: boolean
  message?: string
  code?: string
  severity?: string
}

export interface A2uiResolvedComponent {
  id: string
  component: string
  raw: Record<string, any>
  props: Record<string, any>
  checks: A2uiCheckResult[]
  checkErrors: A2uiCheckResult[]
  checksPassed: boolean
  accessibility: Record<string, any>
  bindings: { value: string | null }
  scopePath: string
  index: number | null
}

export interface A2uiChildRef {
  key: string
  componentId: string
  scopePath: string
  index: number | null
}

export interface A2uiSessionOptions {
  locale?: string
  strict?: boolean
  agentTimeout?: number
  catalogIds?: string[]
  functions?: Record<string, (args: Record<string, any>, ctx: any) => any>
  onAgentFunctionResponse?: (
    outcome: { ok: true; value: JsonValue } | { ok: false; error: Record<string, any> },
    meta: { functionCallId: string; surfaceId: string; componentId: string | null; name: string }
  ) => void
  host?: {
    openUrl?: (url: string, options: { userActivated: boolean }) => any
  }
  onDiagnostic?: (diagnostic: A2uiDiagnostic) => void
}

export interface A2uiSession {
  readonly version: string
  readonly basicCatalogId: string
  readonly locale: string
  readonly revision: number
  ingest(input: Record<string, any> | Record<string, any>[]): void
  subscribe(listener: (event: { surfaceId?: string; revision: number }) => void): () => void
  onOutbound(listener: (envelope: Record<string, any>, metadata: Record<string, any>) => void): () => void
  resolveComponent(surfaceId: string, componentId: string, scopePath?: string, index?: number | null): A2uiResolvedComponent | null
  getChildren(surfaceId: string, componentId: string, scopePath?: string, index?: number | null): A2uiChildRef[]
  getSingleChild(surfaceId: string, componentId: string, propName: string, scopePath?: string, index?: number | null): { componentId: string; scopePath: string; index: number | null } | null
  dispatchAction(
    surfaceId: string,
    componentId: string,
    scopePath?: string,
    index?: number | null
  ): Record<string, any> | Promise<{ ok: true; value: JsonValue } | { ok: false; error: Record<string, any> }> | null
  getPendingAgentCalls(surfaceId?: string): Array<{
    functionCallId: string
    surfaceId: string
    componentId: string | null
    name: string
    createdAt: number
  }>
  registerScopeHint(surfaceId: string, componentId: string, scopePath?: string, index?: number | null): void
  writeValue(surfaceId: string, path: string, value: JsonValue): void
  getComponent(surfaceId: string, componentId: string): Record<string, any> | null
  getSurfaceIds(): string[]
  getSurfaceSnapshot(surfaceId: string): Record<string, any> | null
  getCapabilitiesMetadata(): Record<string, any>
  getTransportMetadata(surfaceId?: string): Record<string, any>
  getDiagnostics(): A2uiDiagnostic[]
  dispose(): void
}

export function createA2uiSession(options?: A2uiSessionOptions): A2uiSession
export { createA2uiSession as createSession }

export const ICON_ATTRIBUTION: string
export const ICON_BODIES: Record<string, string>
export function buildIconDataUri(pathOrName: string): string
export function hasIcon(name: string): boolean

export function coerceString(value: unknown): string
export function coerceNumber(value: unknown, fallback?: number): number
export function coerceBoolean(value: unknown): boolean
export function coerceStringList(value: unknown): string[]
export function normalizeValidationResult(value: unknown): { valid: boolean; [key: string]: unknown }
export function createBasicFunctions(options?: { locale?: string }): Record<string, (args?: any, ctx?: any) => any>
export function evaluateExpression(expression: string, ctx: any): unknown
export function evaluateTemplate(template: string, ctx: any): string

export interface A2uiMarkdownBlock {
  kind: string
  style: Record<string, string>
  segments: Array<{ text: string; style: Record<string, string> }>
}
export function renderMarkdownBlocks(input: unknown, theme: A2uiTheme, variant?: 'body' | 'caption' | string): A2uiMarkdownBlock[]
export function markdownToPlainText(input: unknown): string

export type A2uiBuiltInMessageKey =
  | 'surfaceEmptyTitle'
  | 'surfaceEmptyDescription'
  | 'unsupportedComponentTitle'
  | 'unsupportedComponentDescription'
  | 'checkboxAria'
  | 'textFieldDefaultError'
  | 'textFieldAria'
  | 'dateTimeAria'
  | 'selectDate'
  | 'selectTime'
  | 'dateTimeDisabled'
  | 'modalAria'
  | 'modalClose'
  | 'sliderAria'
  | 'videoAria'
  | 'videoLoadFailed'
  | 'videoNoSource'
  | 'imageAria'
  | 'imageLoadFailed'
  | 'imageNoSource'
  | 'choiceAria'
  | 'choiceSearchPlaceholder'
  | 'choiceEmpty'
  | 'audioAria'
  | 'audioLoadFailed'
  | 'audioNoSource'
  | 'audioTapToPlay'
  | 'audioPause'
  | 'audioPlay'
  | 'audioContent'

export type A2uiMessages = Record<A2uiBuiltInMessageKey, string> & { locale: string }
export const SUPPORTED_LOCALES: readonly string[]
export const MESSAGES: Record<string, A2uiMessages>
export const DEFAULT_MESSAGES: A2uiMessages
export function normalizeLocale(locale?: string): string
export function createMessages(locale?: string): A2uiMessages

export function cloneJson<T>(value: T): T
export function parsePointer(pointer?: string): string[]
export function normalizePointer(pointer?: string): string
export function joinPointer(base: string, segment: string | number): string
export function getByPointer(root: JsonValue, pointer?: string): JsonValue | undefined
export function setByPointer(root: JsonValue, pointer: string | undefined, value: JsonValue): JsonValue
