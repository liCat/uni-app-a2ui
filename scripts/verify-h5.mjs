#!/usr/bin/env node
/**
 * Headless-Chrome interaction smoke for the H5 showcase.
 *
 * Prerequisites:
 *   cd examples/demo-app && npm run build:h5
 *   python3 -m http.server 8765 --bind 127.0.0.1 --directory examples/demo-app/dist/build/h5
 *   npm i --no-save puppeteer-core      # in the repository root or a temp dir
 *
 * Run:
 *   H5_URL=http://127.0.0.1:8765/#/ node scripts/verify-h5.mjs
 *
 * Optional:
 *   CHROME_PATH=/Applications/Google Chrome.app/Contents/MacOS/Google Chrome
 *   SHOT_DIR=/tmp/a2ui-shots
 */
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'

const URL = process.env.H5_URL || 'http://127.0.0.1:8765/#/'
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const SHOT_DIR = process.env.SHOT_DIR || 'verify-shots'
fs.mkdirSync(SHOT_DIR, { recursive: true })

const sleep = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms))
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-gpu'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })

const consoleIssues = []
const failedRequests = []
const isUniShadowPreload = (url) => String(url || '').includes('cdn.dcloud.net.cn/img/shadow-grey.png')
page.on('console', (message) => {
  const location = typeof message.location === 'function' ? message.location() : null
  if (location && isUniShadowPreload(location.url)) return
  if (message.type() === 'error' || message.type() === 'warning') consoleIssues.push(`[${message.type()}] ${message.text()}`)
})
page.on('pageerror', (error) => consoleIssues.push(`[pageerror] ${String(error)}`))
page.on('requestfailed', (request) => {
  // uni-app H5 runtime preloads a DCloud CDN shadow image after 3s; offline /
  // restricted networks make that optional cosmetic request fail. It is not
  // part of the demo or the component library.
  if (isUniShadowPreload(request.url())) return
  failedRequests.push(`${request.url()} ${request.failure()?.errorText}`)
})

async function clickVisible(selector, text) {
  const clicked = await page.evaluate((selector, text) => {
    const normalize = (value) => (value || '').replace(/\s+/g, ' ').trim()
    const elements = [...document.querySelectorAll(selector)].filter((element) => element.getClientRects().length > 0)
    const target = elements.find((element) => normalize(element.innerText) === text)
    if (!target) return false
    target.click()
    return true
  }, selector, text)
  assert.ok(clicked, `Expected a visible ${selector} with text "${text}"`)
  await sleep()
}

async function fillField(label, value) {
  const focused = await page.evaluate((label) => {
    const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim()
    const field = [...document.querySelectorAll('.a2ui-field')]
      .filter((element) => element.getClientRects().length > 0)
      .find((element) => normalize(element.innerText).includes(label))
    const input = field?.querySelector('input, textarea')
    if (!input) return false
    input.focus()
    return true
  }, label)
  assert.ok(focused, `Expected a visible field "${label}"`)
  await page.keyboard.type(value)
  await sleep()
}

async function textOfVisible(selector, needle) {
  return page.evaluate((selector, needle) => {
    const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim()
    return [...document.querySelectorAll(selector)]
      .filter((element) => element.getClientRects().length > 0)
      .map((element) => normalize(element.innerText))
      .find((text) => text.includes(needle)) || ''
  }, selector, needle)
}

