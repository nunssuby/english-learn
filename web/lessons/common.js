// 여러 회차에서 같이 쓰는 활동
import { jar, items as DECO, icon, ANIMALS, pic } from '../art/art.js'
import { h, $ } from '../engine/kit.js'
import { playBuffer, decode, session } from '../engine/audio.js'

export const INK = '#3B2A6B'
export const COLORS = { red: '#F0364B', blue: '#2F6BFF', yellow: '#FFC400', green: '#2EB85C', pink: '#FF8CC6', purple: '#8B4DE8', white: '#FFFFFF', brown: '#8A5A3C', orange: '#FF8A1F', black: '#2B2B33' }
export const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1])
export const jars = (ids, open = []) => ids.map(id => ({ id, cls: id === 'white' ? 'jar white' : 'jar', html: jar(COLORS[id], open.includes(id)), label: '물감 통' }))

// 실제 사람의 입. 노스캐롤라이나주립대 Phoneme Videos를 원래 플레이어로만 재생한다.
export async function watch(k, video) {
  k.clear(); k.view('tall')
  k.el.tray.append(h(`<div class="video"><iframe title="소리를 내는 사람의 입" src="https://www.youtube-nocookie.com/embed/${video}?playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`))
  await k.buttons([['ok', '다 봤어요'], ['none', '영상이 안 보여요', 'plain']])
  k.clear(); k.view()
}
export async function mouth(k, { video, right, side, shapes = ['open', 'shut', 'round'] }) {
  await k.t('t_watch'); await watch(k, video)
  await k.think(shuffle(shapes).map(x => ({ id: x, pic: 'mouth' + x[0].toUpperCase() + x.slice(1) })), right, async () => { await k.t('t_mouth_again'); await watch(k, video); return ['t_which_mouth'] }, ['t_which_mouth'])
  k.clear(); k.el.tray.append(h(`<div class="side">${side}</div>`)); k.tell(['t_mouth_yes']); await k.button('알겠어요')
}
// 앞 카메라를 거울로 쓴다. 저장하거나 보내지 않는다.
// 아이패드 홈 화면 앱(iPadOS 27.2)에서 영상은 들어오는데 거울이 안 보인 일이 있다(2026-12-19). 그래서 영상을 캔버스에 옮겨 그리는 방법을 먼저 쓴다.
// 앞 카메라가 옆쪽에 있어 얼굴이 치우쳐 찍히므로 자르지 않고 넓게 보여 준다. 안 보이면 다음 방법으로 바꾸고, 상태를 숫자로만 남긴다.
const WAYS = [
  { id: 'D 옮겨 그리기', video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, canvas: true },
  { id: 'A 기본', video: { facingMode: 'user', width: { ideal: 1280 } } },
  { id: 'B 꾸밈 없이', video: { facingMode: 'user' }, cls: 'bare' },
  { id: 'C 소리 방식 바꿔서', video: true, auto: true },
]
const HELP = {
  NotAllowedError: '카메라를 허락하지 않았어요. 아이패드 설정에서 Safari를 찾아 카메라를 ‘허용’으로 바꾼 다음 다시 눌러 주세요.',
  NotFoundError: '카메라를 찾지 못했어요. 아이패드 설정의 스크린 타임에서 카메라를 막아 두었는지 봐 주세요.',
  NotReadableError: '다른 앱이 카메라를 쓰고 있어요. 그 앱을 닫고 다시 눌러 주세요.',
}
// 화면에 들어온 밝기(0~255)
const bright = v => { try { const c = document.createElement('canvas'); c.width = 32; c.height = 24; const g = c.getContext('2d'); g.drawImage(v, 0, 0, 32, 24); const d = g.getImageData(0, 0, 32, 24).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return Math.round(s / 2304) } catch { return -1 } }
export async function mirror(k, side, plain) {
  k.view('tall'); let stream, say = ['t_mirror'], way = 0, live = true
  const stop = () => { stream?.getTracks().forEach(t => t.stop()); stream = null }
  try {
    while (true) {
      const w = WAYS[way]; let err, played = ''; k.clear()
      session(w.auto ? 'auto' : 'playback')
      try { stream = await navigator.mediaDevices.getUserMedia({ video: w.video }) } catch (e) { err = e || Error() }
      const box = h(stream ? `<div class="video mirror ${w.cls || ''}"><video playsinline muted autoplay></video></div>` : `<div class="video nocam"><p>카메라가 꺼져 있어요</p><small>${HELP[err.name] || ''} (${err.name})</small></div>`)
      const right = h(`<div class="beside"><div class="side">${stream ? side : plain}</div></div>`); k.el.tray.append(box, right)
      const v = $('video', box), track = stream?.getVideoTracks()[0]
      // Safari는 화면에 붙기 전에 카메라를 이으면 검은 화면만 보여 준다. 꼭 붙인 뒤에 잇는다.
      if (v) { v.muted = true; v.srcObject = stream; v.play().then(() => played = 'ok', e => played = e.name) }
      if (v && w.canvas) {
        const c = h('<canvas></canvas>'), g = c.getContext('2d'); box.append(c)
        const paint = () => { if (!live || !c.isConnected) return; if (v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight; g.drawImage(v, 0, 0) } requestAnimationFrame(paint) }; paint()
      }
      const look = () => ({ light: v ? bright($('canvas', box) || v) : -1, size: v ? `${v.videoWidth}x${v.videoHeight}` : '', time: v ? +v.currentTime.toFixed(2) : 0 })
      const tell = what => k.report({ what, way: w.id, error: err ? `${err.name}: ${err.message}`.slice(0, 160) : '', played, paused: v?.paused, ready: v?.readyState, ...look(), track: track ? `${track.label} ${track.readyState} muted=${track.muted} ${JSON.stringify(track.getSettings?.() || {}).replace(/"(deviceId|groupId)":"[^"]*",?/g, '')}`.slice(0, 400) : '', box: v ? Object.values(v.getBoundingClientRect().toJSON()).slice(0, 4).map(Math.round).join() : '', sound: navigator.audioSession?.type, app: !!navigator.standalone })
      k.tell(say); say = []
      const last = way === WAYS.length - 1
      const buttons = k.buttons(stream ? [['done', '해 봤어요'], ['dark', '내 얼굴이 안 보여요', 'plain']] : [['done', '해 봤어요'], ['retry', '카메라 켜기', 'plain']])
      right.append(k.el.tray.lastElementChild)
      // 그림이 들어오지 않거나 새까마면 아이가 누르지 않아도 다음 방법으로 간다.
      const auto = new Promise(ok => stream && setTimeout(() => { if (!v.isConnected) return; tell('3초 뒤'); const s = look(); if (!last && (s.time === 0 || s.size === '0x0' || s.light < 4)) ok('auto') }, 3000))
      if (!stream) tell('못 켬')
      const a = await Promise.race([buttons, auto])
      if (stream) tell({ done: '해 봤어요', dark: '안 보여요', auto: '저절로 다음' }[a])
      stop()
      if (a === 'done') return
      if (a !== 'retry') way = (way + 1) % WAYS.length
      await new Promise(r => setTimeout(r, 250))
    }
  } finally { live = false; stop(); session('playback'); k.clear() }
}
export async function repeat(k, words) {
  let say = ['t_repeat'], compare = ['t_compare']
  for (const w of words) {
    while (true) {
      const r = await k.free({ id: '따라 말하기: ' + w, skip: '넘어갈래요', say: [...say, 'e_' + w] }); say = []
      if (!r.wav) break
      const mine = await r.wav.arrayBuffer().then(decode).catch(() => null)
      if (!mine) break
      k.clear()
      const c = h(`<div class="cards"><button class="card cap">${k.pic[w]}<span>선생님 소리</span></button><button class="card cap">${icon.mic}<span>내 소리</span></button></div>`), play = () => playBuffer(mine)
      c.children[0].onclick = () => k.tell(['e_' + w]); c.children[1].onclick = () => k.tell([play]); k.el.tray.append(c)
      k.tell([...compare, 'e_' + w, play]); compare = []
      if (await k.buttons([['next', '비슷해요!'], ['again', '한 번 더 해 볼래요', 'plain']]) === 'next') break
    }
  }
  k.clear(); k.sfx.good()
}
// 맨 앞 소리가 같은 낱말만 바구니에 담는다. like: 다시 비교해 볼 본보기 낱말
export async function sort(k, words, isIn, like) {
  let say = ['t_sort']
  for (const w of words) {
    const right = isIn(w) ? 'in' : 'out'
    for (let i = 0; i < 3; i++) {
      k.clear(); k.el.tray.append(h(`<div class="card">${k.pic[w]}</div>`)); k.tell([...say, 'e_' + w]); say = []
      if (await k.buttons([['in', '바구니에 넣기'], ['out', '안 넣기', 'plain']]) === right) { k.sfx.good(); break }
      say = ['t_sort_again', 'e_' + like, 200]
    }
    say = []
  }
  k.clear()
  if (!k.hand && !k.micOff) { await k.free({ id: '어떻게 알았어? (한국어도 좋아요)', skip: '그냥 알았어요', say: ['t_how'] }); await k.yay() }
  await k.t('t_sort_end')
}
// 물감 통의 이름을 불러서 연다.
export async function callJars(k, words, ask, others = words) {
  const open = []
  for (const [i, w] of words.entries()) {
    const other = shuffle(others.filter(x => x !== w && x !== open.at(-1)))[0] || others.find(x => x !== w)
    await k.ask({
      id: '물감 통 부르기', aside: { cls: 'jar', html: jar(COLORS[w]) }, word: w, model: 'e_' + w, right: w,
      say: [i ? 't_paint_next' : ask], hint: ['u_whisper', ['e_' + w, { gain: .35 }]],
      choices: shuffle([w, other]).map(x => ({ id: x, sound: 'e_' + x, label: '소리 카드' })),
    })
    open.push(w); k.cards(jars(words, open)); await k.e('e_' + w); await k.sleep(300)
  }
  k.clear()
}
export const askName = (k, say, hint) => k.ask({ id: '내 이름 말하기', aside: { html: k.pic.tag }, word: 'name', model: 'e_im', right: 'im', say, hint,
  choices: shuffle([{ id: 'im', sound: 'e_im' }, { id: 'bye', sound: 'e_bye' }]) })
