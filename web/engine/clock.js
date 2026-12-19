// 멈춤 중에는 시간이 흐르지 않는다.
let paused = false
const waiters = new Set()
export const isPaused = () => paused
export function setPaused(v) { paused = v; if (!v) { waiters.forEach(f => f()); waiters.clear() } }
export const running = () => paused ? new Promise(r => waiters.add(r)) : Promise.resolve()
export async function sleep(ms, signal) {
  let left = ms, last = performance.now()
  while (left > 0 && !signal?.aborted) {
    await new Promise(r => setTimeout(r, Math.min(left, 80)))
    const now = performance.now()
    if (paused) { await running(); last = performance.now() } else { left -= now - last; last = now }
  }
}