const results = {}
try {
  await page.goto(URL, { waitUntil: 'networkidle0', timeout: 30000 })
  await sleep(900)

  const layout = await page.evaluate(() => ({ innerWidth: innerWidth, scrollWidth: document.documentElement.scrollWidth }))
  assert.equal(layout.scrollWidth, layout.innerWidth, 'H5 page should not overflow horizontally')

  // Theme tokens -> host page + surface data model
  await page.evaluate(() => document.querySelectorAll('.demo-theme-option')[1].click())
  await sleep(450)
  results.jadeBackground = await page.evaluate(() => getComputedStyle(document.querySelector('.demo-page')).backgroundColor)
  assert.equal(results.jadeBackground, 'rgb(241, 247, 244)')
  assert.ok((await page.evaluate(() => document.body.innerText)).includes('松石青'))

  await page.evaluate(() => window.scrollTo(0, 0))
  await page.evaluate(() => document.querySelectorAll('.demo-theme-option')[2].click())
  await sleep(500)
  results.midnightBackground = await page.evaluate(() => getComputedStyle(document.querySelector('.demo-page')).backgroundColor)
  results.midnightCard = await page.evaluate(() => getComputedStyle(document.querySelector('.a2ui-card')).backgroundColor)
  assert.equal(results.midnightBackground, 'rgb(10, 17, 32)')
  assert.equal(results.midnightCard, 'rgb(18, 28, 48)')
  await page.screenshot({ path: path.join(SHOT_DIR, 'h5-midnight-home.png') })

  await page.evaluate(() => document.querySelectorAll('.demo-theme-option')[0].click())
  await sleep(450)
  await page.screenshot({ path: path.join(SHOT_DIR, 'h5-aurora-home.png') })

  // Scene: Modal -> ChoicePicker -> action -> mock agent -> status; wishlist action
  await clickVisible('.a2ui-button', '预订体验名额')
  await sleep(350)
  assert.equal(await page.evaluate(() => !!document.querySelector('.a2ui-modal-sheet')), true, 'Modal should open')
  await page.screenshot({ path: path.join(SHOT_DIR, 'h5-booking-modal.png') })
  await clickVisible('.a2ui-chip', '深度体验')
  await clickVisible('.a2ui-modal-sheet .a2ui-button', '确认预订')
  await sleep(300)
  results.quickStatus = await page.evaluate(() => document.querySelector('.a2ui-modal-sheet')?.innerText.replace(/\s+/g, ' ').match(/已为你保留[^。]*。/)?.[0] || '')
  assert.ok(results.quickStatus.includes('2026-12-29 15:00') && results.quickStatus.includes('深度体验名额'))
  await page.evaluate(() => document.querySelector('.a2ui-modal-close')?.click())
  await sleep(300)
  await clickVisible('.a2ui-button', '收藏这份清单')
  await sleep(250)
  results.wishlistNotify = await textOfVisible('.a2ui-text', '已将这份清单加入心愿单')
  assert.ok(results.wishlistNotify.includes('当前主题：云境蓝'))

  // Gallery: TextField binding, filterable ChoicePicker chip
  await clickVisible('.a2ui-tab', '组件画廊')
  await sleep(350)
  await fillField('你的昵称', '星野')
  results.nickname = await page.evaluate(() => {
    const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim()
    const field = [...document.querySelectorAll('.a2ui-field')].find((element) => normalize(element.innerText).includes('你的昵称'))
    return field?.querySelector('input')?.value || ''
  })
  assert.equal(results.nickname, '星野')
  const brandPressed = await page.evaluate(() => {
    const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim()
    const chips = [...document.querySelectorAll('.a2ui-chip')].filter((element) => element.getClientRects().length > 0)
    const target = chips.find((element) => normalize(element.innerText) === '品牌视觉')
    target?.click()
    return target?.getAttribute('aria-pressed') || null
  })
  await sleep(300)
  results.brandChip = await page.evaluate(() => {
    const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim()
    return [...document.querySelectorAll('.a2ui-chip')].find((element) => normalize(element.innerText) === '品牌视觉')?.getAttribute('aria-pressed')
  })
  assert.equal(results.brandChip, 'true')
  assert.equal(brandPressed, 'false')

  await page.evaluate(() => document.querySelector('.a2ui-tabs')?.scrollIntoView({ block: 'start' }))
  await sleep(300)
  await page.screenshot({ path: path.join(SHOT_DIR, 'h5-gallery-typography.png') })
  await page.evaluate(() => window.scrollBy(0, 720))
  await sleep(250)
  await page.screenshot({ path: path.join(SHOT_DIR, 'h5-gallery-inputs.png') })
  await page.evaluate(() => {
    const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim()
    const title = [...document.querySelectorAll('.a2ui-text')].find((element) => normalize(element.innerText) === '媒体与分隔')
    title?.scrollIntoView({ block: 'start' })
    window.scrollBy(0, -110)
  })
  await sleep(350)
  await page.screenshot({ path: path.join(SHOT_DIR, 'h5-gallery-media.png') })
  await page.evaluate(() => {
    const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim()
    const title = [...document.querySelectorAll('.a2ui-text')].find((element) => normalize(element.innerText) === '全部 18 个 Basic Catalog 组件')
    title?.scrollIntoView({ block: 'start' })
    window.scrollBy(0, -110)
  })
  await sleep(350)
  await page.screenshot({ path: path.join(SHOT_DIR, 'h5-catalog-matrix.png') })

  // Form: checks gate the action, mock agent updates status, reset restores defaults
  await page.evaluate(() => window.scrollTo(0, 0))
  await sleep(250)
  await clickVisible('.a2ui-tab', '表单校验')
  await sleep(400)
  await page.evaluate(() => document.querySelector('.a2ui-tabs')?.scrollIntoView({ block: 'start' }))
  await sleep(250)
  results.submitDisabledBefore = await page.evaluate(() => {
    const button = [...document.querySelectorAll('.a2ui-button')].filter((element) => element.getClientRects().length > 0).find((element) => element.innerText.includes('提交预约'))
    return button?.getAttribute('aria-disabled')
  })
  assert.equal(results.submitDisabledBefore, 'true')
  await fillField('姓名', '林知夏')
  await fillField('邮箱', 'lin@a2ui.dev')
  await page.evaluate(() => {
    const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim()
    const row = [...document.querySelectorAll('.a2ui-check-row')].filter((element) => element.getClientRects().length > 0).find((element) => normalize(element.innerText).includes('我同意使用以上信息'))
    row?.click()
  })
  await sleep(350)
  results.submitDisabledAfter = await page.evaluate(() => {
    const button = [...document.querySelectorAll('.a2ui-button')].filter((element) => element.getClientRects().length > 0).find((element) => element.innerText.includes('提交预约'))
    return button?.getAttribute('aria-disabled')
  })
  assert.equal(results.submitDisabledAfter, 'false')
  await clickVisible('.a2ui-button', '提交预约')
  await sleep(450)
  results.bookingStatus = await textOfVisible('.a2ui-text', '预约已提交')
  assert.ok(results.bookingStatus.includes('林知夏') && results.bookingStatus.includes('lin@a2ui.dev') && results.bookingStatus.includes('标准体验名额'))
  await page.evaluate(() => {
    const button = [...document.querySelectorAll('.a2ui-button')].filter((element) => element.getClientRects().length > 0).find((element) => element.innerText.includes('提交预约'))
    button?.scrollIntoView({ block: 'center' })
  })
  await sleep(300)
  await page.screenshot({ path: path.join(SHOT_DIR, 'h5-form-submitted.png') })
  await clickVisible('.a2ui-button', '重置表单')
  await sleep(400)
  const reset = await page.evaluate(() => {
    const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim()
    const fields = [...document.querySelectorAll('.a2ui-field')].filter((element) => element.getClientRects().length > 0).filter((element) => ['姓名', '邮箱'].some((label) => normalize(element.innerText).startsWith(label)))
    return {
      values: fields.map((field) => field.querySelector('input')?.value),
      resetMessage: document.body.innerText.includes('表单已重置'),
      submitDisabled: [...document.querySelectorAll('.a2ui-button')].filter((element) => element.getClientRects().length > 0).find((element) => element.innerText.includes('提交预约'))?.getAttribute('aria-disabled')
    }
  })
  assert.deepEqual(reset.values, ['', ''])
  assert.equal(reset.resetMessage, true)
  assert.equal(reset.submitDisabled, 'true')
  results.afterReset = reset

  assert.deepEqual(consoleIssues, [], 'No console errors/warnings expected')
  assert.deepEqual(failedRequests, [], 'No failed network requests expected')
  console.log(JSON.stringify({ ok: true, url: URL, layout, results, consoleIssues, failedRequests, screenshots: SHOT_DIR }, null, 2))
} finally {
  await browser.close()
}