export const askBye = (k, bye) => k.ask({ id: '헤어질 때 인사', aside: { html: k.pic.wave }, word: 'bye', model: 'e_bye', right: 'bye', say: [bye, 't_bye'], hint: [bye],
  choices: shuffle([{ id: 'bye', sound: 'e_bye' }, { id: 'blue', sound: 'e_blue' }]) })

export async function stamps(k, list) {
  k.clear(); k.tell(['t_book'])
  const on = new Set(), g = h('<div class="stamps"></div>')
  for (const s of list) { const b = h(`<button class="stamp" aria-pressed="false"><i></i><span>${s}</span></button>`); b.onclick = () => { const v = !on.has(s); v ? on.add(s) : on.delete(s); b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); $('i', b).innerHTML = v ? k.pic.same : ''; v && k.sfx.stamp() }; g.append(b) }
  k.el.tray.append(g); await k.button('다 찍었어요'); k.note({ stamps: [...on] }); k.clear()
}
// 앨범에 남기는 목소리. 마음에 들 때까지 다시 할 수 있다.
export async function keepVoice(k, id, keep, { slow, aside } = {}) {
  if (k.hand || k.micOff) return
  let say = ['t_record'], listen = ['t_record_listen']
  while (true) {
    const r = await k.free({ id, keep, slow, aside, skip: '오늘은 안 할래요', say })
    if (r.verdict === 'skip' || r.verdict === 'denied' || r.verdict === 'hand') break
    const mine = await r.wav?.arrayBuffer().then(decode).catch(() => null)
    if (!mine) { say = ['t_sorry1']; continue }
    say = []; k.tell([...listen, () => playBuffer(mine)]); listen = []
    if (await k.buttons([['keep', '앨범에 넣기'], ['again', '다시 할래요', 'plain']]) === 'keep') { k.sfx.good(); break }
    k.clear()
  }
  k.clear()
}
// 코인으로 가게를 꾸민다. 한 번에 세 가지까지 보여 준다.
export async function decorate(k, list) {
  k.tell(['t_shop'])
  while (true) {
    const left = list.filter(x => !k.state.items.includes(x)).slice(0, 3)
    if (!left.length || k.state.coins < 5) break
    k.clear(); const c = await new Promise(ok => { k.cards(left.map(id => ({ id, html: DECO[id], cap: '코인 5개' })), { onTap: ok }); k.button('다음에 살래요', 'plain').then(() => ok(null)) })
    if (!c) break
    const r = await k.buy(c.id, 5); if (!r) break
    k.deco(c.id); k.sfx.bell(); await k.sleep(600)
  }
  k.clear(); await k.yay()
}

