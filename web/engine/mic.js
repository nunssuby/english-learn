import { ctx, wake, session } from './audio.js'
let ready
const FAKE = ['localhost', '127.0.0.1'].includes(globalThis.location?.hostname)

export function toWav(chunks, rate) {
  const n = chunks.reduce((a, c) => a + c.length, 0), all = new Float32Array(n)
  let o = 0; for (const c of chunks) { all.set(c, o); o += c.length }
  const step = rate / 16000, len = Math.floor(n / step), v = new DataView(new ArrayBuffer(44 + len * 2))
  const str = (p, s) => [...s].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0)))
  str(0, 'RIFF'); v.setUint32(4, 36 + len * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true)
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, len * 2, true)
  for (let i = 0; i < len; i++) {
    const a = Math.floor(i * step), b = Math.max(a + 1, Math.floor((i + 1) * step)); let s = 0
    for (let j = a; j < b; j++) s += all[j]
    v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s / (b - a))) * 32767, true)
  }
  return new Blob([v], { type: 'audio/wav' })
}

// 말이 시작되고 잠시 조용해지면 끝난다. 아무 말이 없으면 silence.
// ctl.finish(): 말했으면 바로 끝낸다. ctl.stop(): 그만 듣는다.
export async function listen({ onLevel = () => {}, onStart = () => {}, max = 9000, quiet = 850, giveUp = 6000, ctl = {} } = {}) {
  if (FAKE && window.__mic) return window.__mic()
  let stream; const from = performance.now() + 180
  try {
    session('play-and-record')
    await wake()
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
  } catch { session('playback'); return { status: 'denied' } }
  let src, node
  try {
    if (ctl.stopped) return { status: 'stopped' }
    ready ??= ctx.audioWorklet.addModule(new URL('./recorder-worklet.js', import.meta.url))
    await ready
    src = ctx.createMediaStreamSource(stream); node = new AudioWorkletNode(ctx, 'tap', { numberOfOutputs: 0 })
    const chunks = [], rate = ctx.sampleRate
    let floor = .004, t = 0, voiced = 0, last = 0, spoke = false
    const status = await new Promise(ok => {
      const guard = setTimeout(() => ok(spoke ? 'speech' : 'silence'), max + 2000)
      const end = s => { clearTimeout(guard); ok(s) }
      ctl.end = () => end('stopped'); ctl.finish = () => spoke && end('speech')
      if (ctl.stopped) return end('stopped')
      let started = false
      node.port.onmessage = ({ data }) => {
        if (!started) { started = true; onStart() }
        if (performance.now() < from) return // 시작을 알리는 소리는 듣지 않는다
        chunks.push(data)
        let s = 0; for (const x of data) s += x * x
        const rms = Math.sqrt(s / data.length), ms = data.length / rate * 1000
        t += ms; onLevel(Math.min(1, rms * 9))
        const loud = rms > Math.max(.011, floor * 3)
        if (!loud) floor = floor * .97 + rms * .03
        if (loud) { voiced += ms; last = t; if (voiced > 110) spoke = true } else if (!spoke) voiced = Math.max(0, voiced - ms / 2)
        if (spoke && t - last > quiet) end('speech')
        else if (!spoke && t > giveUp) end('silence')
        else if (t > max) end(spoke ? 'speech' : 'silence')
      }
      src.connect(node)
    })
    return { status, wav: status === 'speech' ? toWav(chunks, rate) : null }
  } catch (e) { console.warn(e); ready = undefined; return { status: 'denied' } }
  finally { ctl.end = ctl.finish = null; try { src?.disconnect(); node?.disconnect() } catch {} ; stream.getTracks().forEach(x => x.stop()); onLevel(0); session('playback'); wake().catch(() => {}) }
}
