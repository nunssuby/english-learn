import {travel,mark,place,goals,icons,badge,finishNote} from './engine/journey.js'
import { installHelp } from './engine/help.js'
import './engine/tap.js'
import { makeKit, $, h } from './engine/kit.js'
import { api, later, saved, pending, saveDrawing, drawingUrl, useLocal } from './engine/api.js'
import * as A from './engine/audio.js'
import { draw } from './engine/draw.js'
import { PETS, svgUrl, pic, rider, stone, flower, items as DECO } from './art/art.js'
import { SPOTS, weekOf, firstOf, spotOf } from './engine/trail.js'
import LESSONS from './lessons/index.js'

const KIDS = ['unicorn','dragon'], main = $('#app'), root = document.documentElement
const cover = (html, cls = '') => { const c = h(`<div class="cover home ${cls}">${html}</div>`); document.body.append(c); return c }
const gone = () => document.querySelectorAll('.cover.home, .album').forEach(x => x.remove())
const q = new URLSearchParams(location.search)
// child: 기록을 남기는 아이. guest: 체험. preview: 부모 미리 보기. 뒤의 둘은 기록을 남기지 않는다.
let who = 'child', pet = PETS.unicorn, session
const setPet = id => { pet = PETS[id]; root.dataset.pet = id; for (const x of Object.keys(voices)) delete voices[x] }
const voices = {}, books = {}
// 대본 한 권. 값이 "day1"처럼 글자뿐이면 그 회차의 말을 같이 쓴다는 뜻이다.
const book = (n, id) => books[n + id] ??= (async () => {
  const get = async f => { const r = await fetch(`/lessons/${f}.lines.json`); if (!r.ok) throw Error(f); return r.json() }
  const [base, own] = await Promise.all([get(`day${n}`), id === 'unicorn' || (id==='rabbit'&&![1,6].includes(n)) ? {} : get(`day${n}.${id}`)]), out = {}
  for (const [key, v] of Object.entries({ ...base, ...own }))
    out[key] = typeof v === 'string' ? (await book(+v.slice(3), id))[key] : { line: v, from: `day${n}${own[key] ? '.' + id : ''}` }
  return out
})().catch(e => { delete books[n + id]; throw e })
// 첫 화면이 떠 있는 동안 대본과 목소리를 미리 받아 둔다.
const prepare = n => voices[pet.id + n] ??= (async id => {
  const b = await book(n, id)
  const url = key => `/v/${root.dataset.voice}/audio/${b[key]?.from || 'day' + n}/${key}.mp3`
  A.preload(Object.keys(b).map(url)); return { url, lines: Object.fromEntries(Object.entries(b).map(([key, x]) => [key, x.line])) }
})(pet.id).catch(e => { delete voices[pet.id + n]; throw e })

async function askPin(title, text, path, button) {
  gone()
  const c = cover(`<h1>${title}</h1><p>${text}</p><form class="col"><label for="pin">부모님 PIN</label><input id="pin" class="pin" type="password" inputmode="numeric" autocomplete="off" maxlength="8"><p role="alert"></p><div class="row"><button class="btn">${button}</button>${path === 'login' ? '<button class="btn plain" type="button" data-back>돌아가기</button>' : ''}</div></form>`, 'plainwall')
  $('input', c).focus()
  const ok = await new Promise(ok => {
    if ($('[data-back]', c)) $('[data-back]', c).onclick = () => ok(false)
    $('form', c).onsubmit = async e => { e.preventDefault(); try { await api('POST', path, { pin: $('input', c).value }); ok(true) } catch (x) { $('[role=alert]', c).textContent = x.message } }
  })
  session = await api('GET', 'session'); gone(); return ok
}

