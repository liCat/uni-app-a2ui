#!/usr/bin/env node
/**
 * Regenerates lib/icons.js from an Iconify Lucide icons.json file.
 *
 * Usage:
 *   npm pack @iconify-json/lucide --pack-destination /tmp
 *   tar -xzf /tmp/iconify-json-lucide-*.tgz -C /tmp/iconify-lucide
 *   node scripts/generate-icons.mjs /tmp/iconify-lucide/package/icons.json
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const A2UI_TO_LUCIDE = {
  accountCircle: 'user-round',
  add: 'plus',
  arrowBack: 'arrow-left',
  arrowForward: 'arrow-right',
  attachFile: 'paperclip',
  calendarToday: 'calendar',
  call: 'phone',
  camera: 'camera',
  check: 'check',
  close: 'x',
  delete: 'trash',
  download: 'download',
  edit: 'pencil',
  event: 'calendar-days',
  error: 'circle-exclamation-point',
  fastForward: 'fast-forward',
  favorite: 'heart',
  favoriteOff: 'heart-off',
  folder: 'folder',
  help: 'circle-question-mark',
  home: 'house',
  info: 'info',
  locationOn: 'map-pin',
  lock: 'lock',
  lockOpen: 'lock-open',
  mail: 'mail',
  menu: 'menu',
  moreVert: 'ellipsis-vertical',
  moreHoriz: 'ellipsis',
  notificationsOff: 'bell-off',
  notifications: 'bell',
  pause: 'pause',
  payment: 'credit-card',
  person: 'user',
  phone: 'phone',
  photo: 'image',
  play: 'play',
  print: 'printer',
  refresh: 'refresh-cw',
  rewind: 'rewind',
  search: 'search',
  send: 'send',
  settings: 'settings',
  share: 'share-2',
  shoppingCart: 'shopping-cart',
  skipNext: 'skip-forward',
  skipPrevious: 'skip-back',
  star: 'star',
  starHalf: 'star-half',
  starOff: 'star-off',
  stop: 'square',
  upload: 'upload',
  visibility: 'eye',
  visibilityOff: 'eye-off',
  volumeDown: 'volume-1',
  volumeMute: 'volume-x',
  volumeOff: 'volume-off',
  volumeUp: 'volume-2',
  warning: 'triangle-exclamation-point'
}

const source = process.argv[2] || '/tmp/iconify-lucide/package/icons.json'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const data = JSON.parse(fs.readFileSync(source, 'utf8'))
const iconSet = data.icons || {}
const output = [
  '/**',
  ' * Built-in A2UI icon paths.',
  ' * Icons derived from Lucide (https://lucide.dev), ISC License. Full license text is in NOTICE.',
  ' * Generated file: run scripts/generate-icons.mjs to refresh.',
  ' */',
  '',
  "export const ICON_ATTRIBUTION = 'Lucide (https://lucide.dev) · ISC License'",
  '',
  'export const ICON_BODIES = {'
]

for (const [a2uiName, lucideName] of Object.entries(A2UI_TO_LUCIDE)) {
  const icon = iconSet[lucideName]
  if (!icon) throw new Error(`Missing Lucide icon: ${lucideName} (for ${a2uiName})`)
  output.push(`  ${JSON.stringify(a2uiName)}: ${JSON.stringify(icon.body)},`)
}
output.push('}', '', 'export function hasIcon(name) { return Boolean(ICON_BODIES[name]) }', '')
output.push('export function buildIconDataUri(pathOrName) {')
output.push("  const body = ICON_BODIES[pathOrName] || pathOrName")
output.push("  if (!body) return ''")
output.push('  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`')
output.push('  return `data:image/svg+xml,${encodeURIComponent(svg)}`')
output.push('}', '', 'export default ICON_BODIES', '')
fs.writeFileSync(path.join(root, 'lib/icons.js'), output.join('\n'), 'utf8')
console.log(`Generated lib/icons.js with ${Object.keys(A2UI_TO_LUCIDE).length} icons from ${source}`)