/* 손님을 맞는 활동 */
export const show = (k, r) => { k.clear(); k.el.tray.append(h(`<div class="card drawn">${mine(r).html}</div>`)) }
export const mine = r => ({ cls: 'drawn', html: `<img alt="내가 그린 그림" src="${r.url}">` })
export const leave = async k => { k.samOut(); await k.sleep(700) }
export const knock = async (k, id, hi) => { k.clear(); k.view('wide'); k.sfx.knock(); await k.sleep(800); k.come(id); await k.sleep(800); await k.s(hi, { show: true }) }
export const animal = (a, c) => ANIMALS[a](COLORS[c])
// 주문서. 색깔 하나와 동물 하나를 고른다. want가 있으면 맞을 때까지 다시 듣고, 없으면 고른 대로 받는다.
export const slip = async (k, colors, animals, say, want, again) => {
  k.clear(); k.view('tall')
  const box = h(`<div class="slip ${colors.length > 6 ? 'nine' : ''}"></div>`), got = {}; let misses = 0, over
  const row = (key, list) => {
    const r = h('<div class="cards"></div>')
    for (const c of list) {
      const b = h(`<button class="card ${key === 'color' ? 'jar' : ''} ${c === 'white' ? 'white' : ''}" aria-label="${key === 'color' ? '물감 통' : '동물 그림'}" data-id="${c}">${key === 'color' ? jar(COLORS[c], true) : ANIMALS[c]('#FFF6E0')}</button>`)
      b.onclick = async () => {
        if (over || k.listening) return
        r.querySelectorAll('.on, .good').forEach(x => x.classList.remove('on', 'good')); b.classList.add('on'); got[key] = c
        k.quiet(); const whole = await k.e('e_' + c); if (whole === false || !got.color || !got.animal || over) return
        check()
      }
      r.append(b)
    }
    box.append(r); return r
  }
  let finish; const done = new Promise(ok => finish = ok)
  const rows = { color: row('color', colors), animal: row('animal', animals) }
  const check = async () => {
    const bad = want ? ['color', 'animal'].filter(x => got[x] !== want[x]) : []
    if (!bad.length) { over = true; k.quiet(); k.sfx.good(); box.querySelectorAll('.on').forEach(x => x.classList.add('good')); await k.sleep(450); return finish({ ...got }) }
    misses++
    for (const x of bad) { const b = $('.on', rows[x]); b?.classList.add('wiggle'); setTimeout(() => b?.classList.remove('wiggle', 'on'), 420); delete got[x]; if (misses > 1) $(`[data-id=${want[x]}]`, rows[x]).classList.add('good') }
    k.tell(again)
  }
  k.el.tray.append(box); k.tell(say)
  const r = await done; k.clear(); k.view(); return r
}
const MOODS = ['happy', 'sad', 'angry']
export const sayMood = (k, w, say) => k.ask({ id: `내 기분 말하기 (${w})`, aside: { html: k.pic[w] }, word: w, model: 'e_im_' + w, right: w, say, hint: ['e_im_' + w],
  choices: shuffle([w, shuffle(MOODS.filter(x => x !== w))[0]]).map(x => ({ id: x, sound: 'e_im_' + x })) })