// 아이가 누르는 숫자판. check가 알림말을 돌려주면 다시 누른다.
function keypad(title, text, check) {
  gone()
  const c = cover(`<div class="lockpet"><img alt="" src="${svgUrl(pet.art)}"></div><div class="lock"><h1>${title}</h1><p aria-live="polite">${text}</p><div class="dots" role="img" aria-label="누른 숫자">${'<i></i>'.repeat(4)}</div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button class="word" data-back>돌아가기</button><button data-n="0">0</button><button class="word" data-del>지우기</button></div></div>`, 'locked')
  let pin = '', wait = false
  const dots = c.querySelectorAll('.dots i'), say = $('.lock p', c), show = () => dots.forEach((d, i) => d.classList.toggle('on', i < pin.length))
  return new Promise(ok => {
    const add = async n => {
      if (wait || pin.length > 3) return
      pin += n; show(); if (pin.length < 4) return
      wait = true; const entered = pin, bad = await check(entered)
      if (!bad) { off(); return ok(entered) }
      say.textContent = bad; $('.dots', c).animate([{ translate: 0 }, { translate: '-14px' }, { translate: '14px' }, { translate: 0 }], 260); pin = ''; wait = false; show()
    }
    const del = () => { if (!wait) { pin = pin.slice(0, -1); show() } }
    const key = e => { if (/^\d$/.test(e.key)) add(e.key); if (e.key === 'Backspace') del() }, off = () => removeEventListener('keydown', key)
    addEventListener('keydown', key)
    c.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) add(b.dataset.n); else if ('del' in b.dataset) del(); else { off(); ok(null) } }
  })
}

async function enter(kid) {
  setPet(kid)
  if (!session.family && !await askPin('이 기기는 처음이에요', '부모님이 PIN을 한 번만 넣어 주세요.', 'login', '열기')) return front()
  const open = first => async pin => { try { await api('POST', 'kid', { kid, pin, first }); return '' } catch (e) { return e.message } }
  if(session.private&&!session.pins[kid]){alert('부모 화면에서 내 코드를 먼저 정해 주세요.');return front()}
  if (session.pins[kid]) { if (!await keypad('비밀번호를 눌러요', '나만 아는 숫자 네 개예요.', open(false))) return front() }
  else while (true) {
    const one = await keypad('비밀번호를 만들어요', '나만 아는 숫자 네 개를 눌러요.', async () => '')
    if (!one) return front()
    const two = await keypad('한 번 더 눌러요', '방금 누른 숫자와 똑같이 눌러요.', async pin => pin === one ? open(true)(pin) : '숫자가 달라요. 다시 눌러 볼까요? 잊었으면 돌아가기를 눌러요.')
    if (two) break
  }
  session = await api('GET', 'session'); gone(); home()
}

const shopFront = id => `<button class="shop" data-shop="${id}" data-pet="${id}"><span class="awning"></span><span class="pane"><img alt="" src="${svgUrl(PETS[id].art)}"></span><span class="plate">${who==='guest'?PETS[id].shop:mark(id)}</span></button>`
function front() {
  gone(); delete root.dataset.pet
  const c = cover(`<h1>내 표식을 골라요</h1><div class="street">${(session.private?Object.keys(session.pins):KIDS).map(shopFront).join('')}</div><div class="row under">${session.guest ? '<a class="btn plain" href="/guest">손님으로 체험하기</a>' : ''}<a class="link" href="/parent">부모 화면</a></div>`, 'road')
  c.querySelectorAll('.shop').forEach(b => b.onclick = () => enter(b.dataset.shop))
}
const guestDays = [1, 2, 3]
async function guestFront() {
  who = 'guest'; gone(); delete root.dataset.pet
  try { await api('POST', 'guest', {}) } catch (e) {
    const c = cover('<h1></h1><p>나중에 다시 들러 주세요.</p><a class="btn plain" href="/">첫 화면</a>', 'plainwall')
    $('h1', c).textContent = e.status === 403 ? '지금은 체험을 쉬고 있어요' : '가게에 연결할 수 없어요'
    return
  }
  const c = cover(`<h1>친구와 그림 가게 체험하기</h1><p>함께할 친구를 고르면 1~3회차 중 어디서든 시작할 수 있어요.</p>
    <div class="street">${Object.keys(PETS).map(shopFront).join('')}</div>
    <p class="small">마이크와 카메라 없이 손으로 놀아요. 그림은 이 창에서만 보이고 새로 열면 사라져요.</p>`, 'road')
  c.querySelectorAll('.shop').forEach(b => b.onclick = () => {
    setPet(b.dataset.shop); gone(); home()
  })
}

