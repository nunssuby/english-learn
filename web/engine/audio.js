import { running } from './clock.js'
export const FAST = ['localhost', '127.0.0.1'].includes(globalThis.location?.hostname) && !!localStorage.getItem('__fast')
export const ctx = typeof window === "undefined" ? null : new (window.AudioContext || window.webkitAudioContext)()
// 아이패드는 마이크를 한 번 켜면 꺼진 뒤에도 소리를 작게 낸다.
// 듣는 동안에만 녹음 겸용 모드로 두고, 끝나면 재생 모드로 되돌린다. (Safari에만 있는 기능)
export const session = type => { try { if (globalThis.navigator?.audioSession) navigator.audioSession.type = type } catch (e) { console.warn('소리 모드', e) } }
session('playback')
const cache = new Map()
let where = key => key, turn = 0
const live = new Set()
export const setVoices = f => where = f
export const wake = () => ctx.state === 'running' ? Promise.resolve() : ctx.resume()

export const decode = buf => new Promise((ok, no) => { ctx.decodeAudioData(buf, ok, no)?.catch?.(no) })
export async function load(url) {
  if (!cache.has(url)) cache.set(url, fetch(url).then(r => { if (!r.ok) throw Error(url); return r.arrayBuffer() }).then(decode).catch(e => { cache.delete(url); throw e }))
  return cache.get(url)
}
// 한 번에 여섯 개씩만 받아서, 지금 필요한 소리가 줄을 서지 않게 한다.
export async function preload(urls) {
  const left = [...urls]
  await Promise.all(Array.from({ length: 6 }, async () => { while (left.length) await load(left.shift()).catch(() => {}) }))
}

// 소리는 한 번에 하나만 난다. 새 소리가 시작되면 앞의 소리는 멈춘다. 끝까지 들었으면 true.
export const hush = () => { turn++; for (const s of live) try { s.stop() } catch {} }
const take = () => { hush(); return turn }
export async function playBuffer(buf, { gain = 1, me = take(), duringHelp = false } = {}) {
  if (!duringHelp) await running()
  if (me !== turn) return false
  if (FAST) { await new Promise(r => setTimeout(r, 12)); return me === turn }
  if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 400))])
  if (me !== turn) return false
  return new Promise(ok => {
    const s = ctx.createBufferSource(), g = ctx.createGain()
    s.buffer = buf; g.gain.value = gain; s.connect(g).connect(ctx.destination)
    s.onended = () => { live.delete(s); ok(me === turn) }
    live.add(s); s.start()
  })
}
export async function play(key, opt) {
  const me = take()
  try { return await playBuffer(await load(where(key)), { ...opt, me }) } catch (e) { window.dispatchEvent(new Event('shop-audio-error')); console.warn('소리 없음', key, e); return true }
}

const tone = (f, t, len, type = 'sine', vol = .16) => {
  const o = ctx.createOscillator(), g = ctx.createGain(), at = ctx.currentTime + t
  o.type = type; o.frequency.value = f; o.connect(g).connect(ctx.destination)
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .01); g.gain.exponentialRampToValueAtTime(.001, at + len)
  o.start(at); o.stop(at + len + .02)
}
export const sfx = {
  tap: () => tone(620, 0, .08),
  good: () => [523, 659, 784].forEach((f, i) => tone(f, i * .08, .28)),
  coin: () => { tone(988, 0, .1, 'triangle'); tone(1319, .09, .35, 'triangle') },
  mic: () => tone(440, 0, .12),
  stamp: () => { tone(110, 0, .16, 'square', .12); tone(70, 0, .22) },
  knock: () => [0, .22, .44].forEach(t => { tone(170, t, .09, 'triangle', .5); tone(95, t, .12, 'sine', .5) }),
  bell: () => [1568, 2093].forEach((f, i) => tone(f, i * .12, .7, 'sine', .1)),
}
