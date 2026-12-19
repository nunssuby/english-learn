// 시험용 자동 학생. 서버가 듣는 부분은 흉내 낸다. mode: good | silent | korean | junk | hand | wrong
(async (mode) => {
  const { toWav } = await import('/engine/mic.js')
  const log = [], t0 = performance.now(); let n = 0, last = '', same = 0
  const fake = async () => { return toWav([new Float32Array(24000)], 48000) }
  const realFetch = window.fetch
  window.fetch = async (u, o) => {
    if (String(u).startsWith('/api/hear') || String(u).startsWith('/api/try')) {
      const q = new URL(u, location).searchParams, find = q.get('find')
      const verdict = { good: 'yes', korean: n++ % 3 ? 'korean' : 'unclear', junk: 'unclear', wrong: 'unclear' }[mode] || 'unclear'
      return new Response(JSON.stringify({ id: '', verdict: q.get('word') === 'any' ? 'yes' : verdict, found: find && mode === 'good' ? find.split(',')[n++ % 5] : null }), { headers: { 'Content-Type': 'application/json' } })
    }
    return realFetch(u, o)
  }
  window.__mic = async () => ({ status: 'speech', wav: await fake() })
  const errs = []; addEventListener('error', e => errs.push(e.message)); addEventListener('unhandledrejection', e => errs.push(String(e.reason?.stack || e.reason)))
  const vis = e => e && e.offsetParent !== null, pickOne = a => a[Math.floor(Math.random() * a.length)]
  while (window.__step !== 'closed' && performance.now() - t0 < 900000 && !errs.length) {
    await new Promise(r => setTimeout(r, 25)); if (window.__step === 'closed') break
    if (window.__step !== last) { log.push(window.__step); last = window.__step; same = performance.now() }
    if (performance.now() - same > 120000) { errs.push('막힘: ' + last + ' / ' + document.querySelector('.tray')?.innerText); break }
    const dr = document.querySelector('.draw')
    if (dr) {
      if (dr.dataset.seen) { dr.querySelector('[data-a=done]').click(); continue }
      dr.dataset.seen = 1; const p = dr.querySelector('.paper'), r = p.getBoundingClientRect()
      for (const pot of dr.querySelectorAll('.pot')) { pot.click(); dr.querySelector('.size[data-w="46"]').click(); const y0 = r.top + r.height * (.2 + .6 * Math.random())
        const ev = (t, x, y) => p.dispatchEvent(new PointerEvent(t, { pointerId: 5, pointerType: 'touch', clientX: x, clientY: y, bubbles: true }))
        ev('pointerdown', r.left + r.width * .15, y0); for (let i = 0; i < 30; i++) ev('pointermove', r.left + r.width * (.15 + i * .024), y0 + Math.sin(i) * r.height * .12); ev('pointerup', 0, 0) }
      continue
    }
    const cv = document.querySelector('.cover:not(.portrait)'); if (cv) { cv.querySelector('[data-go]')?.click(); continue }
    const tray = document.querySelector('.tray'); if (!tray) continue
    const hand = [...tray.querySelectorAll('.link')].find(x => x.textContent.includes('손으로')), mic = tray.querySelector('.mic.ready'), cards = [...tray.querySelectorAll('.card')].filter(x => x.tagName === 'BUTTON'), btn = [...tray.querySelectorAll('.btn')], stamps = [...tray.querySelectorAll('.stamp:not(.on)')]
    const bar = tray.querySelector('.slide input'); if (bar && !bar.disabled) { bar.value = +bar.value + 20; bar.dispatchEvent(new Event('input')); continue }
    if (stamps.length) { stamps[0].click(); continue }
    if (mode === 'hand' && hand) { hand.click(); continue }
    if (mic && mode !== 'silent' && !(cards.length && mode !== 'good')) { mic.click(); await new Promise(r => setTimeout(r, 60)); continue }
    if (mode === 'silent' && mic && !cards.length) { const l = tray.querySelector('.link'); if (l && !l.textContent.includes('손으로')) l.click(); continue }
    if (cards.length) { pickOne(cards).click(); for (let i = 0; i < 7; i++) await new Promise(r => setTimeout(r, 25)); if (btn.length && Math.random() < .2) pickOne(btn).click(); continue }
    if (btn.length) btn[0].click()
  }
  return { mode, finished: window.__step === 'closed', sec: Math.round((performance.now() - t0) / 1000), steps: log.length, last, errs }
})