function guestLessons(state, ended) {
  const title = ended ? ended+'회차를 마쳤어요!' : pet.shop
  const note = ended === 3 ? '4회차부터는 가족 전용이에요. 앞 수업은 다시 할 수 있어요.' : '마음에 드는 수업을 골라요. 여러 번 해도 좋아요.'
  const c = cover(`<div class="front"><img alt="" src="${myPet(state)}"></div>
    <h1>${title}</h1><p>${note}</p><p role="alert"></p>
    <div class="row">${guestDays.map(n=>`<button class="btn" data-guest-day="${n}">${n}회차 · ${LESSONS[n].title}</button>`).join('')}</div>
    <div class="row"><button class="btn plain" data-album>앨범 보기</button><button class="btn plain" data-free>자유롭게 그리기</button><button class="btn plain" data-back>친구 바꾸기</button></div>`, 'guest-choices')
  for (const button of c.querySelectorAll('[data-guest-day]')) button.onclick = async () => {
    c.querySelectorAll('button').forEach(b=>b.disabled=true)
    await open(button, text => {
      $('[role=alert]', c).textContent=text
      c.querySelectorAll('button').forEach(b=>b.disabled=false)
    }, Number(button.dataset.guestDay), state, 0)
  }
  $('[data-album]', c).onclick = () => album(state)
  $('[data-free]', c).onclick = async () => { await freeDraw(state); gone(); home(ended) }
  $('[data-back]', c).onclick = () => { gone(); guestFront() }
}
const blank = (coins = 0) => ({ id: null, days: {}, coins, items: [], words: {}, drawings: [] })

// again: 다시 해 볼 단계들의 이름. 마친 회차를 징검다리에서 고르면 온다.
async function lesson(n, state, from, again) {
  const L = LESSONS[n], { lines, url } = await prepare(n), steps = again ? L.steps.filter(s => again.includes(s.id)) : L.steps, first = again ? 0 : from ?? (state.days[n]?.step || 0)
  A.setVoices(url)
  const k = makeKit({ day: n, lines, state, pet, skipper: who === 'preview', again: !!again })
  if (who === 'child' && !again && n>=21 && n<=40) {
    // 수업을 열 때 확정하고, 짝짓기 기록은 앞 단계 저장과 같은 순서로 보낸다.
    try {
      k.english=await api('POST','english-plan',{day:n})
      const key=crypto.randomUUID()
      let index=0
      k.pairEvent=action=>{
        const event={day:n,key,index:index++,action}
        later(()=>api('POST','english-pair',event))
      }
    } catch { k.english={mode:'base'} }
  }
  if (who === 'guest') k.hand = k.touchOnly = true
  // 코인은 바로 보여 주고, 저장이 모두 끝난 뒤에 서버의 수와 맞춘다.
  const agree = r => { if (r && !pending()) k.setCoins(r.coins) }
  k.buy = async (item, price) => { await saved(5000); try { const r = await api('POST', 'buy', { item, price }); k.setCoins(r.coins); state.items = r.items; return true } catch { return false } }
  // 거울이 안 보일 때 까닭을 찾으려고 카메라 상태를 숫자로만 남긴다. 게스트는 남기지 않는다.
  k.report = who === 'guest' ? () => {} : r => api('POST', 'camera', { who, pet: pet.id, day: n, ...r }).catch(() => {})
  const removeHelp = who === 'child' ? installHelp(k, !!again) : null
  window.__kit = k
  if (who === 'preview') previewBar(n, first)
  k.dress(); if (again) { if (steps[0] !== L.steps[0]) k.uniIn() } else if (from === undefined && first) { k.uniIn(); k.corner(L.steps[first]?.corner ?? 4); k.tell(['t_break']); await k.button('계속할래요') } else if (first) k.uniIn()
  for (let i = first; i < steps.length; i++) {
    const s = steps[i], t = performance.now()
    if (who === 'guest') {
      if (s.guest === false || s.id === 'mirror') continue
      if (i && steps[i - 1].corner !== s.corner) {
        try { await api('GET','guest') } catch (e) {
          if (e.status === 401) { k.close(); main.replaceChildren(); return guestFront() }
        }
      }
    }
    k.view(); k.corner(s.corner); if (s.visitor) k.come(s.visitor); k.clear()
    window.__step = s.id
    if (who === 'preview') $('.preview select').value = i
    await s.run(k)
    if (!again && s.coins) k.popCoins(state.coins + s.coins)
    const b = { day: n, id: s.id, step: i + 1, sec: (performance.now() - t) / 1000, coins: s.coins, done: i + 1 === L.steps.length }
    if (!again) later(() => api('POST', 'step', b)).then(agree)
    const nextCorner = steps[i + 1]?.corner
    if (nextCorner !== undefined && nextCorner !== s.corner) { k.clear(); if (await k.buttons([['go', '다음으로 가기'], ['rest', '잠깐 쉬기', 'plain']]) === 'rest') { k.pause(); await k.sleep(50) } }
  }
  if (again) later(() => api('POST', 'step', { day: n, again: true }))
  removeHelp?.(); k.close(); await saved(8000); main.replaceChildren(); main.className = ''; $('.preview')?.remove(); window.__step = 'closed'; home(n, !!again)
}