// 낱말 집. at 앞에 글자 하나가 이사를 온다. 글자를 누르면 새 낱말이 들린다.
export const house = async (k, { want, say, again }) => {
  k.clear(); k.view(); const heard = new Set()
  const box = h('<div class="house"><div class="cards"></div><div class="word"><b></b><span>at</span></div><div class="pic"></div></div>')
  let misses = 0, over
  await new Promise(ok => {
    for (const x of ['m', 's']) {
      const b = h(`<button class="card letter" aria-label="글자 ${x}">${x}</button>`)
      b.onclick = async () => {
        if (over) return
        const w = x + 'at'; $('.word b', box).textContent = x; $('.pic', box).innerHTML = want ? '' : pic[w]; k.quiet(); k.sfx.tap()
        if (want) {
          if (w === want) { over = true; b.classList.add('good'); $('.pic', box).innerHTML = pic[w]; k.sfx.good(); await k.e('e_' + w); return ok() }
          b.classList.add('wiggle'); setTimeout(() => b.classList.remove('wiggle'), 420)
          if (++misses > 1) box.querySelector(`[data-x=${want[0]}]`).classList.add('good')
          return k.tell(['e_' + w, 400, ...again])
        }
        if (!await k.e('e_' + w)) return
        b.classList.add('heard'); heard.add(x); if (heard.size === 2 && !over) { over = true; k.button('다 들었어요').then(ok) }
      }
      b.dataset.x = x; $('.cards', box).append(b)
    }
    k.el.tray.append(box); k.tell(say)
  })
}
