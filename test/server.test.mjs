import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createServer } from '../server/server.mjs'
import { Auth, Store } from '../server/store.mjs'

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shop-'))
let reply = { en: 'Red.', ko: '레드' }, down = false
const srv = createServer({ dataDir: dir, hear: async (w, l) => { if (down) throw Error('off'); return reply[l] } })
await new Promise(r => srv.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${srv.address().port}`
test.after(() => { srv.close(); srv.closeAllConnections(); fs.rmSync(dir, { recursive: true }) })
let jar = ''
const cookieOf = r => r.headers.get('set-cookie').split(';')[0]
const call = (m, p, b, h = {}) => fetch(base + p, { method: m, headers: { 'x-shop': '1', cookie: jar, ...h }, body: b && !(b instanceof Uint8Array) ? JSON.stringify(b) : b })
const wav = new Uint8Array(Buffer.from('RIFF0000WAVEfmt '))

test('PIN 전에는 아무 기록도 볼 수 없다', async () => {
  for (const p of ['/api/state', '/api/parent', '/recordings/a.wav', '/audio/day1/t_hello.mp3', '/%61udio/day1/t_hello.mp3', '/x/../audio/day1/t_hello.mp3', '/Audio/day1/t_hello.mp3', '/le%C5%BF%C5%BFons/day1.lines.json', '/lessons/day1.lines.json']) assert.ok([401, 404].includes((await call('GET', p)).status), p)
})
test('PIN을 한 번만 정할 수 있다', async () => {
  assert.equal((await call('POST', '/api/setup', { pin: '4826' }, { 'x-forwarded-for': '100.64.0.9' })).status, 403)
  assert.equal((await call('POST', '/api/setup', { pin: '12' })).status, 400)
  const r = await call('POST', '/api/setup', { pin: '4826' })
  assert.equal(r.status, 200); jar = r.headers.get('set-cookie').split(';')[0]
  assert.match(r.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/)
  assert.equal((await call('POST', '/api/setup', { pin: '9999' })).status, 409)
  assert.equal((await call('GET', '/api/state')).status, 401)
})
let family, daughter, son
test('아이가 처음 열 때 비밀번호를 정하고, 다른 비밀번호로는 열 수 없다', async () => {
  assert.equal((await call('POST', '/api/kid', { kid: 'unicorn', pin: '1111', first: true }, { cookie: '' })).status, 401)
  family = jar
  const open = async (kid, pin, first) => call('POST', '/api/kid', { kid, pin, first }, { cookie: family })
  assert.equal((await open('unicorn', '12', true)).status, 400)
  assert.equal((await open('unicorn', '1234')).status, 401)
  const a = await open('unicorn', '1111', true), b = await open('dragon', '2222', true)
  daughter = family + '; ' + cookieOf(a); son = family + '; ' + cookieOf(b)
  assert.equal((await open('unicorn', '3333', true)).status, 409)
  assert.equal((await open('unicorn', '2222')).status, 401)
  assert.equal((await open('dragon', '2222')).status, 200)
  assert.equal((await open('__proto__', '2222', true)).status, 400)
  assert.equal((await call('GET', '/api/state', null, { cookie: cookieOf(a) })).status, 401)
  assert.equal((await (await call('GET', '/api/session', null, { cookie: son })).json()).kid, 'dragon')
  jar = daughter
})
test('수업용 로그인으로는 부모 화면을 볼 수 없다', async () => {
  assert.equal((await call('GET', '/api/parent')).status, 401)
  const { token } = await (await call('POST', '/api/login', { pin: '4826', parent: true })).json()
  const d = await (await call('GET', '/api/parent', null, { 'x-parent': token })).json()
  assert.ok(d.kids.unicorn.heard); assert.ok(!/hash|salt|secret/.test(JSON.stringify(d)))
})
test('다른 사이트가 보낸 요청은 막는다', async () => {
  assert.equal((await fetch(base + '/api/step', { method: 'POST', headers: { cookie: jar }, body: '{}' })).status, 403)
})
test('밖에서 http로 열면 https로 넘긴다', async () => {
  const r = await fetch(base + '/api/state', { headers: { cookie: jar, 'x-forwarded-proto': 'http' }, redirect: 'manual' })
  assert.equal(r.status, 301); assert.match(r.headers.get('location'), /^https:/)
})
test('프로그램 파일은 바뀔 때마다 새 주소로 준다', async () => {
  for (const [page, want] of [['/', ['app.js', 'style.css']], ['/parent.html', ['parent.js']]]) {
    const r = await call('GET', page), html = await r.text()
    assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/)
    for (const f of want) {
      const u = new RegExp(`/v/[0-9a-f]{10}/${f.replace('.', '\\.')}`).exec(html)?.[0]; assert.ok(u, page + f)
      const x = await call('GET', u); assert.equal(x.status, 200); assert.match(x.headers.get('cache-control'), /no-store/)
    }
  }
  const raw = p => fetch(base + p).then(r => r.status)
  assert.equal(await raw('/v/0123456789/lessons/day1.lines.json'), 401)
  assert.equal(await raw('/v/0123456789/audio/day1/t_hello.mp3'), 401)
})
test('폴더 밖의 파일은 주지 않는다', async () => {
  for (const p of ['/..%2fdata%2fstate.json', '/%2e%2e/package.json', '/recordings/..%2fstate.json']) assert.ok([403, 404].includes((await call('GET', p)).status), p)
})
test('답을 듣고 판단하고 녹음을 남긴다', async () => {
  const r = await (await call('POST', '/api/hear?day=1&word=red&ask=x', wav)).json()
  assert.equal(r.verdict, 'yes'); assert.equal((await call('GET', `/recordings/${r.id}.wav`)).status, 200)
  reply = { en: 'Balgang', ko: '빨강' }
  assert.equal((await (await call('POST', '/api/hear?day=1&word=red', wav)).json()).verdict, 'korean')
  reply = { en: 'Clap', ko: '' }
  assert.equal((await (await call('POST', '/api/hear?day=1&find=jump,clap', wav)).json()).found, 'clap')
})
test('음성 인식이 꺼져도 수업이 이어지게 알려준다', async () => {
  down = true; assert.equal((await (await call('POST', '/api/hear?day=1&word=red', wav)).json()).verdict, 'down'); down = false
})
test('코인은 같은 단계에서 한 번만 받는다', async () => {
  const s = { day: 1, id: 'a', step: 1, sec: 3, coins: 3 }
  await call('POST', '/api/step', s)
  assert.equal((await (await call('POST', '/api/step', s)).json()).coins, 3)
  assert.equal((await call('POST', '/api/buy', { item: 'plant', price: 4 })).status, 400)
  assert.equal((await (await call('POST', '/api/buy', { item: 'plant', price: 3 })).json()).coins, 0)
})
test('배운 말은 회차로 센다', async () => {
  const word = async (day, level) => { await call('POST', '/api/word', { word: 'red', level, day }); return (await (await call('GET', '/api/state')).json()).words.red }
  assert.deepEqual((({ box, level, n, due }) => ({ box, level, n, due }))(await word(1, 0)), { box: 0, level: 0, n: 1, due: 2 })
  assert.equal((await word(2, 0)).due, 5)
  const hard = await word(2, 3); assert.deepEqual([hard.box, hard.level, hard.due], [0, 3, 3])
  assert.equal((await word(2, 1)).level, 3)
})
test('대본마다 목소리가 있다', () => {
  const dir = new URL('../web/', import.meta.url), read = f => JSON.parse(fs.readFileSync(new URL(`lessons/${f}.lines.json`, dir)))
  for (const f of fs.readdirSync(new URL('lessons/', dir)).filter(x => x.endsWith('.lines.json')).map(x => x.slice(0, -11)))
    for (const [k, v] of Object.entries(read(f))) {
      if (typeof v === 'string') assert.ok(Array.isArray(read(v)[k]), `${f} ${k}`)
      else assert.ok(fs.existsSync(new URL(`audio/${f}/${k}.mp3`, dir)), `${f} ${k}`)
    }
})
test('소리 파일을 조각으로 보낸다', async () => {
  const r = await call('GET', '/lessons/day1.lines.json', null, { range: 'bytes=0-3' })
  assert.equal(r.status, 206); assert.equal((await r.arrayBuffer()).byteLength, 4)
})
test('두 아이의 기록은 섞이지 않는다', async () => {
  const as = (who, m, p, b) => call(m, p, b, { cookie: who })
  await as(son, 'POST', '/api/step', { day: 1, id: 'b', step: 7, sec: 3, coins: 3 })
  const get = async who => (await as(who, 'GET', '/api/state')).json(), d = await get(daughter), s = await get(son)
  assert.deepEqual([d.days[1].step, d.coins, s.days[1].step, s.coins], [1, 0, 7, 3])
  const { id } = await (await as(son, 'POST', '/api/hear?day=1&word=any', wav)).json()
  assert.equal((await as(son, 'GET', `/recordings/${id}.wav`)).status, 200)
  assert.equal((await as(daughter, 'GET', `/recordings/${id}.wav`)).status, 404)
  const { token } = await (await call('POST', '/api/login', { pin: '4826', parent: true })).json()
  assert.equal((await call('GET', `/recordings/${id}.wav?kid=dragon&p=${token}`)).status, 200)
})
test('다시 하기는 횟수만 세고 처음 기록과 코인은 그대로 둔다', async () => {
  const state = async () => (await call('GET', '/api/state')).json()
  await call('POST', '/api/step', { day: 9, again: true }); assert.equal((await state()).days[9].again, undefined)
  await call('POST', '/api/step', { day: 9, id: 'a', step: 1, sec: 5, coins: 3, done: true }); const a = await state()
  await call('POST', '/api/step', { day: 9, again: true, id: 'b', step: 5, sec: 5, coins: 3 }); const b = await state()
  assert.equal(b.days[9].again, 1); assert.equal(b.coins, a.coins); assert.deepEqual({ ...b.days[9], again: undefined }, { ...a.days[9], again: undefined })
})
test('아이는 자기가 앨범에 남긴 목소리만 다시 듣는다', async () => {
  assert.equal((await call('GET', '/api/kept?keep=firstday')).status, 404)
  const { id } = await (await call('POST', '/api/hear?word=any&keep=firstday&day=1', wav)).json(); assert.ok(id)
  const r = await call('GET', '/api/kept?keep=firstday'); assert.equal(r.status, 200); assert.deepEqual(new Uint8Array(await r.arrayBuffer()), wav)
  for (const p of ['/api/kept', '/api/kept?keep=', '/api/kept?keep=../state']) assert.equal((await call('GET', p)).status, 404, p)
  assert.equal((await call('GET', '/api/kept?keep=firstday', undefined, { cookie: '' })).status, 401)
})
const snapshot = () => fs.readdirSync(dir, { recursive: true }).sort().map(f => { const x = path.join(dir, f), st = fs.statSync(x); return st.isFile() ? f + fs.readFileSync(x, 'base64') : f }).join()
test('게스트와 미리 보기는 아무것도 남기지 않는다', async () => {
  const { token } = await (await call('POST', '/api/login', { pin: '4826', parent: true })).json()
  assert.equal((await call('POST', '/api/guest', {}, { cookie: '' })).status, 403)
  assert.equal((await call('POST', '/api/guestmode', { on: true })).status, 401)
  await call('POST', '/api/guestmode', { on: true }, { 'x-parent': token })
  const g = { cookie: cookieOf(await call('POST', '/api/guest', {}, { cookie: '' })) }, before = snapshot()
  reply = { en: 'Red.', ko: '' }
  assert.equal((await (await call('POST', '/api/try?word=red', wav, g)).json()).verdict, 'yes')
  assert.equal((await (await call('POST', '/api/try?word=red', wav, { cookie: family })).json()).verdict, 'yes')
  assert.equal((await call('GET', '/lessons/day1.lines.json', null, g)).status, 200)
  for (const p of ['/v/0123456789/audio/day1.dragon/u_hello.mp3','/audio/day1.rabbit/u_hello.mp3','/audio/day2/u_hello.mp3','/audio/day3/u_hello.mp3']){
    const media=await call('GET',p,null,g)
    assert.equal(media.status,200,p)
    assert.match(media.headers.get('cache-control'),/no-store/)
  }
  assert.equal((await call('GET','/v/0123456789/audio/day4/u_hello.mp3',null,g)).status,401)
  for (const [m, p] of [['GET', 'state'], ['POST', 'step'], ['POST', 'hear'], ['POST', 'drawing'], ['POST', 'kid'], ['GET', 'parent'], ['POST', 'erase'], ['POST', 'kidpin']]) assert.equal((await call(m, '/api/' + p, m === 'POST' ? {} : null, g)).status, 401, p)
  assert.equal((await call('POST', '/api/try?word=red', wav, { cookie: '' })).status, 401)
  assert.equal(snapshot(), before)
  for (let i = 0; i < 60; i++) await call('POST', '/api/try?word=red', wav, g)
  assert.equal((await (await call('POST', '/api/try?word=red', wav, g)).json()).verdict, 'down')
  await call('POST', '/api/guestmode', { on: false }, { 'x-parent': token })
  assert.equal((await call('GET', '/lessons/day1.lines.json', null, g)).status, 401)
})
test('부모가 비밀번호를 지우면 열려 있던 가게도 닫히고 새로 정할 수 있다', async () => {
  const { token } = await (await call('POST', '/api/login', { pin: '4826', parent: true })).json()
  await call('POST', '/api/kidpin', { kid: 'dragon' }, { 'x-parent': token })
  assert.equal((await call('GET', '/api/state', null, { cookie: son })).status, 401)
  son = family + '; ' + cookieOf(await call('POST', '/api/kid', { kid: 'dragon', pin: '5555', first: true }, { cookie: family }))
  assert.equal((await (await call('GET', '/api/state', null, { cookie: son })).json()).coins, 3)
})
test('아이 비밀번호를 여러 번 틀려도 다른 아이는 열 수 있다', async () => {
  for (let i = 0; i < 5; i++) await call('POST', '/api/kid', { kid: 'dragon', pin: '0000' }, { cookie: family })
  assert.equal((await call('POST', '/api/kid', { kid: 'dragon', pin: '5555' }, { cookie: family })).status, 429)
  assert.equal((await call('POST', '/api/kid', { kid: 'unicorn', pin: '1111' }, { cookie: family })).status, 200)
})
test('한 아이를 처음으로 되돌려도 다른 아이와 비밀번호는 남는다', async () => {
  const { token } = await (await call('POST', '/api/login', { pin: '4826', parent: true })).json()
  assert.equal((await call('POST', '/api/erase', { kid: 'unicorn' }, { 'x-parent': token })).status, 200)
  assert.equal((await call('POST', '/api/erase', {}, { 'x-parent': token })).status, 400)
  assert.deepEqual(fs.readdirSync(path.join(dir, 'kids/unicorn/recordings')), [])
  assert.equal(new Store(path.join(dir, 'kids/dragon')).s.coins, 3)
  assert.deepEqual((await (await call('GET', '/api/state')).json()).days, {})
  assert.equal((await (await call('GET', '/api/session')).json()).setup, true)
})
test('밖에서 틀려도 집에서는 열리고, 밖은 점점 오래 잠긴다', async t => {
  const out = { 'x-forwarded-for': '203.0.113.7' }, real = Date.now; let now = real()
  t.after(() => { Date.now = real }); Date.now = () => now
  const miss = async () => { for (let i = 0; i < 5; i++) await call('POST', '/api/login', { pin: '0000' }, out) }
  const ok = async () => (await call('POST', '/api/login', { pin: '4826' }, out)).status
  await miss(); assert.equal(await ok(), 429)
  assert.equal((await call('POST', '/api/login', { pin: '4826' })).status, 200)
  now += 61_000; await miss(); now += 61_000; assert.equal(await ok(), 429)
  now += 200_000; assert.equal(await ok(), 200)
})
test('PIN을 다섯 번 틀리면 잠긴다', async () => {
  for (let i = 0; i < 5; i++) await call('POST', '/api/login', { pin: '0000' })
  assert.equal((await call('POST', '/api/login', { pin: '4826' })).status, 429)
})

test('프로필이 없던 때의 기록은 따로 옮기고 PIN은 이어 쓴다', () => {
  const old = fs.mkdtempSync(path.join(os.tmpdir(), 'shop-')), a = Auth.hash('4826')
  fs.mkdirSync(path.join(old, 'recordings')); fs.writeFileSync(path.join(old, 'recordings/x.wav'), 'x')
  fs.writeFileSync(path.join(old, 'state.json'), JSON.stringify({ pin: a, secret: 'ab', days: { 1: { step: 4 } }, coins: 3 }))
  const auth = new Auth(old), box = fs.readdirSync(old).find(f => f.startsWith('old-'))
  assert.ok(auth.checkPin('4826')); assert.equal(auth.s.secret, 'ab'); assert.equal(JSON.parse(fs.readFileSync(path.join(old, 'state.json'))).days, undefined)
  assert.ok(fs.existsSync(path.join(old, box, 'recordings/x.wav'))); assert.equal(fs.readdirSync(old).filter(f => f.startsWith('old-')).length, 1)
  new Auth(old); assert.equal(fs.readdirSync(old).filter(f => f.startsWith('old-')).length, 1)
  fs.rmSync(old, { recursive: true })
})