function previewBar(n, step) {
  $('.preview')?.remove()
  const b = h(`<div class="preview"><b>미리 보기 (기록 안 남음)</b><label>단계 <select>${LESSONS[n].steps.map((s, i) => `<option value="${i}" ${i === step ? 'selected' : ''}>${i + 1}. ${s.name}</option>`).join('')}</select></label></div>`)
  $('select', b).onchange = e => location.search = new URLSearchParams({ preview: pet.id, day: n, step: +e.target.value + 1 })
  document.body.append(b)
}

function album(state) {
  const names = { pet: '내 ' + pet.name, name: pet.name + ' 이름표', sign: '가게 간판', letter: '글자 쓰기', free: '자유 그림', cat: '고양이 그림', gift: '손님에게 준 그림', like: '내가 좋아하는 것', fish: '물고기 그림', bird: '새 그림', dog: '강아지 그림', feel: '마음 그림', mood: '오늘 내 기분', bear: '갈색 곰 동물 카드', picnic:'소풍 그림', poster:'가족 소개 포스터', exhibit:'구름 전시회 작품', journey:'여행 그림', story:'햇살 그림책' }
  const a = h('<section class="album" aria-label="앨범"><div class="top"><h1>내 앨범</h1><button class="btn">닫기</button></div><div class="grid"></div></section>')
  for (const d of [...state.drawings].reverse()) {
    const owner=PETS[d.friend]||pet
    names.pet='내 '+owner.name
    names.name=owner.name+' 이름표'
    a.lastElementChild.append(h(`<figure><img loading="lazy" alt="${names[d.kind] || '그림'}" src="${drawingUrl(d)}"><figcaption>${names[d.kind] || '그림'}${d.name ? `, ${+d.name.slice(5, 7)}월 ${+d.name.slice(8, 10)}일` : ''}</figcaption></figure>`))
  }
  if (!state.drawings.length) a.lastElementChild.append(h('<p>아직 그림이 없어요. 첫 그림을 그려 볼까요?</p>'))
  $('.btn', a).onclick = () => a.remove(); document.body.append(a)
}

async function freeDraw(state) {
  const r = await draw({ title: '마음대로 그려요', kind: 'free', draft: state.id && state.id + ':free', colors: ['#F0364B', '#FF8A1F', '#FFC400', '#2EC46B', '#2F6BFF', '#8B4DE8', '#FF7DB5', '#8A5A3C', '#222', '#fff'], done: '앨범에 넣기' })
  if (!r.empty) { later(async () => { await saveDrawing(r.blob, 'free', 0); r.forget() }); await saved(4000) }
}
// 수업을 연다. 소리를 켜려면 아이가 누른 바로 그때 불러야 한다.
async function open(b, alert, n, state, from, again) {
  b.disabled = true; A.wake(); A.sfx.bell()
  if (who === 'guest') {
    try { await api('GET','guest') } catch (e) {
      if (e.status === 401) return guestFront()
      return alert('연결을 확인하고 다시 눌러 주세요.')
    }
  }
  try { await prepare(n) } catch { alert('수업을 불러오지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'); b.disabled = false; return }
  removeHomeHelp?.(); gone(); lesson(n, state, from, again)
}
const myPet = state => { const d = state.drawings.filter(x => x.kind === 'pet' && (!x.friend || x.friend===pet.id)).at(-1); return d ? drawingUrl(d) : svgUrl(pet.art) }

