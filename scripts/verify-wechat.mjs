#!/usr/bin/env node
/**
 * Real WeChat DevTools simulator smoke for the demo page.
 *
 * The WeChat DevTools DOM automation APIs (`page.$`) time out on the compiled
 * uni-app page in the tested DevTools version, so this script drives the real
 * page through its compiled event handlers in the app-service context, then
 * captures simulator screenshots. It exercises the real WeChat runtime,
 * component tree, data bindings, mock agent and theme CSS variables.
 *
 * Prerequisites:
 *   - WeChat DevTools is logged in (even touristappid needs a login session
 *     in current DevTools releases).
 *   - The demo has been opened in DevTools and automation is enabled on a port
 *     (the verification runs used `cli auto --project <dist> --auto-port 9421`).
 *   - `npm i --no-save miniprogram-automator` (run from repo root or a temp dir
 *     and adjust NODE_PATH / run from that directory).
 *
 * Run:
 *   WECHAT_AUTO_PORT=9421 SHOT_DIR=/tmp/a2ui-wechat-shots node scripts/verify-wechat.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import automator from 'miniprogram-automator'

const PORT = process.env.WECHAT_AUTO_PORT || '9421'
const SHOT_DIR = process.env.SHOT_DIR || 'verify-shots/wechat'
fs.mkdirSync(SHOT_DIR, { recursive: true })
const shot = (name) => path.join(SHOT_DIR, name)
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const timeout = (promise, ms, label) =>
  Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error(`timeout: ${label}`)), ms))])
const results = {}

const mp = await timeout(automator.connect({ wsEndpoint: `ws://127.0.0.1:${PORT}` }), 7000, 'connect')
console.log(`connected to ws://127.0.0.1:${PORT}`)

try {
  // Fresh page so the run is deterministic even if the simulator was used before.
  await timeout(mp.reLaunch('/pages/index/index'), 15000, 'reLaunch')
  await sleep(4500)

  // A. Theme Token switching: page wrapper CSS vars + surface data model text.
  await mp.evaluate(function () {
    const page = getCurrentPages()[0]
    const item = page.data.a.find((entry) => entry.e === 'jade')
    page.$vm.$scope[item.h]({})
  })
  await sleep(600)
  results.themeJadeAfter = await mp.evaluate(function () {
    const page = getCurrentPages()[0]
    const vm = page.$vm
    const style = Object.values(page.data).find((value) => typeof value === 'string' && value.includes('--a2ui-color-primary')) || ''
    const out = { styleHead: String(style).slice(0, 64), active: page.data.a.map((entry) => [entry.e, entry.f]), themeNameTexts: 0 }
    function walk(node) {
      if (!node) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-text' && JSON.stringify(node.$scope.data || {}).includes('松石青')) out.themeNameTexts += 1
      ;(node.$children || []).forEach(walk)
    }
    walk(vm)
    return out
  })
  await mp.screenshot({ path: shot('wechat-jade-home.png') })

  await mp.evaluate(function () {
    const page = getCurrentPages()[0]
    const item = page.data.a.find((entry) => entry.e === 'midnight')
    page.$vm.$scope[item.h]({})
  })
  await sleep(600)
  await mp.pageScrollTo(0)
  await sleep(250)
  results.themeMidnight = await mp.evaluate(function () {
    const page = getCurrentPages()[0]
    const style = Object.values(page.data).find((value) => typeof value === 'string' && value.includes('--a2ui-color-primary')) || ''
    return { styleHead: String(style).slice(0, 64), active: page.data.a.map((entry) => [entry.e, entry.f]) }
  })
  await mp.screenshot({ path: shot('wechat-midnight-home.png') })

  await mp.evaluate(function () {
    const page = getCurrentPages()[0]
    const item = page.data.a.find((entry) => entry.e === 'aurora')
    page.$vm.$scope[item.h]({})
  })
  await sleep(600)
  await mp.pageScrollTo(0)
  await sleep(250)
  await mp.screenshot({ path: shot('wechat-aurora-home.png') })

  // B. Scene tab: recursive nodes, template list, icon mask, card layout.
  await mp.pageScrollTo(650)
  await sleep(350)
  results.scene = await mp.evaluate(function () {
    const vm = getCurrentPages()[0].$vm
    const hits = []
    const counts = {}
    function walk(node) {
      if (!node) return
      const options = node.$options || {}
      const name = options.name || options.__name || ''
      counts[name] = (counts[name] || 0) + 1
      if (name === 'a2ui-text') {
        const data = JSON.stringify(node.$scope.data || {})
        for (const keyword of ['主题 Token', '松间温泉', '云上书房', '港湾晚宴']) {
          if (data.includes(keyword) && !hits.includes(keyword)) hits.push(keyword)
        }
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(vm)
    return { hits, counts }
  })
  await mp.screenshot({ path: shot('wechat-scene.png') })

  // C. Modal: open -> ChoicePicker -> confirm action -> mock agent -> status.
  results.modalOpen = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let modal = null
    function walk(node) {
      if (!node || modal) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-modal') {
        modal = node
        return
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    if (!modal) return { error: 'no modal' }
    const data = modal.$scope.data
    modal.$scope[data.a]({ type: 'tap', target: {}, currentTarget: {} })
    return { handler: data.a }
  })
  await sleep(700)
  results.modalState = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let modal = null
    function walk(node) {
      if (!node || modal) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-modal') {
        modal = node
        return
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    return { open: modal ? modal.$scope.data.b : null }
  })
  await mp.screenshot({ path: shot('wechat-modal.png') })

  results.modalPick = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let count = 0
    function walk(node) {
      if (!node) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-choice-picker') {
        const data = node.$scope.data || {}
        if (data.a === '体验方案' && Array.isArray(data.h)) {
          const option = data.h.find((entry) => entry.a === '深度体验')
          if (option && node.$scope[option.e]) {
            node.$scope[option.e]({ type: 'tap', target: {}, currentTarget: {} })
            count += 1
          }
        }
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    return { selectedPickers: count }
  })
  await sleep(600)
  results.modalConfirm = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let button = null
    function walk(node) {
      if (!node || button) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-button') {
        const data = node.$scope.data || {}
        if (data.d === '确认预订') {
          button = node
          return
        }
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    if (!button) return { error: 'no confirm button' }
    const data = button.$scope.data
    button.$scope[data.l]({ type: 'tap', target: {}, currentTarget: {} })
    return { label: data.d }
  })
  await sleep(900)
  results.quickStatus = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let hit = ''
    function textOf(node) {
      const data = node.$scope.data || {}
      const blocks = Array.isArray(data.a) ? data.a : []
      return blocks.map((block) => (block.c || []).map((segment) => segment.a || '').join('')).join('')
    }
    function walk(node) {
      if (!node) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-text') {
        const text = textOf(node)
        if (text.includes('已为你保留')) hit = text
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    return hit
  })
  await mp.screenshot({ path: shot('wechat-modal-confirmed.png') })

  // D. Fresh page then gallery tab: TextField binding + filterable ChoicePicker.
  await timeout(mp.reLaunch('/pages/index/index'), 15000, 'reLaunch2')
  await sleep(4500)
  results.tabsGallery = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let tabs = null
    function walk(node) {
      if (!node || tabs) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-tabs') {
        tabs = node
        return
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    if (!tabs) return { error: 'no tabs' }
    const item = (tabs.$scope.data.a || []).find((entry) => entry.a === '组件画廊')
    tabs.$scope[item.e]({ type: 'tap', target: {}, currentTarget: {} })
    return { picked: item.a, handler: item.e }
  })
  await sleep(600)
  await mp.pageScrollTo(950)
  await sleep(400)
  results.galleryInput = await mp.evaluate(function (value) {
    const root = getCurrentPages()[0].$vm
    let field = null
    function walk(node) {
      if (!node || field) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-text-field') {
        const data = node.$scope.data || {}
        if (data.a === '你的昵称') {
          field = node
          return
        }
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    if (!field) return { error: 'no field' }
    const data = field.$scope.data
    field.$scope[data.o]({ type: 'input', detail: { value } })
    return { handler: data.o, label: data.a }
  }, '星野')
  await sleep(500)
  results.galleryInputAfter = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let out = null
    function walk(node) {
      if (!node || out) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-text-field') {
        const data = node.$scope.data || {}
        if (data.a === '你的昵称') {
          out = { value: data.j }
          return
        }
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    return out
  })
  results.galleryPick = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let picker = null
    function walk(node) {
      if (!node || picker) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-choice-picker') {
        const data = node.$scope.data || {}
        if (data.a === '感兴趣的方向') {
          picker = node
          return
        }
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    if (!picker) return { error: 'no picker' }
    const data = picker.$scope.data
    const option = (data.h || []).find((entry) => entry.a === '品牌视觉')
    picker.$scope[option.e]({ type: 'tap', target: {}, currentTarget: {} })
    return { label: option.a, handler: option.e }
  })
  await sleep(500)
  results.galleryPickAfter = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let out = null
    function walk(node) {
      if (!node || out) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-choice-picker') {
        const data = node.$scope.data || {}
        if (data.a === '感兴趣的方向') {
          out = (data.h || []).map((entry) => [entry.a, entry.d])
          return
        }
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    return out
  })
  await mp.screenshot({ path: shot('wechat-gallery.png') })

  // E. Form tab: inputs, DateTimeInput, Slider, CheckBox, action, reset.
  results.tabsForm = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let tabs = null
    function walk(node) {
      if (!node || tabs) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-tabs') {
        tabs = node
        return
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    const item = (tabs.$scope.data.a || []).find((entry) => entry.a === '表单校验')
    tabs.$scope[item.e]({ type: 'tap', target: {}, currentTarget: {} })
    return { picked: item.a }
  })
  await sleep(600)
  results.formName = await mp.evaluate(function (value) {
    const root = getCurrentPages()[0].$vm
    let field = null
    function walk(node) {
      if (!node || field) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-text-field') {
        const data = node.$scope.data || {}
        if (data.a === '姓名') {
          field = node
          return
        }
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    const data = field.$scope.data
    field.$scope[data.o]({ type: 'input', detail: { value } })
    return { label: data.a }
  }, '林知夏')
  await sleep(350)
  results.formEmail = await mp.evaluate(function (value) {
    const root = getCurrentPages()[0].$vm
    let field = null
    function walk(node) {
      if (!node || field) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-text-field') {
        const data = node.$scope.data || {}
        if (data.a === '邮箱') {
          field = node
          return
        }
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    const data = field.$scope.data
    field.$scope[data.o]({ type: 'input', detail: { value } })
    return { label: data.a }
  }, 'lin@a2ui.dev')
  await sleep(350)
  results.formDate = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let field = null
    function walk(node) {
      if (!node || field) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-date-time-input') {
        const data = node.$scope.data || {}
        if (data.a === '到访日期与时间' && String(data.e || '').startsWith('2026-12-28')) {
          field = node
          return
        }
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    const data = field.$scope.data
    field.$scope[data.j]({ type: 'change', detail: { value: '2026-12-30' } })
    return { before: data.e, handler: data.j }
  })
  await sleep(400)
  results.formDateAfter = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let out = null
    function walk(node) {
      if (!node || out) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-date-time-input') {
        const data = node.$scope.data || {}
        if (data.a === '到访日期与时间' && String(data.e || '').startsWith('2026-12-30')) {
          out = { date: data.e, display: data.g }
          return
        }
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    return out
  })
  results.formSlider = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let field = null
    function walk(node) {
      if (!node || field) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-slider') {
        const data = node.$scope.data || {}
        if (data.a === '预算（元）') {
          field = node
          return
        }
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    const data = field.$scope.data
    field.$scope[data.m]({ type: 'change', detail: { value: 3000 } })
    return { before: data.d, handler: data.m }
  })
  await sleep(400)
  results.formSliderAfter = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let out = null
    function walk(node) {
      if (!node || out) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-slider') {
        const data = node.$scope.data || {}
        if (data.a === '预算（元）') {
          out = { value: data.d }
          return
        }
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    return out
  })
  results.formAgree = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let box = null
    function walk(node) {
      if (!node || box) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-check-box') {
        const data = node.$scope.data || {}
        if (String(data.c || '').includes('我同意使用以上信息')) {
          box = node
          return
        }
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    const data = box.$scope.data
    box.$scope[data.f]({ type: 'tap', target: {}, currentTarget: {} })
    return { before: { checked: data.b, aria: data.d }, label: data.c }
  })
  await sleep(500)
  results.submitBefore = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let button = null
    const fields = []
    function walk(node) {
      if (!node) return
      const options = node.$options || {}
      const name = options.name || options.__name || ''
      const data = (node.$scope && node.$scope.data) || {}
      if (name === 'a2ui-text-field') fields.push([data.a, data.j])
      if (name === 'a2ui-button' && data.d === '提交预约') button = node
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    return { disabled: button ? button.$scope.data.k : null, fields }
  })
  await mp.pageScrollTo(2500)
  await sleep(350)
  await mp.screenshot({ path: shot('wechat-form-filled.png') })
  results.formSubmit = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let button = null
    function walk(node) {
      if (!node || button) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-button') {
        const data = node.$scope.data || {}
        if (data.d === '提交预约') {
          button = node
          return
        }
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    const data = button.$scope.data
    button.$scope[data.l]({ type: 'tap', target: {}, currentTarget: {} })
    return { disabled: data.k, handler: data.l }
  })
  await sleep(900)
  results.bookingStatus = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let hit = ''
    function textOf(node) {
      const data = node.$scope.data || {}
      const blocks = Array.isArray(data.a) ? data.a : []
      return blocks.map((block) => (block.c || []).map((segment) => segment.a || '').join('')).join('')
    }
    function walk(node) {
      if (!node) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-text') {
        const text = textOf(node)
        if (text.includes('预约已提交')) hit = text
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    return hit
  })
  await mp.pageScrollTo(2700)
  await sleep(300)
  await mp.screenshot({ path: shot('wechat-form-submitted.png') })
  results.formReset = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    let button = null
    function walk(node) {
      if (!node || button) return
      const options = node.$options || {}
      if ((options.name || options.__name) === 'a2ui-button') {
        const data = node.$scope.data || {}
        if (data.d === '重置表单') {
          button = node
          return
        }
      }
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    const data = button.$scope.data
    button.$scope[data.l]({ type: 'tap', target: {}, currentTarget: {} })
    return { label: data.d }
  })
  await sleep(900)
  results.afterReset = await mp.evaluate(function () {
    const root = getCurrentPages()[0].$vm
    const fields = {}
    const buttons = {}
    let resetMsg = false
    function walk(node) {
      if (!node) return
      const options = node.$options || {}
      const name = options.name || options.__name || ''
      const data = (node.$scope && node.$scope.data) || {}
      if (name === 'a2ui-text-field') fields[data.a] = data.j
      if (name === 'a2ui-button') buttons[data.d] = data.k
      if (name === 'a2ui-text' && JSON.stringify(data).includes('表单已重置')) resetMsg = true
      ;(node.$children || []).forEach(walk)
    }
    walk(root)
    return { name: fields['姓名'], email: fields['邮箱'], submitDisabled: buttons['提交预约'], resetMsg }
  })

  // Assertions: real runtime behavior, not just screenshots.
  assert.equal(results.themeJadeAfter.active[1][1], 1)
  assert.ok(results.themeJadeAfter.styleHead.includes('#0f766e'))
  assert.equal(results.themeJadeAfter.themeNameTexts, 1)
  assert.ok(results.themeMidnight.styleHead.includes('#8aa7ff'))
  assert.equal(results.themeMidnight.active[2][1], 1)
  for (const keyword of ['松间温泉', '云上书房', '港湾晚宴']) assert.ok(results.scene.hits.includes(keyword))
  assert.equal(results.modalState.open, true)
  assert.ok(results.quickStatus.includes('2026-12-29 15:00') && results.quickStatus.includes('深度体验名额'))
  assert.equal(results.galleryInputAfter.value, '星野')
  assert.equal(results.galleryPickAfter.find((entry) => entry[0] === '品牌视觉')[1], 'true')
  assert.equal(results.formDateAfter.date, '2026-12-30')
  assert.equal(results.formSliderAfter.value, 3000)
  assert.equal(results.submitBefore.disabled, 'false')
  assert.equal(results.formSubmit.disabled, 'false')
  assert.ok(results.bookingStatus.includes('林知夏') && results.bookingStatus.includes('lin@a2ui.dev') && results.bookingStatus.includes('2026-12-30 14:30'))
  assert.equal(results.afterReset.name, '')
  assert.equal(results.afterReset.email, '')
  assert.equal(results.afterReset.submitDisabled, 'true')
  assert.equal(results.afterReset.resetMsg, true)

  fs.writeFileSync(shot('wechat-results.json'), JSON.stringify({ ok: true, results }, null, 2))
  console.log(JSON.stringify({ ok: true, results }, null, 2))
} finally {
  await mp.disconnect().catch(() => {})
}
