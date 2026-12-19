import { icon, svgUrl } from '../art/art.js'
const INK = '#3B2A6B'
export const loadImage = url => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url })

// 그림판. 고치거나 채점하지 않는다. 나갔다 와도 그리던 그림이 남는다.
export async function draw({ title, colors, ratio = 4 / 3, base = null, guide = null, kind, draft, done = '다 그렸어요', size = 1400, bg = '#fff', onReady }) {
  const W = size, H = Math.round(size / ratio), el = document.createElement('section')
  el.className = 'draw'; el.setAttribute('aria-label', title)
  el.innerHTML = `<header><span></span><button class="btn plain" data-a="undo" aria-label="되돌리기" style="width:72px;padding:12px">${icon.undo}</button><button class="btn plain" data-a="clear" aria-label="모두 지우기" style="width:72px;padding:12px">${icon.trash}</button><button class="btn" data-a="done">${done}</button></header><nav></nav><div class="paper"><canvas width="${W}" height="${H}"></canvas></div>`
  el.querySelector('header span').textContent = title
  const nav = el.querySelector('nav'), paper = el.querySelector('.paper'), cv = el.querySelector('canvas'), g = cv.getContext('2d')
  paper.style.background = bg; nav.classList.toggle('many', colors.length > 7)
  const baseImg = base && await loadImage(base)
  if (base || guide) { const i = new Image(); i.src = base || guide; i.className = 'over'; i.alt = ''; paper.append(i) }
  let color = colors[0], width = 20, strokes = [], cur = null, pen = 0
  if (draft) try { strokes = JSON.parse(localStorage.getItem('draft:' + draft)) || [] } catch {}
  const keep = () => { if (draft) try { localStorage.setItem('draft:' + draft, JSON.stringify(strokes)) } catch {} }
  const seg = (s, from) => {
    g.strokeStyle = g.fillStyle = s.c; g.lineWidth = s.w; g.lineCap = g.lineJoin = 'round'
    if (s.p.length === 1) { g.beginPath(); g.arc(s.p[0][0], s.p[0][1], s.w / 2, 0, 7); return g.fill() }
    g.beginPath(); const a = Math.max(1, from); g.moveTo(...s.p[a - 1]); for (let i = a; i < s.p.length; i++) g.lineTo(...s.p[i]); g.stroke()
  }
  const paint = () => { g.clearRect(0, 0, W, H); strokes.forEach(s => seg(s, 1)) }
  for (const c of colors) {
    const b = document.createElement('button'); b.className = 'pot'; b.style.background = c; b.setAttribute('aria-label', '물감')
    b.onclick = () => { color = c; mark() }; b.dataset.c = c; nav.append(b)
  }
  for (const w of [9, 20, 46]) {
    const b = document.createElement('button'); b.className = 'size'; b.dataset.w = w; b.setAttribute('aria-label', `굵기 ${w}`)
    b.innerHTML = `<i style="width:${8 + w / 1.7}px;height:${8 + w / 1.7}px"></i>`; b.onclick = () => { width = w; mark() }; nav.append(b)
  }
  const mark = () => { nav.querySelectorAll('.pot').forEach(b => b.classList.toggle('on', b.dataset.c === color)); nav.querySelectorAll('.size').forEach(b => b.classList.toggle('on', +b.dataset.w === width)) }
  mark()
  const at = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * W), Math.round((e.clientY - r.top) / r.height * H)] }
  paper.onpointerdown = e => {
    // 펜슬로 그리는 동안 손바닥이 닿아도 무시한다.
    if (e.pointerType === 'pen') pen = Date.now(); else if (Date.now() - pen < 2500) return
    if (cur) return
    e.preventDefault(); try { paper.setPointerCapture(e.pointerId) } catch {}
    cur = { id: e.pointerId, s: { c: color, w: width, p: [at(e)] } }; strokes.push(cur.s); seg(cur.s, 0)
  }
  paper.onpointermove = e => {
    if (cur?.id !== e.pointerId) return
    if (e.pointerType === 'pen') pen = Date.now()
    const n = cur.s.p.length; for (const x of e.getCoalescedEvents?.() || [e]) cur.s.p.push(at(x))
    if (cur.s.p.length === n) cur.s.p.push(at(e))
    seg(cur.s, n)
  }
  paper.onpointerup = paper.onpointercancel = e => { if (cur?.id === e.pointerId) { cur = null; keep() } }
  el.addEventListener('touchmove', e => { if (e.target.closest('.paper')) e.preventDefault() }, { passive: false })
  const fit = () => {
    const r = el.getBoundingClientRect(), h = el.querySelector('header').offsetHeight, w = Math.min(r.width - 132 - 36, (r.height - h - 36) * ratio)
    paper.style.width = w + 'px'; paper.style.height = w / ratio + 'px'
  }
  document.body.append(el); fit(); addEventListener('resize', fit); paint(); onReady?.()

  await new Promise(ok => el.onclick = e => {
    const b = e.target.closest('[data-a]'); if (!b) return
    if (b.dataset.a === 'undo') { strokes.pop(); paint(); keep() }
    if (b.dataset.a === 'clear') {
      if (b.dataset.sure) { strokes = []; paint(); keep(); delete b.dataset.sure; b.style.background = '' }
      else { b.dataset.sure = 1; b.style.background = '#FF8FB3'; setTimeout(() => { delete b.dataset.sure; b.style.background = '' }, 2500) }
    }
    if (b.dataset.a === 'done') ok()
  })
  const out = document.createElement('canvas'); out.width = W; out.height = H
  const o = out.getContext('2d')
  if (baseImg) {
    o.drawImage(baseImg, 0, 0, W, H); o.globalCompositeOperation = 'multiply'; o.drawImage(cv, 0, 0)
    o.globalCompositeOperation = 'destination-in'; o.drawImage(baseImg, 0, 0, W, H)
  } else { o.fillStyle = bg; o.fillRect(0, 0, W, H); o.drawImage(cv, 0, 0) }
  const blob = await new Promise(ok => out.toBlob(ok, 'image/png'))
  removeEventListener('resize', fit); el.remove()
  // 가장 많이 칠한 색. 손님이 그 색을 알아본다.
  const used = {}; for (const s of strokes) used[s.c] = (used[s.c] || 0) + s.w * s.p.reduce((a, q, i) => a + (i ? Math.hypot(q[0] - s.p[i - 1][0], q[1] - s.p[i - 1][1]) : s.w), 0)
  const main = Object.entries(used).sort((a, b) => b[1] - a[1])[0]?.[0]
  return { blob, kind, main, colors: [...new Set(strokes.map(s => s.c))], empty: !strokes.length, forget: () => localStorage.removeItem('draft:' + draft) }
}
export const letterGuide = ch => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 700" width="1400" height="700"><g fill="none" stroke="#A89CD0" stroke-width="26" stroke-linecap="round" stroke-dasharray="1 44">${[230, 700, 1170].map(x => `<g transform="translate(${x} 350)">${ch}</g>`).join('')}</g><path d="M40 190H1360M40 510H1360" stroke="#D8DEFF" stroke-width="5"/></svg>`)
export const LETTERS = {
  r: '<path d="M-92 -145V150M-92 0Q-75 -166 105 -145"/>',
  l: '<path d="M-15 -274V108Q-15 150 36 150"/>',
  k: '<path d="M-115 -274V150M110 -145L-115 39M-38 -24L122 150"/>',
  j: '<path d="M60 -146V164Q60 315 -100 245M60 -249V-245"/>',
  v: '<path d="M-135 -147L0 148L135 -147"/>',
  w: '<path d="M-174 -147L-86 147L0 -80L86 147L174 -147"/>',
  y: '<path d="M-130 -147L0 130M128 -147L-28 202Q-64 290 -145 245"/>',
  z: '<path d="M-121 -147H121L-121 147H121"/>',
  x: '<path d="M-125 -147L125 147M125 -147L-125 147"/>',
  q: '<ellipse cx="-10" rx="127" ry="148"/><path d="M117 -147V278"/>',
  u: '<path d="M-120 -148V36C-120 193 120 185 120 22M120 -148V148"/>',
  b: '<ellipse cx="10" rx="125" ry="148"/><path d="M-115 -275V148"/>',
  e: '<path d="M-132 -10H132C132 -198 -132 -198 -132 0C-132 145 15 191 111 104"/>',
  h: '<path d="M-120 -275V148M-120 -22C-120 -192 120 -192 120 -32V148"/>',
  o: '<ellipse rx="133" ry="148"/>',
  d: '<ellipse cx="-15" rx="125" ry="148"/><path d="M110 -275V148"/>',
  c: '<path d="M108 -106C-21 -223 -144 -108 -144 0S-21 223 108 106"/>',
  g: '<ellipse cx="-15" rx="125" ry="148"/><path d="M110 -148V155Q110 331 -105 252"/>',
  f: '<path d="M105 -190Q-30 -265 -30 -110V150M-115 -65H90"/>',
  i: '<path d="M0 -55V150M0 -155V-150"/>',
  n: '<path d="M-125 -150V150M-125 -45C-125 -190 125 -190 125 -45V150"/>',
  p: '<path d="M-122 -148V285M-122 -12C-122 -203 130 -203 130 0C130 191 -122 191 -122 -12"/>',
  a: '<circle cx="-20" cy="0" r="150"/><path d="M130 -150V150"/>',
  s: '<path d="M105 -105C60 -175 -110 -170 -105 -80C-100 10 110 -20 110 75C110 170 -70 175 -115 100"/>',
  t: '<path d="M-10 -215V80C-10 160 60 170 95 130M-95 -100H85"/>',
  m: '<path d="M-150 -150V150M-150 -70C-140 -170 0 -180 0 -60V150M0 -60C0 -180 150 -180 150 -60V150"/>',
}