/* 아이의 첫 화면. 친구를 타고 징검다리를 건너 무지개까지 간다. 돌 하나가 한 회차다.
   ended: 방금 마친 회차, again: 다시 하기였는지 */
let removeHomeHelp
async function trail(state, ended, again, page) {
  const ns = Object.keys(LESSONS).map(Number), last = Math.max(...ns), next = ns.find(x => !state.days[x]?.done), now = next ?? last, d = state.days[now]
  const current = weekOf(now), week = page ?? weekOf(ended || now)
  const turn = target => { c.remove(); trail(state, 0, false, target) }
  const j=state.journey
  const nav = `<nav class="weeks"  aria-label="주차 선택">
    ${week > 1 ? '<button class="btn plain" data-prev>‹ 지난주</button>' : ''}
    <button class="btn" data-journey>여행 지도 ${badge(j.memories[j.active].length)}</button><strong>${week}주차</strong>
    ${week < current ? '<button class="btn plain" data-next>다음 주 ›</button>' : ''}
  </nav>`
  const stones = SPOTS.map(([x, y], i) => {
    const n = firstOf(week) + i, done = state.days[n]?.done, kind = done ? 'done' : n === next ? 'next' : 'later', fill = { done: ['#FFE08A', '#FFC933'], next: ['#fff', '#DDE4FF'], later: ['#B9C9F2', '#9DB0E6'] }[kind]
    return `<button class="stone ${kind}" data-n="${n}" style="left:${x}%;top:${y}%" aria-label="${n}회차${done ? ', 다시 하기' : ''}">${stone(fill)}<b>${n}회차</b>${done ? `<i aria-hidden="true">${flower.repeat(Math.min(state.days[n].again || 0, 5))}</i>` : ''}</button>`
  }).join('')
  const title = ended && again ? '다시 해도 재미있었나요?' : ended ? `${ended}회차를 마쳤어요!` : place(j)+' · '+goals[j.goal]
  const note = week < current ? '노란 돌을 누르면 다시 할 수 있어요.' : next ? `${ended && !again ? '다음은 ' : ''}${next}회차, ${LESSONS[next].title}${!ended && week > 1 && next === firstOf(week) ? ' 지난 수업은 ‘지난주’를 눌러 봐요.' : !ended && next > firstOf(week) ? ' 노란 돌을 누르면 다시 할 수 있어요.' : ''}` : finishNote(j)
  if (next) prepare(next).catch(() => {})
  const c = cover(`<div class="river" data-world="${j.world}"><div class="far ${j.goal==='rainbow'?'':'dream'}">${j.goal==='rainbow'?DECO.rainbow:icons[j.goal]}</div><div class="water"></div><div class="bank"></div>${stones}<div class="ride"><div><span>${rider}</span><img alt="${pet.name}${pet.id==='rabbit'?'를':'을'} 타고 있어요" src="${myPet(state)}"></div></div></div>
    <div class="top">${nav}<h1>${title}</h1><p aria-live="polite">${note}</p></div>
    <div class="row">${week < current ? `<button class="btn" data-current>이번 주로 가기</button>` : next ? `<button class="btn" data-go>${d?.step ? '이어서 하기' : `${next}회차 시작하기`}</button>` : ''}<button class="btn plain" data-album>앨범 보기</button><button class="btn plain" data-free>자유롭게 그리기</button><button class="btn plain" data-back>다른 가게로</button></div>`, 'trail')
  $('[data-journey]',c).onclick=()=>travel(state,async()=>{gone();await home()})
  removeHomeHelp?.()
  removeHomeHelp = installHelp({day:now,root:$('.weeks',c),scene:()=>document.querySelector('.draw')?'drawing':document.querySelector('.album')?'album':'home'},false)
  const say = t => $('.top p', c).textContent = t, ride = $('.ride', c), put = n => { [ride.style.left, ride.style.top] = spotOf(n).map(v => v + '%') }
  // 돌 하나씩 폴짝폴짝 건너간다. 되돌아갈 때는 뒤를 본다.
  let at = ended || (week === current ? now : firstOf(week + 1) - 1), busy = false; put(at)
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const hop = async to => {
    while (at !== to && c.isConnected) {
      const dir = to > at ? 1 : -1; ride.firstElementChild.style.scale = `${dir} 1`; at += dir; put(at)
      if (still) continue
      A.sfx.tap(); await ride.firstElementChild.animate([{ translate: '0 0' }, { translate: '0 -34%', offset: .45 }, { translate: '0 0' }], { duration: 520, easing: 'ease-in-out' }).finished
    }
    ride.firstElementChild.style.scale = '1 1'
  }
  const no = (b, t) => { say(t); b.animate([{ rotate: '0deg' }, { rotate: '-4deg' }, { rotate: '4deg' }, { rotate: '0deg' }], 300) }
  c.querySelectorAll('.stone').forEach(b => b.onclick = async () => {
    const n = +b.dataset.n
    if (busy) return
    if (n === next) return start(b)
    if (!state.days[n]?.done) return no(b, LESSONS[n] ? `${next}회차를 마치면 이 돌로 건너갈 수 있어요.` : `${n}회차는 아직 만들고 있어요. 조금만 기다려 주세요!`)
    prepare(n).catch(() => {}); busy = true; await hop(n); busy = false
    if (c.isConnected) parts(n, state, say)
  })
  const start = b => open(b, say, next, state)
  for (const [key, target] of [['prev', week - 1], ['next', week + 1], ['current', current]]) {
    const button = $(`[data-${key}]`, c)
    if (button) button.onclick = () => turn(target)
  }
  if (next && week === current) $('[data-go]', c).onclick = e => start(e.currentTarget)
  $('[data-album]', c).onclick = () => album(state)
  $('[data-back]', c).onclick = async () => { if(pending())return say('저장 중이에요. 조금 뒤 다시 눌러 주세요.'); try{await api('POST','leave',{})}catch{return say('연결을 확인해 주세요.')} removeHomeHelp?.(); session.kid = null; front() }
  $('[data-free]', c).onclick = async () => { await freeDraw(state); gone(); home() }
  if (ended && !again && next === ended + 1) {
    busy = true
    await new Promise(r => setTimeout(r, 900))
    if (!c.isConnected) return
    if (week !== current) {
      if (!still) {
        ride.style.left = '88%'; ride.style.top = '45%'
        await new Promise(r => setTimeout(r, 650))
      }
      if (c.isConnected) turn(current)
    } else { await hop(next); busy = false } }
}
// 마친 회차에서 다시 해 볼 부분을 고른다.
function parts(n, state, say) {
  const L = LESSONS[n], art = { ...pic, ...pet.pic }, picOf = p => p === 'pet' ? `<img alt="" src="${myPet(state)}">` : art[p] || p
  const a = h(`<section class="album parts" role="dialog" aria-label="${n}회차 다시 하기"><div class="top"><h1>${n}회차, 무엇을 다시 해 볼까요?</h1><button class="btn plain" data-close>돌아가기</button></div>
    <div class="cards">${L.parts.map(([name, p], i) => `<button class="card cap" data-i="${i}">${picOf(p)}<span>${name}</span></button>`).join('')}</div><button class="btn" data-all>처음부터 끝까지 다시 하기</button></section>`)
  const go = (b, ids) => { a.querySelectorAll('button').forEach(x => x.disabled = true); open(b, t => { a.remove(); say(t) }, n, state, undefined, ids) }
  $('[data-close]', a).onclick = () => a.remove()
  $('[data-all]', a).onclick = e => go(e.currentTarget, L.steps.map(s => s.id))
  a.querySelectorAll('.card').forEach(b => b.onclick = () => go(b, L.parts[b.dataset.i][2]))
  document.body.append(a)
}

