import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const buildRoot = path.join(root, 'examples/demo-app/dist/build')
const expectedChildren = [
  'a2ui-text', 'a2ui-image', 'a2ui-icon', 'a2ui-video', 'a2ui-audio-player',
  'a2ui-row', 'a2ui-column', 'a2ui-list', 'a2ui-card', 'a2ui-tabs', 'a2ui-modal',
  'a2ui-divider', 'a2ui-button', 'a2ui-text-field', 'a2ui-check-box',
  'a2ui-choice-picker', 'a2ui-slider', 'a2ui-date-time-input'
]

function walkJsonRefs(baseDir, jsonFile, seen = new Set()) {
  if (seen.has(jsonFile) || !fs.existsSync(jsonFile)) return seen
  seen.add(jsonFile)
  const data = JSON.parse(fs.readFileSync(jsonFile, 'utf8'))
  Object.values(data.usingComponents || {}).forEach((ref) => {
    if (typeof ref !== 'string' || !ref.startsWith('.')) return
    const resolved = path.resolve(path.dirname(jsonFile), ref)
    walkJsonRefs(baseDir, `${resolved}.json`, seen)
  })
  return seen
}

function verifyWeixin() {
  const dir = path.join(buildRoot, 'mp-weixin')
  const pageJson = JSON.parse(fs.readFileSync(path.join(dir, 'pages/index/index.json'), 'utf8'))
  assert.ok(pageJson.usingComponents['a2ui-surface'])
  const pageBase = path.resolve(dir, 'pages/index', pageJson.usingComponents['a2ui-surface'])
  for (const ext of ['json', 'js', 'wxml', 'wxss']) assert.ok(fs.existsSync(`${pageBase}.${ext}`), `missing ${pageBase}.${ext}`)
  const nodeBase = path.join(dir, 'node-modules/@keliyxyz/uni-app-a2ui/components/a2ui-node/a2ui-node')
  const nodeJson = JSON.parse(fs.readFileSync(`${nodeBase}.json`, 'utf8'))
  assert.equal(nodeJson.usingComponents['a2ui-node'], './a2ui-node', 'recursive self-registration is required for child rendering')
  expectedChildren.forEach((name) => assert.ok(nodeJson.usingComponents[name], `WeChat node missing ${name}`))
  const visited = walkJsonRefs(dir, path.join(dir, 'pages/index/index.json'))
  assert.ok(visited.size > 20)
  const nodeMarkup = fs.readFileSync(`${nodeBase}.wxml`, 'utf8')
  assert.ok(nodeMarkup.includes('<a2ui-node'))
  assert.ok(nodeMarkup.includes('a2ui-modal'))
  const componentCss = fs.readFileSync(path.join(dir, 'node-modules/@keliyxyz/uni-app-a2ui/components/a2ui-card/a2ui-card.wxss'), 'utf8')
  assert.ok(componentCss.includes('a2ui-card-highlight'))
  assert.ok(componentCss.includes('--a2ui-color-surface'))
  const iconJs = fs.readFileSync(path.join(dir, 'node-modules/@keliyxyz/uni-app-a2ui/components/a2ui-icon/a2ui-icon.js'), 'utf8')
  assert.ok(iconJs.includes('-webkit-mask-image:url('), 'compiled WeChat icon style must keep the -webkit- prefix')
  assert.ok(!iconJs.includes('WebkitMaskImage'), 'vendor-prefixed style objects break in mini-program compilation')
  return { page: 'pages/index/index', components: Object.keys(nodeJson.usingComponents).length, jsonFiles: visited.size }
}

function verifyAlipay() {
  const dir = path.join(buildRoot, 'mp-alipay')
  const pageJson = JSON.parse(fs.readFileSync(path.join(dir, 'pages/index/index.json'), 'utf8'))
  assert.ok(pageJson.usingComponents['a2ui-surface'])
  const pageBase = path.resolve(dir, 'pages/index', pageJson.usingComponents['a2ui-surface'])
  for (const ext of ['json', 'js', 'axml', 'acss']) assert.ok(fs.existsSync(`${pageBase}.${ext}`), `missing ${pageBase}.${ext}`)
  const nodeBase = path.join(dir, 'node-modules/npm-scope-keliyxyz/uni-app-a2ui/components/a2ui-node/a2ui-node')
  const nodeJson = JSON.parse(fs.readFileSync(`${nodeBase}.json`, 'utf8'))
  assert.equal(nodeJson.usingComponents['a2ui-node'], './a2ui-node', 'recursive self-registration is required for child rendering')
  expectedChildren.forEach((name) => assert.ok(nodeJson.usingComponents[name], `Alipay node missing ${name}`))
  const visited = walkJsonRefs(dir, path.join(dir, 'pages/index/index.json'))
  assert.ok(visited.size > 20)
  const nodeMarkup = fs.readFileSync(`${nodeBase}.axml`, 'utf8')
  assert.ok(nodeMarkup.includes('<a2ui-node'))
  assert.ok(nodeMarkup.includes('a2ui-modal'))
  const componentCss = fs.readFileSync(path.join(dir, 'node-modules/npm-scope-keliyxyz/uni-app-a2ui/components/a2ui-card/a2ui-card.acss'), 'utf8')
  assert.ok(componentCss.includes('a2ui-card-highlight'))
  assert.ok(componentCss.includes('--a2ui-color-surface'))
  const iconJs = fs.readFileSync(path.join(dir, 'node-modules/npm-scope-keliyxyz/uni-app-a2ui/components/a2ui-icon/a2ui-icon.js'), 'utf8')
  assert.ok(iconJs.includes('-webkit-mask-image:url('), 'compiled Alipay icon style must keep the -webkit- prefix')
  assert.ok(!iconJs.includes('WebkitMaskImage'), 'vendor-prefixed style objects break in mini-program compilation')
  return { page: 'pages/index/index', components: Object.keys(nodeJson.usingComponents).length, jsonFiles: visited.size }
}

for (const platform of ['mp-weixin', 'mp-alipay']) {
  const available = fs.existsSync(path.join(buildRoot, platform, 'app.json'))
  test(`${platform} builds a complete recursive component graph`, { skip: available ? false : 'run the demo build first' }, () => {
    const result = platform === 'mp-weixin' ? verifyWeixin() : verifyAlipay()
    assert.equal(result.components, expectedChildren.length + 1)
    assert.ok(result.jsonFiles >= expectedChildren.length + 1)
  })
}
