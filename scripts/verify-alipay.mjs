#!/usr/bin/env node
/**
 * Real Alipay DevTools simulator smoke for the demo page.
 *
 * Uses the official minicli DOM automation against the running Alipay IDE
 * simulator: real taps, fills and screenshots (no mock runtime). The IDE must
 * be logged in and the project opened in state "Project" with the simulator
 * running (see docs/13-verification-report.md). In this environment opening the
 * project and compiling took about two minutes; do not kill the IDE early.
 *
 * Run:
 *   ALIPAY_DIST=/abs/path/to/mp-alipay SHOT_DIR=/tmp/a2ui-alipay node scripts/verify-alipay.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'

const CLI = process.env.MINICLI_PATH || '/Applications/小程序开发者工具.app/Contents/Resources/app/global-kits/minicli'
const P = process.env.ALIPAY_DIST || path.resolve('examples/demo-app/dist/build/mp-alipay')
const OUT = process.env.SHOT_DIR || 'verify-shots/alipay'
fs.mkdirSync(OUT, { recursive: true })

const log=(...a)=>fs.appendFileSync(LOG,a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ')+'\n')
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
function run(args, timeout = 30000) { return execFileSync(CLI, ['-p', P, 'simulator', ...args], { encoding: 'utf8', timeout, maxBuffer: 20 * 1024 * 1024 }).trim() }
function parseTree(region='page'){
  const text=run(['dom','tree',region]); const roots=[]; const stack=[]
  for(const raw of text.split('\n')){
    if(!/uid=\d+/.test(raw)) continue
    const indent=raw.match(/^ */)[0].length; const uid=(raw.match(/uid=(\d+)/)||[])[1]; const tag=(raw.trim().match(/^([^\s]+)/)||[])[1]||''
    const cls=(raw.match(/class="([^"]*)"/)||[])[1]||''; const aria=(raw.match(/aria-label="([^"]*)"/)||[])[1]||''
    const textPart=(raw.match(/#text uid=\d+ "(.*)"\s*$/)||[])[1]
    const node={uid,tag,cls,aria,text:textPart||'',children:[],raw,indent}
    while(stack.length&&stack[stack.length-1].indent>=indent) stack.pop()
    if(stack.length) stack[stack.length-1].children.push(node); else roots.push(node)
    stack.push(node)
  }
  return {raw:text,roots}
}
const hasClass=(n,c)=>String(n.cls||'').split(/\s+/).includes(c)
const allText=n=>(n.text?n.text+' ':'')+n.children.map(allText).join(' ')
function walk(n,fn){ fn(n); for(const c of n.children) walk(c,fn) }
function findIn(nodes,pred){ let found=null; for(const r of nodes){ if(found)break; walk(r,x=>{ if(!found&&pred(x)) found=x }) } return found }
const find=(tree,pred)=>findIn(tree.roots,pred)
function findTextBlock(tree, needle) { let best = null; for (const root of tree.roots) { walk(root, (n) => { if (hasClass(n, 'a2ui-text') && allText(n).includes(needle) && (!best || allText(n).length < allText(best).length)) best = n }) } return best }
const attr=(n,name)=>n?((n.raw.match(new RegExp(name+'="([^"]*)"'))||[])[1]||null):null
function tapUid(uid,region='page'){ return run(['dom','tap',region,'--uid',String(uid)]) }
async function tapPage(pred,desc,wait=700){ const tree=parseTree(); const n=find(tree,pred); if(!n) throw new Error('not found: '+desc); const out=tapUid(n.uid); await sleep(wait); return {uid:n.uid,out} }
async function scroll(dir,amount=300){ const out=run(['dom','scroll','page',dir,'--amount',String(amount)]); await sleep(650); return out }
function shot(name){ run(['dom','screenshot','page','--out',OUT+'/'+name]) }
function fieldInput(tree,label){ const field=find(tree,n=>hasClass(n,'a2ui-field')&&allText(n).includes(label)); if(!field)return null; let input=null; walk(field,n=>{ if(!input&&n.tag==='input') input=n }); return input }
const results={}
try {
  // reset app to a fresh state (restart reloads from scratch)
  run(['restart']); await sleep(8000)
  let tree=parseTree(); await scroll('up',5000)
  // A. themes
  results.themeJade=await tapPage(n=>hasClass(n,'demo-theme-option')&&allText(n).includes('松石青'),'jade')
  tree=parseTree(); let page=find(tree,n=>hasClass(n,'demo-page')); results.jadeStyle=(page.raw.match(/--a2ui-color-primary:\s*([^;]+)/)||[])[1]
  results.jadeActive=!!find(tree,n=>hasClass(n,'demo-theme-option')&&hasClass(n,'is-active')&&allText(n).includes('松石青'))
  await scroll('up',5000); shot('ali-jade-home.png')
  results.themeMidnight=await tapPage(n=>hasClass(n,'demo-theme-option')&&allText(n).includes('曜石黑'),'midnight')
  tree=parseTree(); page=find(tree,n=>hasClass(n,'demo-page')); results.midnightStyle=(page.raw.match(/--a2ui-color-primary:\s*([^;]+)/)||[])[1]
  await scroll('up',5000); shot('ali-midnight-home.png')
  results.themeAurora=await tapPage(n=>hasClass(n,'demo-theme-option')&&allText(n).includes('云境蓝'),'aurora')
  tree=parseTree(); page=find(tree,n=>hasClass(n,'demo-page')); results.auroraStyle=(page.raw.match(/--a2ui-color-primary:\s*([^;]+)/)||[])[1]
  await scroll('up',5000); shot('ali-aurora-home.png')
  // B. scene list
  await scroll('down',420)
  tree=parseTree(); results.scene={texts:['松间温泉','云上书房','港湾晚宴'].map(k=>({k,found:!!find(tree,n=>allText(n).includes(k))})), nodes:(tree.raw.match(/uid=\d+/g)||[]).length}
  shot('ali-scene.png')
  // C. modal
  await scroll('down',1500)
  results.modalOpen=await tapPage(n=>hasClass(n,'a2ui-button')&&attr(n,'aria-label')==='预订体验名额','book button',900)
  tree=parseTree(); const sheet=find(tree,n=>hasClass(n,'a2ui-modal-sheet')); results.modalVisible=!!sheet
  results.modalText=sheet?allText(sheet).slice(0,220):''
  shot('ali-modal.png')
  if(!sheet) throw new Error('modal did not open')
  const deep=findIn([sheet],n=>hasClass(n,'a2ui-chip')&&allText(n).includes('深度体验'))
  results.modalDeep={uid:deep.uid,out:tapUid(deep.uid)}; await sleep(700)
  tree=parseTree(); const sheet2=find(tree,n=>hasClass(n,'a2ui-modal-sheet'))
  const confirm=findIn([sheet2],n=>hasClass(n,'a2ui-button')&&attr(n,'aria-label')==='确认预订')
  results.modalConfirm={uid:confirm.uid,out:tapUid(confirm.uid)}; await sleep(1100)
  tree=parseTree(); const qs=findTextBlock(tree,'已为你保留'); results.quickStatus=qs?allText(qs).replace(/\s+/g,' ').trim():''
  shot('ali-modal-confirmed.png')
  // close modal
  tree=parseTree(); const close=find(tree,n=>hasClass(n,'a2ui-modal-close'))
  if(close){ tapUid(close.uid); await sleep(1400) }
  // D. gallery tab (retry tap if transition still settling)
  await scroll('up',5000)
  let activeGallery=false
  for(let attempt=1;attempt<=3;attempt++){
    tree=parseTree(); const tab=find(tree,n=>hasClass(n,'a2ui-tab')&&allText(n).includes('组件画廊'))
    if(!tab) throw new Error('gallery tab missing')
    tapUid(tab.uid); await sleep(1000)
    tree=parseTree(); activeGallery=!!find(tree,n=>hasClass(n,'a2ui-tab')&&hasClass(n,'is-active')&&allText(n).includes('组件画廊'))
    results.galleryAttempt=attempt
    if(activeGallery) break
    await sleep(700)
  }
  results.galleryTabActive=activeGallery
  await scroll('down',430)
  tree=parseTree(); results.galleryPanelVisible=!!find(tree,n=>hasClass(n,'a2ui-tab-panel')&&!n.raw.includes('display: none')&&allText(n).includes('输入与选择'))
  shot('ali-gallery.png')
  let input=fieldInput(tree,'你的昵称'); results.galleryFieldFound=!!input
  if(input){ results.galleryFill=run(['dom','fill','page','--uid',String(input.uid),'星野']); await sleep(700) }
  await scroll('down',280); await sleep(400)
  tree=parseTree(); const chip=find(tree,n=>hasClass(n,'a2ui-chip')&&allText(n).includes('品牌视觉'))
  results.galleryChipFound=!!chip
  if(chip){ tapUid(chip.uid); await sleep(800) }
  tree=parseTree(); const chip2=find(tree,n=>hasClass(n,'a2ui-chip')&&allText(n).includes('品牌视觉'))
  results.brandPressed=attr(chip2,'aria-pressed')
  shot('ali-gallery-filled.png')
  // E. form tab
  await scroll('up',5000)
  let activeForm=false
  for(let attempt=1;attempt<=3;attempt++){
    tree=parseTree(); const tab=find(tree,n=>hasClass(n,'a2ui-tab')&&allText(n).includes('表单校验'))
    tapUid(tab.uid); await sleep(1000)
    tree=parseTree(); activeForm=!!find(tree,n=>hasClass(n,'a2ui-tab')&&hasClass(n,'is-active')&&allText(n).includes('表单校验'))
    results.formAttempt=attempt
    if(activeForm) break
    await sleep(700)
  }
  results.formTabActive=activeForm
  await scroll('down',350)
  tree=parseTree(); results.submitInitialDisabled=attr(find(tree,n=>hasClass(n,'a2ui-button')&&attr(n,'aria-label')==='提交预约'),'aria-disabled')
  const nameInput=fieldInput(tree,'姓名'), emailInput=fieldInput(tree,'邮箱')
  results.formFieldsFound={name:!!nameInput,email:!!emailInput}
  if(nameInput){ run(['dom','fill','page','--uid',String(nameInput.uid),'林知夏']); await sleep(500) }
  if(emailInput){ run(['dom','fill','page','--uid',String(emailInput.uid),'lin@a2ui.dev']); await sleep(500) }
  // scroll down to show checkbox/submit
  await scroll('down',260)
  tree=parseTree(); const agree=find(tree,n=>attr(n,'role')==='checkbox'&&(attr(n,'aria-label')||'').includes('我同意使用以上信息'))
  results.agreeBefore=attr(agree,'aria-checked')
  if (agree) { tapUid(agree.uid); await sleep(900) }
  let agreeAfter = 'false'
  let submitAfterAgree = 'true'
  for (let poll = 0; poll < 8; poll++) {
    tree = parseTree()
    const agree2 = find(tree, (n) => attr(n, 'role') === 'checkbox' && (attr(n, 'aria-label') || '').includes('我同意使用以上信息'))
    agreeAfter = attr(agree2, 'aria-checked') || 'false'
    submitAfterAgree = attr(find(tree, (n) => hasClass(n, 'a2ui-button') && attr(n, 'aria-label') === '提交预约'), 'aria-disabled') || 'true'
    if (agreeAfter === 'true' && submitAfterAgree === 'false') break
    await sleep(400)
  }
  results.agreeAfter = agreeAfter
  results.submitAfterAgree = submitAfterAgree
  shot('ali-form-filled.png')
  const submit=find(tree,n=>hasClass(n,'a2ui-button')&&attr(n,'aria-label')==='提交预约')
  if(!submit) throw new Error('submit button not found')
  tapUid(submit.uid); await sleep(1200)
  tree=parseTree(); const bs=findTextBlock(tree,'预约已提交'); results.bookingStatus=bs?allText(bs).replace(/\s+/g,' ').trim():''
  await scroll('down',260)
  shot('ali-form-submitted.png')
  // reset
  tree=parseTree(); const reset=find(tree,n=>hasClass(n,'a2ui-button')&&attr(n,'aria-label')==='重置表单')
  if(reset){ tapUid(reset.uid); await sleep(1000) }
  tree=parseTree(); const resetMsg=findTextBlock(tree,'表单已重置'); const submit2=find(tree,n=>hasClass(n,'a2ui-button')&&attr(n,'aria-label')==='提交预约')
  results.afterReset={resetMsg:resetMsg?allText(resetMsg).replace(/\s+/g,' ').trim():null,submitDisabled:attr(submit2,'aria-disabled')}
  assert.equal(results.jadeStyle, '#0f766e')
  assert.equal(results.jadeActive, true)
  assert.equal(results.midnightStyle, '#8aa7ff')
  assert.equal(results.auroraStyle, '#2563eb')
  for (const item of results.scene.texts) assert.equal(item.found, true)
  assert.equal(results.modalVisible, true)
  assert.ok(results.quickStatus.includes('2026-12-29 15:00') && results.quickStatus.includes('深度体验名额'))
  assert.equal(results.galleryTabActive, true)
  assert.equal(results.galleryPanelVisible, true)
  assert.equal(results.galleryFieldFound, true)
  assert.equal(results.galleryChipFound, true)
  assert.equal(results.brandPressed, 'true')
  assert.equal(results.formTabActive, true)
  assert.equal(results.submitInitialDisabled, 'true')
  assert.equal(results.agreeBefore, 'false')
  assert.equal(results.agreeAfter, 'true')
  assert.equal(results.submitAfterAgree, 'false')
  assert.ok(results.bookingStatus.includes('预约已提交'))
  assert.ok(results.bookingStatus.includes('林知夏') && results.bookingStatus.includes('lin@a2ui.dev') && results.bookingStatus.includes('2026-12-28 14:30'))
  assert.equal(results.afterReset.submitDisabled, 'true')
  assert.ok(results.afterReset.resetMsg.includes('表单已重置'))
  results.ok = true
  fs.writeFileSync(path.join(OUT, 'ali-results.json'), JSON.stringify({ ok: true, results }, null, 2))
  console.log(JSON.stringify({ ok: true, results }, null, 2))
} catch (error) {
  results.error = String(error).slice(0, 500)
  console.error('ERR', results.error)
  console.error('PARTIAL', JSON.stringify(results))
  process.exitCode = 1
}