// 첫 화면. ended: 방금 마친 회차
async function home(ended = 0, again = false) {
  const state = await api('GET', 'state')
  if (who === 'child') { if(pet.id!==state.journey.active)setPet(state.journey.active);return trail(state, ended, again) }
  if (who === 'guest') return guestLessons(state, ended)
  const n = previewOf, from = startAt
  const title = ended ? '미리 보기가 끝났어요' : '미리 보기'
  const note = ended ? '기록은 남지 않았어요.' : `${n}회차 ${startAt + 1}단계 “${LESSONS[n].steps[startAt].name}”부터 시작해요. 기록은 남지 않아요.`
  if (!ended) prepare(n).catch(() => {})
  const c = cover(`<div class="front"><img alt="" src="${myPet(state)}"></div>
    <h1>${title}</h1>${note ? `<p>${note}</p>` : ''}<p role="alert"></p>
    <div class="row">${ended ? '' : `<button class="btn" data-go>여기서 시작하기</button>`}<button class="btn plain" data-album>앨범 보기</button><button class="btn plain" data-free>자유롭게 그리기</button><button class="btn plain" data-back>부모 화면으로</button></div>`)
  if (!ended) $('[data-go]', c).onclick = e => open(e.currentTarget, t => $('[role=alert]', c).textContent = t, n, state, from)
  $('[data-album]', c).onclick = () => album(state)
  $('[data-back]', c).onclick = () => { location.href = '/parent' }
  $('[data-free]', c).onclick = async () => { await freeDraw(state); gone(); home(ended) }
}

