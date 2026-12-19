const q = o => new URLSearchParams(Object.entries(o).filter(([, v]) => v !== undefined && v !== '')).toString()

// 게스트 체험과 부모 미리 보기는 이 화면 안에서만 기억하고 서버에 아무것도 남기지 않는다.
let local = null, profile=''
export const useLocal = state => { local = state }
const memory = {
  state: () => local, step: () => ({ coins: local.coins }), word: () => ({}), note: () => ({}),
  buy: ({ item, price }) => { if (local.coins < price) throw Error('coins'); local.coins -= price; local.items.push(item); return { coins: local.coins, items: local.items } },
}

export async function api(method, path, body, head = {}) {
  if (local && Object.hasOwn(memory, path)) return memory[path](body)
  const raw = body instanceof Blob
  const r = await fetch('/api/' + path, { method, signal: AbortSignal.timeout(20_000), headers: { 'x-shop': '1', ...(profile?{'x-profile':profile}:{}), ...(raw ? {} : { 'Content-Type': 'application/json' }), ...head }, body: body === undefined ? undefined : raw ? body : JSON.stringify(body) })
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(Error(d.error || '연결이 끊겼어요.'), { status: r.status })
  if(path==='state'&&d.journey)profile=d.id+':'+d.journey.active
  if(path==='leave'||path==='journey')profile=''
  return d
}

// 저장은 뒤에서 순서대로 한다. 아이는 기다리지 않는다. 끊기면 몇 번 더 해 본다.
let chain = Promise.resolve(), waiting = 0
export const pending = () => waiting
export function later(job) {
  waiting++
  return chain = chain.then(async () => {
    for (let i = 0; ; i++) {
      try { return await job() } catch (e) {
        if ((e.status && e.status < 500) || i > 6) { console.warn('저장하지 못함', e); return null }
        await new Promise(r => setTimeout(r, Math.min(1000 * 2 ** i, 15_000)))
      }
    }
  }).finally(() => waiting--)
}
export const saved = ms => Promise.race([chain, new Promise(r => setTimeout(r, ms))])

export async function hear(wav, { slow, ...opt }) {
  // 무엇을 말해도 좋은 물음은 결과를 기다리지 않는다.
  if (opt.word === 'any') { if (!local) later(() => api('POST', 'hear?' + q(opt), wav)); return { verdict: 'yes' } }
  try { return await api('POST', (local ? 'try?' : 'hear?') + q(opt), wav) } catch { return { verdict: 'down' } }
}
export async function saveDrawing(png, kind, day) {
  if (local) { const d = { name: '', kind, url: URL.createObjectURL(png) }; local.drawings.push(d); return d }
  return api('POST', 'drawing?' + q({ kind, day }), png)
}
export const drawingUrl = d => d.url || '/drawings/' + d.name
// 앨범에 남긴 내 목소리 하나. 없으면 null
export async function keptVoice(keep) {
  if (local) return null
  try { const r = await fetch('/api/kept?' + q({ keep }), { signal: AbortSignal.timeout(15_000), headers: { 'x-shop': '1' } }); return r.status === 200 ? await r.arrayBuffer() : null } catch { return null }
}
