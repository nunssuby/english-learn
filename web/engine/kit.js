import {readingResult} from './adaptive.js'
import { VISITORS, teacher, pic, icon, coin, items as DECO, svgUrl } from '../art/art.js'
import * as A from './audio.js'
import { listen } from './mic.js'
import { sleep, setPaused, isPaused, running } from './clock.js'
import { later, api, saved, hear, saveDrawing, drawingUrl } from './api.js'
import { start, next } from './ladder.js'
import { draw } from './draw.js'

export const $ = (s, r = document) => r.querySelector(s)
export const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild }
const FAST = A.FAST, WEAR = ['glasses', 'ribbon', 'crown', 'wand', 'flower', 'bag']

// again: 이미 마친 회차를 다시 하는 중. 그림과 목소리는 남기고, 처음 했을 때의 기록은 바꾸지 않는다.
export function makeKit({ day, lines, state, pet, skipper = false, again = false }) {
  const app = $('#app')
  app.innerHTML = `<section class="scene"><div class="sign" hidden></div><div class="window"><div class="visitor"></div></div>
    <div class="unicorn away"><img alt="${pet.name}" src="${svgUrl(pet.art)}"></div><div class="nametag" hidden></div>
    <div class="say uni" hidden></div><button class="say sam" hidden aria-label="손님 말 다시 듣기"></button>
    <div class="hud"><div class="purse" aria-label="코인"><i>${coin}</i><span></span></div><button class="round" data-pause aria-label="잠깐 쉬기">${icon.pause}</button></div></section>
    <section class="counter"><div class="who">${teacher}</div><p aria-live="polite"></p><button class="round" data-again aria-label="다시 듣기">${icon.ear}</button><div class="path" aria-hidden="true">${'<b></b>'.repeat(5)}</div></section>
    <section class="tray"></section>`
  const el = { tray: $('.tray'), uni: $('.unicorn'), sam: $('.visitor'), samSay: $('.say.sam'), uniSay: $('.say.uni'), text: $('.counter p'), who: $('.counter .who'), coins: $('.purse span') }
  const pics = { ...pic, ...pet.pic }
  const k = { el, day, lines, state, pet, pic: pics, icon, A, sfx: A.sfx, hand: false, listening: false }
  const text = key => lines[key]?.[1] ?? ''

  // wide: 이야기를 볼 때, tall: 아래 자리가 많이 필요할 때
  k.view = v => app.className = v || ''
  k.sleep = ms => sleep(FAST ? Math.min(ms, 60) : ms)
  k.setCoins = n => { state.coins = n; el.coins.textContent = n }
  k.setCoins(state.coins)
  k.corner = n => document.querySelectorAll('.path b').forEach((b, i) => b.className = i < n ? 'on' : i === n ? 'now' : '')

  // 말하기. t 선생님, u 동물 친구, s 손님, e 영어 본보기
  let last = [], flow = 0, talking = 0, repeat = false
  const speak = async (key, who, opt) => {
    talking++; if (who) { who.talks = (who.talks || 0) + 1; who.classList.add('talk') }
    let whole; do { repeat = false; whole = await A.play(key, opt) } while (repeat)
    talking--; if (who && !--who.talks) who.classList.remove('talk')
    return whole
  }
  const voice = {
    async t(key) { el.text.textContent = text(key); el.uniSay.hidden = true; const w = await speak(key, el.who); await k.sleep(w ? 120 : 0); return w },
    async u(key) { el.uniSay.textContent = text(key); el.uniSay.hidden = false; const w = await speak(key, el.uni); await k.sleep(w ? 260 : 0); if (el.uniSay.textContent === text(key)) el.uniSay.hidden = true; return w },
    async s(key, { show = false } = {}) {
      el.samSay.innerHTML = show ? '' : `<span style="display:block;width:54px;height:54px">${icon.ear}</span>`
      if (show) el.samSay.textContent = text(key)
      el.samSay.hidden = false; el.samSay.onclick = () => { if (k.listening) return; if (talking) { repeat = true; A.hush() } else speak(key, el.sam) }
      const w = await speak(key, el.sam); await k.sleep(w ? 200 : 0); return w
    },
    async e(key, opt) { const w = await speak(key, null, opt); await k.sleep(w ? 120 : 0); return w },
  }
  for (const c of 'tuse') k[c] = (key, opt) => { flow++; last = [[key, opt]]; return voice[c](key, opt) }
  // 여러 말을 이어서 한다. 기다리지 않고 쓰면, 아이가 먼저 누르는 순간 멈춘다.
  // keys: '대사', ['대사', 옵션], 쉬는 시간(숫자), 함수
  k.tell = async (keys = []) => {
    if (!keys.length) return
    const me = ++flow; last = keys; talking++
    for (const x of keys) {
      if (me !== flow) break
      if (typeof x === 'number') await k.sleep(x)
      else if (typeof x === 'function') await x()
      else { const [key, opt] = [x].flat(); await voice[key[0]](key, opt) }
    }
    talking--
  }
  k.quiet = () => { flow++; A.hush() }
  k.samQuiet = () => el.samSay.hidden = true
  $('[data-again]').onclick = () => { if (k.listening) return; if (talking) { repeat = true; A.hush() } else k.tell(last) }
  if (skipper) el.text.onclick = () => A.hush()
  // 이야기를 듣는 동안에도 만지면 반응한다.
  el.uni.onpointerdown = () => { if (k.listening) return; A.sfx.tap(); el.uni.animate([{ scale: 1 }, { scale: '1.07 .94' }, { scale: '.97 1.06' }, { scale: 1 }], 320) }

  // 아래쪽 탁자. 나오자마자 눌린 것은 앞 화면을 두 번 누른 것으로 보고 넘긴다.
  const fresh = f => { const born = performance.now(); return (...a) => { if (FAST || performance.now() - born > 220) f(...a) } }
  k.clear = () => { el.tray.replaceChildren(); return el.tray }
  k.button = async (label, cls = '') => { const b = h(`<button class="btn ${cls}"></button>`); b.textContent = label; el.tray.append(b); await new Promise(r => b.onclick = fresh(r)); k.quiet() }
  k.buttons = opts => new Promise(ok => {
    const box = h('<div class="col"></div>')
    for (const [v, label, cls] of opts) { const b = h(`<button class="btn ${cls || ''}"></button>`); b.textContent = label; b.onclick = fresh(() => { k.quiet(); box.remove(); ok(v) }); box.append(b) }
    el.tray.append(box)
  })
  k.cards = (list, { onTap } = {}) => {
    k.view()
    const box = h('<div class="cards"></div>')
    for (const c of list) {
      const b = h(`<button class="card ${c.cls || ''} ${c.cap ? 'cap' : ''}" aria-label="${c.cap || c.label || '그림 카드'}">${c.html ?? pics[c.pic]}${c.cap ? `<span>${c.cap}</span>` : ''}</button>`)
      b.onclick = fresh(() => onTap?.(c, b)); box.append(b); c.el = b
    }
    el.tray.append(box); return box
  }
  // 맞고 틀림이 없는 고르기
  k.pick = async (list, say) => {
    k.clear(); const c = await new Promise(ok => { k.cards(list, { onTap: (c, b) => { b.classList.add('good'); ok(c) } }); k.tell(say) })
    k.quiet(); return c
  }
  // 다시 생각해 보는 고르기. 다른 것을 고르면 again의 말을 하고 또 고른다. 세 번째에는 답에 불이 들어온다.
  k.observe = (area, target, result, {slots}={}) => {
    if (!state.id || again || !target) return
    const step = window.__step
    later(() => api('POST', 'observe', { day, step, area, target, result, slots }))
  }
  k.pairPick = async ({cue,answer,options,show},prompt) => {
    k.clear()
    const side=h('<div class="pair-side"></div>')
    side.append(h('<div class="case-cue">'+cue+'</div>'))
    el.tray.append(side)
    const action=await new Promise(resolve=>{
      const tiles=[...options].map(id=>({id,html:id,cls:'letter',label:id}))
      for(let i=tiles.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1))
        ;[tiles[i],tiles[j]]=[tiles[j],tiles[i]]
      }
      k.cards(tiles,{onTap:(c,b)=>{
        b.classList.add(c.id===answer?'good':'wiggle')
        resolve(c.id)
      }})
      if(show)tiles.find(x=>x.id===answer).el.classList.add('good')
      else{
        const help=h('<button class="link">같이 할래요</button>')
        help.onclick=fresh(()=>resolve('help'))
        side.append(help)
      }
      k.tell([prompt])
    })
    k.quiet()
    if(action===answer)A.sfx.good()
    await k.sleep(320)
    return action
  }
  k.think = async (list, right, again, say, aside) => {
    for (let tries = 0; ; tries++) {
      k.clear()
      const [c, b] = await new Promise(ok => { if (aside) el.tray.append(h(aside)); k.cards(list, { onTap: (...x) => ok(x) }); if (tries > 1) list.find(x => x.id === right).el.classList.add('good'); k.tell(say) })
      k.quiet()
      if (c.id === right) {
        const task = day + ':' + window.__step
        if (['1:jars','2:find','3:paint','4:hi','6:find'].includes(task) || (day >= 7 && ['find','change'].includes(window.__step)))
          k.observe('듣기', right, day>=21 && tries>1 ? '연습' : tries ? '도움 뒤' : '혼자')
        A.sfx.good(); b.classList.add('good'); await k.sleep(320); return tries }
      b.classList.add('wiggle'); await k.sleep(350); say = await again?.(c, tries)
    }
  }
  // 두 글자를 손가락으로 밀어서 잇는다. 미는 동안 천천히 이은 소리가 난다.
  k.slide = async (a, b, slow, say) => {
    k.clear()
    const box = h(`<div class="slide"><span>${a}</span><input type="range" min="0" max="100" value="0" aria-label="왼쪽에서 오른쪽으로 밀기"><span>${b}</span></div>`), r = $('input', box)
    el.tray.append(box); k.tell(say); let on = false
    await new Promise(ok => {
      r.oninput = () => { if (!on && r.value > 4) { on = true; k.quiet(); A.play(slow) } box.style.setProperty('--p', r.value / 100); if (r.value > 94) ok() }
      r.onchange = () => { if (r.value <= 94) { r.value = 0; on = false; box.style.setProperty('--p', 0) } }
    })
    r.disabled = true; box.classList.add('joined'); await k.sleep(900)
  }
  // 하나씩 눌러서 들어 보기. 다 들으면 다음으로 갈 수 있다.
  k.explore = async (list, say) => {
    k.clear(); const seen = new Set()
    await new Promise(ok => {
      k.cards(list, { onTap: async (c, b) => {
        list.forEach(x => x.el.classList.remove('down')); b.classList.add('down')
        const whole = await k.e(c.say || 'e_' + c.id)
        if (!whole) return
        b.classList.remove('down'); b.classList.add('heard'); seen.add(c.id); if (seen.size === list.length) ok()
      } })
      k.tell(say)
    })
    await k.button('다 들었어요')
  }

  // 마이크. 누르면 하던 말을 멈추고 듣는다. 조용해지거나 한 번 더 누르면 끝난다.
  const idle = async (ms, signal) => { const all = FAST ? 350 : ms; let left = all; while (left > 0 && !signal.aborted) { await sleep(80, signal); left = talking ? all : left - 80 } }
  k.mic = ({ hand = true } = {}) => {
    k.view()
    const box = h(`<div class="micbox"><button class="mic ready" aria-label="눌러서 말하기">${icon.mic}</button>${hand ? '<button class="link">오늘은 손으로 할래</button>' : ''}</div>`)
    el.tray.append(box); const b = $('.mic', box), l = $('.link', box)
    let give = null, kept = null, ctl = null, off = false
    const fire = v => { if (give) give(v); else kept = v }
    b.onclick = () => { if (ctl) ctl.finish?.(); else if (b.classList.contains('ready')) fire('press') }
    if (l) l.onclick = () => { k.hand = true; fire('hand') }
    return {
      box, b,
      // 더 듣지 않는다. 카드로 답했을 때 쓴다.
      stop: () => { off = true; fire('stop'); if (ctl) { ctl.stopped = true; ctl.end?.() } },
      wait: ms => new Promise(ok => {
        const stop = new AbortController()
        give = v => { give = kept = null; stop.abort(); if (v !== 'silence') k.quiet(); ok(v) }
        if (kept) return give(kept)
        if (ms) idle(ms, stop.signal).then(() => { if (!stop.signal.aborted) give('silence') })
      }),
      hear: async function record(opt) {
        k.listening = true; ctl = {}; b.className = 'mic open'; el.uni.classList.add('listen'); A.sfx.mic()
        // 낱말 하나는 빨리 알아듣고, 긴 말은 조금 더 기다려 준다.
        const long = ['any', 'name', 'like', 'greenfish', 'browndog', 'happy', 'sad', 'angry', 'bear', 'bird', 'elephant', 'sam', 'mat', 'sat', 'order', 'here'].includes(opt.word)
        k.interrupt = () => { if (ctl) { ctl.interrupted = ctl.stopped = true; ctl.end?.() } }
        const r = await listen({ ctl, quiet: opt.slow ? 2600 : long ? 850 : 600, max: opt.slow ? 28000 : 9000, onStart: () => b.className = 'mic on', onLevel: v => b.style.setProperty('--l', v.toFixed(2)) })
        const interrupted = ctl.interrupted
        k.interrupt = null
        ctl = null; k.listening = false; el.uni.classList.remove('listen')
        if (interrupted && !off) {
          await running()
          b.className='mic ready'
          const action=await new Promise(ok=>{give=v=>{give=null;ok(v)}})
          return action==='press'?record(opt):{verdict:action}
        }
        if (r.status === 'denied') k.micOff = true
        if (off) return { verdict: 'stopped' }
        b.className = 'mic busy'
        const out = r.status === 'speech' ? { ...await hear(r.wav, { day, again: again ? 1 : undefined, ...opt }), wav: r.wav } : { verdict: r.status }
        b.className = 'mic ready'; return off ? { verdict: 'stopped' } : out
      },
    }
  }

  const yay = ['u_yay1', 'u_yay2', 'u_yay3']; let y = 0
  k.yay = () => { A.sfx.good(); return k.u(yay[y++ % 3]) }

  /* 질문 하나. 기다림 → 힌트 → 고르기 → 같이 말하기.
     word: 들을 말, model: 본보기 소리, say: 묻는 말, hint: 힌트 말, choices: [{id, sound 또는 pic}], right: 맞는 카드 */
  k.ask = async ({ id, word, say, hint, choices, right, model, aside }) => {
    let s = start({ hand: k.hand || k.micOff }), asked = false
    const put = () => { k.clear(); if (aside) el.tray.append(h(`<div class="card ask ${aside.cls || ''}">${aside.html}</div>`)) }
    const first = () => asked ? [] : (asked = true, say)
    const turn = async words => {
      put(); const mic = k.mic(); k.tell([...first(), ...words])
      const p = await mic.wait(8000)
      if (p !== 'press') return p
      const r = await mic.hear({ word, ask: id })
      return r.verdict === 'denied' || r.verdict === 'down' ? 'hand' : r.verdict
    }
    const choose = words => new Promise(ok => {
      put(); let m, over = false
      const end = v => { if (over) return; over = true; m?.stop(); ok(v) }
      k.cards(choices.map(c => ({ ...c, html: c.html ?? (c.pic ? pics[c.pic] : icon.ear) })), {
        onTap: async (c, b) => {
          if (over) return
          // 소리 카드는 먼저 듣고, 한 번 더 누르면 고른다.
          if (c.sound && !b.classList.contains('down')) {
            if (k.listening) return
            b.parentNode.querySelectorAll('.card').forEach(x => x.classList.remove('down')); b.classList.add('down'); k.e(c.sound); return
          }
          k.quiet(); b.classList.add(c.id === right ? 'good' : 'wiggle'); await k.sleep(260); end(c.id === right ? 'right' : 'wrong')
        },
      })
      if (!k.hand && !k.micOff) (async () => {
        m = k.mic({ hand: false })
        while (!over) {
          if (await m.wait() !== 'press') return
          const r = await m.hear({ word, ask: id })
          if (r.verdict === 'yes') return end('right')
          if (r.verdict === 'denied' || r.verdict === 'down') return m.box.remove()
        }
      })()
      k.tell([...first(), ...words])
    })
    let spoken = '미확인', attempts = 0
    while (s.act !== 'done') {
      let ev
      if (s.act === 'choose') ev = await choose(['t_choose'])
      else if (s.act === 'listen') ev = await choose(['t_recall'])
      else if (s.act === 'together') {
        if (k.hand || k.micOff) { await k.t('t_together'); await k.e(model); ev = 'silence' }
        else { ev = await turn(['t_together', model]); if (ev !== 'silence') await k.e(model) }
      } else {
        ev = await turn([...(s.act === 'sorry' ? ['t_sorry1'] : s.act === 'korean' ? ['t_korean'] : []), ...(s.act === 'hint' || s.act === 'korean' ? hint : [])])
        if (ev === 'yes') spoken = s.rung ? '도움 뒤' : attempts ? '미확인' : '혼자'
        attempts++
        if (ev === 'hand') { s = start({ hand: true }); continue }
      }
      s = next(s, ev)
    }
    k.quiet(); k.clear()
    const [area,result]=readingResult(day,window.__step,word,spoken)
    if (word && !['any','order'].includes(word)) k.observe(area,word,result)
    if (word && word !== 'any' && !again) later(() => api('POST', 'word', { word, level: s.level, day, result }))
    A.sfx.good(); return s.level
  }

  // 자유롭게 말하기. 무엇을 말해도 좋다.
  k.free = async ({ id, skip = '건너뛰기', keep, say, slow, aside }) => {
    if (k.hand || k.micOff) return { verdict: 'hand' }
    k.clear(); if (aside) { k.view(); el.tray.append(h(aside)) } const m = k.mic({ hand: false })
    const b = h('<button class="link"></button>'); b.textContent = skip; m.box.append(b); k.tell(say)
    const p = await Promise.race([m.wait(), new Promise(r => b.onclick = () => r('skip'))])
    if (p !== 'press') { m.stop(); k.quiet(); k.clear(); return { verdict: p } }
    b.remove(); const r = await m.hear({ word: 'any', ask: id, keep, slow }); k.clear(); return r
  }

  // 그림은 바로 쓰고, 저장은 뒤에서 한다.
  k.draw = async opt => {
    const r = await draw({ draft: state.id && `${state.id}${state.journey && state.journey.first!==pet.id?':'+pet.id:''}:${day}:${opt.kind}`, ...opt })
    k.quiet(); later(async () => { await saveDrawing(r.blob, opt.kind, day); r.forget() })
    if (opt.kind === 'letter') k.observe('쓰기 연습', opt.letter || 'letter', '연습')
    return { ...r, url: URL.createObjectURL(r.blob) }
  }
  const find = kind => state.drawings.filter(d => d.kind === kind && (kind==='sign'||!d.friend||d.friend===pet.id)).at(-1)
  k.setUnicorn = url => $('img', el.uni).src = url
  k.setName = url => { const n = $('.nametag'); n.innerHTML = `<img alt="${pet.name} 이름표" src="${url}">`; n.hidden = false }
  k.setSign = url => { const n = $('.sign'); n.innerHTML = `<img alt="우리 가게 간판" src="${url}">`; n.hidden = false }
  // 친구가 입는 것은 친구와 함께 움직인다.
  k.deco = id => { if (WEAR.includes(id)) { if (!$('.wear.' + id)) el.uni.append(h(`<div class="wear ${id}">${DECO[id]}</div>`)); return } if (!$('.deco.' + id)) $('.scene').append(h(`<div class="deco ${id}">${DECO[id]}</div>`)) }
  k.dress = () => {
    for (const [kind, f] of [['pet', k.setUnicorn], ['name', k.setName], ['sign', k.setSign]]) { const d = find(kind); if (d) f(drawingUrl(d)) }
    state.items.filter(x=>!WEAR.includes(x)||!state.journey||state.journey.outfits[pet.id].includes(x)).forEach(k.deco)
  }
  k.uniIn = () => el.uni.classList.remove('away')
  k.uniOut = () => el.uni.classList.add('away')
  k.come = id => { if (el.sam.dataset.id !== id) { el.sam.dataset.id = id; el.sam.innerHTML = VISITORS[id] } el.sam.classList.add('in') }
  k.samOut = () => { el.sam.classList.remove('in'); k.samQuiet() }
  k.act = async (a, ms = 2600) => { el.uni.classList.remove('jump', 'clap', 'point', 'run', 'stop'); void el.uni.offsetWidth; el.uni.classList.add(a); await k.sleep(ms); el.uni.classList.remove(a) }
  k.note = d => again || later(() => api('POST', 'note', { day, ...d }))
  k.popCoins = n => { k.setCoins(n); A.sfx.coin(); const p = $('.purse'); p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop') }

  // 쉬기
  let cover
  k.pause = () => {
    if (cover) return
    setPaused(true); A.ctx.suspend()
    cover = h(`<div class="cover" role="dialog" aria-label="잠깐 쉬기"><h1>잠깐 쉬는 중이에요</h1><p>${k.touchOnly ? '체험을 끝내면 그림이 사라져요. 수업은 언제든 다시 고를 수 있어요.' : again ? '그만해도 괜찮아요. 무지개 길에서 언제든 또 고를 수 있어요.' : '그만해도 괜찮아요. 다음에 여기서부터 이어서 할 수 있어요.'}</p><div class="row"><button class="btn" data-go>계속하기</button><button class="btn plain" data-stop>오늘은 그만</button></div></div>`)
    if (!k.touchOnly && (k.hand || k.micOff)) { const b = h('<button class="btn plain">마이크 다시 켜기</button>'); b.onclick = () => { k.hand = k.micOff = false; $('[data-go]', cover).click() }; $('.row', cover).append(b) }
    $('[data-go]', cover).onclick = async () => { cover.remove(); cover = null; await A.ctx.resume(); setPaused(false) }
    $('[data-stop]', cover).onclick = async e => { e.target.disabled = true; await saved(4000); location.reload() }
    document.body.append(cover); $('[data-go]', cover).focus()
  }
  $('[data-pause]').onclick = k.pause
  const hide = () => { if (document.hidden && !isPaused()) k.pause() }
  document.addEventListener('visibilitychange', hide)
  k.close = () => document.removeEventListener('visibilitychange', hide)
  return k
}