let startAt = 0, previewOf = 1
session = await api('GET', 'session').catch(() => null)
if (!session) cover('<h1>가게에 연결할 수 없어요</h1><p>Mac mini에서 가게가 켜져 있는지, 아이패드가 인터넷에 연결되어 있는지 확인해 주세요.</p><button class="btn" onclick="location.reload()">다시 연결하기</button>', 'plainwall')
else if(location.pathname === '/guest') { useLocal(blank()); guestFront() }
else if(session.private&&!session.family&&! (session.parent&&q.has('preview'))){
  const c=cover(`<h1>우리 가족 그림 가게</h1><p>처음 쓰는 아이패드는 부모님이 연결해 주세요.</p><strong role="status"></strong><button class="btn" data-pair>기기 연결</button>${session.guest ? '<a class="btn plain" href="/guest">손님으로 체험하기</a>' : ''}<a class="link" href="/parent">부모 화면</a>`,'plainwall')
  let ticket
  const b=$('[data-pair]',c),msg=$('[role=status]',c)
  b.onclick=async()=>{
    b.disabled=true
    try{
      if(ticket){await api('POST','claim',{ticket});location.replace('/');return}
      const r=await api('POST','pair',{})
      ticket=r.ticket
      msg.textContent='부모 화면 → 설정에 '+r.code+' 입력 (3분 안에)'
      b.textContent='승인했어요'
      setTimeout(()=>location.reload(),180000)
    }catch{b.textContent='승인 후 다시 확인'}finally{b.disabled=false}
  }
}
else {
  if (!session.setup) await askPin('부모님이 PIN을 정해 주세요', '숫자 4~8자리예요. 부모 화면을 열 때도 써요.', 'setup', 'PIN 정하기')
  if (PETS[q.get('preview')]) {
    if(session.private?!session.parent:!session.family){location.replace('/parent');throw Error('부모 확인 필요')}
    who = 'preview'; setPet(q.get('preview')); previewOf = LESSONS[q.get('day')] ? +q.get('day') : 1; const steps = LESSONS[previewOf].steps
    startAt = Math.min(Math.max((+q.get('step') || 1) - 1, 0), steps.length - 1)
    useLocal(blank(steps.slice(0, startAt).reduce((a, s) => a + (s.coins || 0), 0))); home()
  } else if (session.kid) { setPet(session.kid); home() } else front()
}
