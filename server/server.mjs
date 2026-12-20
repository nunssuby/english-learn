import {choose,lock,report,recordPair} from './adaptive.mjs'
import {splitTiles} from '../web/lessons/month2.js'
import lessons from '../web/lessons/index.js'
import {privateHome} from './private.mjs'
import {attach,view,change,remember} from './journey.mjs'
import { onVoiceFailure } from './voice-watch.mjs'
import { issues, slack, deliver } from './issues.mjs'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import crypto from 'node:crypto'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { Auth, KIDS, Store } from './store.mjs'
import { judge, WORDS, findWord } from '../web/engine/match.js'
import { nextReview, metAt } from '../web/engine/review.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const WEB = path.join(ROOT, 'web')
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.mp3': 'audio/mpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json' }
const CSP = "default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; frame-src https://www.youtube-nocookie.com; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
const PAGE = { 'Content-Security-Policy': CSP, 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Permissions-Policy': 'microphone=(self), camera=(self)', 'X-Content-Type-Options': 'nosniff' }

export const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date())

// quick: 짧은 낱말은 듣는 폭을 줄여 빨리 알아듣는다(약 1.2초 → 0.7초).
export async function whisper(wav, language, prompt, quick = false, url = process.env.WHISPER_URL || 'http://127.0.0.1:8791/inference') {
  const f = new FormData()
  f.set('file', new Blob([wav], { type: 'audio/wav' }), 'a.wav')
  for (const [k, v] of Object.entries({ language, prompt, response_format: 'json', temperature: '0', ...(quick ? { audio_ctx: '1024', temperature_inc: '0' } : {}) })) f.set(k, v)
  const r = await fetch(url, { method: 'POST', body: f, signal: AbortSignal.timeout(9000) })
  if (!r.ok) throw Error('whisper ' + r.status)
  const t = (await r.json()).text.replace(/\s+/g, ' ').trim()
  // 짧은 말을 들을 때 같은 낱말을 되풀이해서 적는 일이 있다. 한 번만 남긴다.
  return /^[\[(].*[\])]$/.test(t) ? '' : t.replace(/\b([a-z']+)(?:[,.!? ]+\1\b)+/gi, '$1')
}

// 프로그램 파일이 바뀌면 주소(/v/…/)도 바뀐다. 아이패드나 Cloudflare가 저장해 둔 옛 파일과 섞이지 않는다.
export const stamp = (re = /\.(js|css)$/) => {
  const list = fs.readdirSync(WEB, { recursive: true }).filter(f => re.test(f)).sort()
  return crypto.createHash('sha1').update(list.map(f => f + fs.statSync(path.join(WEB, f)).mtimeMs).join()).digest('hex').slice(0, 10)
}

export function createServer({ dataDir, origin, inviteHash, hear = whisper, notify = slack, voiceNotify, requireExisting = false }) {
  if (requireExisting) {
    const ready = file => fs.existsSync(file) && JSON.parse(fs.readFileSync(file,'utf8'))
    const account = ready(path.join(dataDir,'state.json'))
    if (!account?.pin || !account.secret || !KIDS.every(k=>ready(path.join(dataDir,'kids',k,'state.json'))?.id))
      throw Error('기존 가족 기록 확인 필요')
  }
  const auth = new Auth(dataDir), stores = Object.fromEntries(KIDS.map(k => [k, new Store(path.join(dataDir, 'kids', k))]))
  for (const k of KIDS) attach(stores[k],k)
  const voiceFailed = onVoiceFailure(voiceNotify)
  const parents = new Map()
  // 밖에서 온 시도와 Mac mini에서 직접 한 시도를 따로 센다. 밖에서 누가 마구 틀려도 집에서는 열 수 있다.
  const tries = auth.s.home ? (auth.s.home.tries ??= {}) : {}
  const away = req => !!req.headers['x-forwarded-for']

  const body = (req, max) => new Promise((ok, no) => {
    const parts = []; let n = 0
    req.on('data', c => { n += c.length; if (n > max) { no(Object.assign(Error('too big'), { code: 413 })); req.destroy() } else parts.push(c) })
    req.on('end', () => ok(Buffer.concat(parts))); req.on('error', no)
  })
  const send = (res, code, data, head = {}) => {
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...head })
    res.end(JSON.stringify(data))
  }
  const file = (req, res, full, cache) => {
    fs.stat(full, (err, st) => {
      if (err || !st.isFile()) return send(res, 404, { error: 'not found' })
      const head = { 'Content-Type': TYPES[path.extname(full)] || 'application/octet-stream', 'Cache-Control': cache, 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff' }
      // Safari는 소리 파일을 조각으로 나누어 요청한다.
      const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '')
      if (m && (m[1] || m[2])) {
        const a = m[1] ? +m[1] : Math.max(0, st.size - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1
        if (a > b) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end() }
        res.writeHead(206, { ...head, 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Content-Length': b - a + 1 })
        return fs.createReadStream(full, { start: a, end: b }).pipe(res)
      }
      res.writeHead(200, { ...head, 'Content-Length': st.size })
      fs.createReadStream(full).pipe(res)
    })
  }
  const cookie = req => Object.fromEntries((req.headers.cookie || '').split(/; */).map(x => x.split('=')))
  // 네 가지 손님: 부모 PIN을 넣은 기기(family), 비밀번호를 넣은 아이(kidOf), 체험하는 게스트(guest), 부모 화면(parent)
  if(auth.s.home&&!origin)throw Error('가족 전용 설정 필요')
  const family = req => home ? !!home.device(req) : cookie(req).shop === auth.family()
  const kidOf = req => { if (!family(req)) return null; const c = cookie(req).kid; return KIDS.find(k => auth.s.kids[k] && (!home||home.device(req).kids.includes(k)) && c === childKey(req,k)) || null }
  // 기존 PIN 모드의 공개 여부는 가족 전용으로 이관하지 않는다.
  const guestConfig = () => home ? auth.s.home : auth.s
  const guestOpen = () => guestConfig().guest === true
  let guestKey = crypto.randomUUID()
  const guest = req => guestOpen() && cookie(req).guest === guestKey
  const parent = req => {
    if(home)return home.parent(req)
    const t = req.headers['x-parent'] || new URL(req.url, 'http://x').searchParams.get('p')
    return t && parents.get(t) > Date.now()
  }
  const tryPin = (name, check) => {
    const t = tries[name] ??= { fails: 0, until: 0, locks: 0 }
    if (Date.now() < t.until) return 'locked'
    if (check()) { Object.assign(t, { fails: 0, locks: 0 }); return 'ok' }
    // 다섯 번 틀릴 때마다 1분, 4분, 16분, 64분으로 길어지고 하루가 가장 길다.
    if (++t.fails >= 5) { t.fails = 0; t.until = Date.now() + Math.min(60_000 * 4 ** t.locks++, 86_400_000) }
    return 'no'
  }
  const setCookie = (req, name, value, age) => `${name}=${value}; HttpOnly; SameSite=${name === 'guest' ? 'Lax' : 'Strict'}; Path=/; Max-Age=${age}${req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}`
  const home=origin?privateHome({origin,inviteHash,auth,body,send,cookie,setCookie}):null
  const visits=new Map()
  function childKey(req,k){
    if(!home)return auth.kid(k)
    const visit=visits.get(home.device(req)?.id)
    if(!visit || visit.until<=Date.now())return null
    return auth.sign(visit.key+auth.kid(k))
  }
  const YEAR = 15_552_000
  const openFamily = (req, res, data = { ok: true }) => send(res, 200, data, { 'Set-Cookie': setCookie(req, 'shop', auth.family(), YEAR) })
  const pinOk = pin => typeof pin === 'string' && /^\d{4,8}$/.test(pin)

  // 게스트의 말은 저장하지 않는다. 한 사람이 10분에 60번, 한꺼번에 두 사람까지만 듣는다.
  const heardBy = new Map(); let guestsNow = 0
  const guestMay = req => {
    const ip = req.headers['cf-connecting-ip'] || req.socket.remoteAddress, now = Date.now()
    if (heardBy.size > 5000) heardBy.clear()
    const list = (heardBy.get(ip) || []).filter(t => now - t < 600_000); heardBy.set(ip, list)
    if (list.length >= 60 || guestsNow >= 2) return false
    list.push(now); return true
  }
  const understand = async (q, wav) => {
    const keys = (q.get('find') || '').split(',').filter(k => Object.hasOwn(WORDS, k)), word = q.get('word')
    const spec = Object.hasOwn(WORDS, word) ? WORDS[word] : WORDS.any
    const row = { word: word || keys.join(','), en: '', ko: '', verdict: 'unclear' }
    try {
      const hint = (keys.length ? keys.flatMap(k => WORDS[k].say) : spec.say || spec.hint || ['Hello', "I'm"]).join(', ')
      const hit = () => keys.length ? findWord(keys, row) : judge(spec, row) === 'yes'
      const short = keys.length || (!spec.any && !spec.pattern)
      if (short) row.en = await hear(wav, 'en', hint, true)
      if (!short || !hit()) row.en = await hear(wav, 'en', hint)
      if (!hit() && !spec.any) row.ko = await hear(wav, 'ko', '', true)
      if (keys.length) { row.found = findWord(keys, row); row.verdict = row.found ? 'yes' : 'unclear' } else row.verdict = judge(spec, row)
    } catch { row.verdict = 'down' }
    return row
  }
  const isWav = wav => wav.subarray(0, 4).toString() === 'RIFF'

  const api = {
    ...home?.routes,
    'GET session': (req, res) => {
      const f = family(req)
      if(home)return send(res,200,{private:true,setup:true,family:f,guest:guestOpen(),kid:kidOf(req),registered:home.ready(),parent:parent(req),pins:f?Object.fromEntries(home.device(req).kids.map(k=>[k,!!auth.s.kids[k]])):undefined})
      send(res, 200, { setup: !!auth.s.pin, family: f, guest: guestOpen(), kid: kidOf(req), ...(f ? { pins: Object.fromEntries(KIDS.map(k => [k, !!auth.s.kids[k]])) } : {}) })
    },
    'POST setup': async (req, res) => {
      const { pin } = JSON.parse(await body(req, 1000))
      // 다른 기기가 먼저 PIN을 정하지 못하게 한다. Tailscale이나 Cloudflare를 거치면 이 머리글이 붙는다.
      if (away(req)) return send(res, 403, { error: '첫 PIN은 Mac mini에서 정해 주세요. Mac mini에서 http://localhost:8787 을 열면 돼요.' })
      if (auth.s.pin) return send(res, 409, { error: '이미 PIN이 있어요.' })
      if (!pinOk(pin)) return send(res, 400, { error: '숫자 4~8자리로 정해 주세요.' })
      auth.setPin(pin); openFamily(req, res)
    },
    'POST login': async (req, res) => {
      const { pin, parent: p } = JSON.parse(await body(req, 1000))
      const r = tryPin(away(req) ? 'away' : 'home', () => auth.checkPin(pin))
      if (r !== 'ok') return send(res, r === 'locked' ? 429 : 401, { error: r === 'locked' ? '여러 번 틀려서 잠겼어요. 조금 뒤에 다시 하거나 Mac mini에서 열어 주세요.' : 'PIN이 달라요.' })
      if (!p) return openFamily(req, res)
      const t = crypto.randomBytes(24).toString('hex')
      parents.set(t, Date.now() + 60 * 60_000); openFamily(req, res, { token: t })
    },
    // 아이가 자기 가게를 연다. 열두 시간이 지나면 비밀번호를 다시 묻는다. 비밀번호가 없으면 지금 넣은 것이 비밀번호가 된다.
    'POST kid': async (req, res) => {
      if (!family(req)) return send(res, 401, { error: 'login' })
      const { kid, pin, first } = JSON.parse(await body(req, 1000))
      if(home&&(!home.device(req)?.kids.includes(kid)||first))return send(res,403,{error:'부모님이 코드를 먼저 정해 주세요.'})
      if (!KIDS.includes(kid)) return send(res, 400, { error: 'kid' })
      if (first) {
        if (auth.s.kids[kid]) return send(res, 409, { error: '이미 비밀번호가 있어요.' })
        if (typeof pin !== 'string' || !/^\d{4}$/.test(pin)) return send(res, 400, { error: '숫자 네 개로 정해 주세요.' })
        auth.setKid(kid, pin)
      } else {
        const r = tryPin('kid:' + kid, () => auth.checkKid(kid, pin))
        if(home){auth.s.home.tries=tries;auth.save()}
        if (r !== 'ok') return send(res, r === 'locked' ? 429 : 401, { error: r === 'locked' ? '여러 번 틀렸어요. 조금 뒤에 다시 하거나 부모님께 말해 주세요.' : '비밀번호가 달라요. 다시 해 볼까요?' })
      }
      if(home) visits.set(home.device(req).id,{key:crypto.randomUUID(),until:Date.now()+1800000})
      send(res, 200, { ok: true }, { 'Set-Cookie': setCookie(req, 'kid', childKey(req,kid), home?7200:43_200)+(home?'; Secure':'') })
    },
    'POST leave': (req,res)=>{
      if(home) visits.delete(home.device(req)?.id)
      send(res,200,{ok:true},{'Set-Cookie':setCookie(req,'kid','',0)})
    },
    'GET guest': (req, res) => guest(req) ? send(res,200,{ok:true}) : send(res,401,{error:'체험이 끝났어요.'}),
    'POST guest': (req, res) => guestOpen() ? send(res, 200, { ok: true }, { 'Set-Cookie': setCookie(req, 'guest', guestKey, 86_400) + (home && req.headers['x-forwarded-proto'] !== 'https' ? '; Secure' : '') }) : send(res, 403, { error: '지금은 체험을 쉬고 있어요.' }),
    // 기록을 남기지 않고 듣기만 한다. 게스트 체험과 부모 미리 보기에서 쓴다.
    // 거울이 안 보일 때의 카메라 상태. 사진이 아니라 숫자와 이름뿐이고, 우리 집 기기만 남길 수 있다.
    'POST camera': async (req, res) => {
      if (!family(req)) return send(res, 401, { error: 'login' })
      const b = JSON.parse(await body(req, 3000)), f = path.join(dataDir, 'camera.log')
      if (fs.statSync(f, { throwIfNoEntry: false })?.size > 300_000) fs.renameSync(f, f + '.old')
      fs.appendFileSync(f, JSON.stringify({ at: new Date().toISOString(), ...b, device: (req.headers['user-agent'] || '').slice(0, 200) }) + '\n', { mode: 0o600 }); send(res, 200, { ok: true })
    },
    'POST try': async (req, res, url) => {
      const own = home?parent(req):family(req)
      if (!own && (home || !guest(req))) return send(res, 401, { error: 'login' })
      if (!own && !guestMay(req)) return send(res, 200, { verdict: 'down' })
      if (!own) guestsNow++
      try {
        const wav = await body(req, 500_000)
        if (!isWav(wav)) return send(res, 400, { error: 'wav' })
        const { verdict, found, en, ko } = await understand(url.searchParams, wav)
        send(res, 200, { verdict, found, en, ko })
      } finally { if (!own) guestsNow-- }
    },
  }
  const day = (store, n) => store.s.days[n] ??= { step: 0, steps: {}, stamps: [], marks: [], started: today() }
  const reports = issues({send,body,hear,notify,pick:b=>pick(b)})
  const childApi = {
    'POST english-plan': async (req,res,url,store) => {
      const {day:n}=JSON.parse(await body(req,500)),s=store.s
      if(!Number.isInteger(n)||n<21||n>40||!s.days[n-1]?.done||s.days[n]?.done)return send(res,400,{error:'수업 순서를 확인해 주세요.'})
      const {mode,played}=lock(s,n,today())
      store.save()
      send(res,200,{mode,played})
    },
    'POST english-pair': async (req,res,url,store) => {
      const b=JSON.parse(await body(req,500)),n=b.day,d=store.s.days[n]
      if(!Number.isInteger(n)||n<21||n>40||!d||d.done||lessons[n].steps[d.step]?.id!=='pair'||
        !recordPair(store.s,b,today()))return send(res,400,{error:'글자 짝 순서를 확인해 주세요.'})
      store.save()
      send(res,200,{ok:true})
    },
    'POST observe': async (req,res,url,store) => {
      const b=JSON.parse(await body(req,2000))
      if (!Number.isInteger(b.day) || b.day<1 || !/^[a-z0-9_-]{1,40}$/i.test(b.step)
        || !/^[a-z0-9_-]{1,40}$/i.test(b.target) || !['듣기','말하기','읽기','쓰기 연습'].includes(b.area)
        || !['혼자','도움 뒤','미확인','연습'].includes(b.result)) return send(res,400,{error:'observation'})
      if(b.slots!==undefined){
        const word=lessons[b.day]?.plan?.read?.[0]
        if(b.day<21 || b.day>40 || b.step!=='build' || b.area!=='읽기' || b.target!==word ||
          !Array.isArray(b.slots) || b.slots.length!==splitTiles(word).length ||
          b.slots.some(x=>!['혼자','도움 뒤','연습'].includes(x)))return send(res,400,{error:'slots'})
      }
      const rows=store.s.observations ??= []
      if (!b.again && !rows.some(x=>['day','step','area','target'].every(key=>x[key]===b[key]))) {
        const {day,step,area,target,result}=b
        rows.push({day,step,area,target,result,slots:b.slots,date:today()}); store.save()
      }
      send(res,200,{ok:true})
    },
    'POST issue': reports.add,
    'POST explain': reports.explain,
    'POST journey': async (req,res,url,store) => {
      const b=JSON.parse(await body(req,1000))
      if (!change(store.s,b)) return send(res,400,{error:'다시 골라 주세요.'})
      store.save()
      send(res,200,view(store.s))
    },
    'GET state': (req, res, url, store) => { const { id, days, coins, items, words, drawings } = store.s; send(res, 200, { id, days, coins, items, words, drawings, observations:(store.s.observations||[]).filter(r=>r.step==='pair'), journey:view(store.s), today: today() }) },
    // 아이가 앨범에 남긴 자기 목소리를 다시 듣는다. 가장 나중에 남긴 것을 준다.
    'GET kept': (req, res, url, store) => {
      const row = store.s.heard.filter(x => x.keep && x.keep === url.searchParams.get('keep') && !x.again).at(-1)
      if (!row) return send(res, 404, { error: 'none' })
      file(req, res, path.join(store.dir, 'recordings', row.id + '.wav'), 'private, no-store')
    },
    'POST step': async (req, res, url, store) => {
      const b = JSON.parse(await body(req, 20_000))
      if(home){
        const steps=lessons[b.day]?.steps, activity=steps?.[b.step-1]
        if(!Number.isInteger(b.day)||!steps||(!b.again&&(!activity||b.id!==activity.id||
          !Number.isInteger(b.step)||b.step>(store.s.days[b.day]?.step||0)+1||
          (b.day>1&&!store.s.days[b.day-1]?.done))))return send(res,400,{error:'수업 순서를 확인해 주세요.'})
        b.done=b.step===steps.length
        b.coins=activity?.coins
      }
      const d = day(store, b.day)
      // 다시 하기는 횟수만 세고, 처음 했을 때의 진도와 코인은 그대로 둔다.
      if (b.again) { if (d.done) d.again = (d.again || 0) + 1; store.save(); return send(res, 200, { coins: store.s.coins }) }
      if (b.id) d.steps[b.id] = { sec: Math.round(b.sec), at: new Date().toISOString() }
      d.step = Math.max(d.step, b.step)
      if (b.coins && !d.paid?.includes(b.id)) { store.s.coins += Math.min(b.coins, 10); (d.paid ??= []).push(b.id) }
      if (b.done && !d.done) {
        d.done = today()
        remember(store.s,b.day)
        delete store.s.journey.world
      }
      store.save(); send(res, 200, { coins: store.s.coins })
    },
    'POST word': async (req, res, url, store) => {
      const b = JSON.parse(await body(req, 2000))
      const old = store.s.words[b.word], n = Number.isInteger(b.day) && b.day > 0 ? b.day : 1
      const result=n>=21 && ['미확인','연습','혼자','도움 뒤'].includes(b.result)?b.result:undefined
      const put=from=>store.s.words[b.word]={
        ...nextReview(from,b.level,n,result), result, day:today(), before:from?{...from,before:null}:null
      }
      // 같은 날 연습·미확인으로 앞선 독립 관찰을 덮지 않는다.
      if(!old || metAt(old)!==n)put(old)
      else if(!['미확인','연습'].includes(result) &&
        (['미확인','연습'].includes(old.result) || b.level>old.level))put(old.before)
      store.save(); send(res, 200, { ok: true })
    },
    'POST note': async (req, res, url, store) => {
      const b = JSON.parse(await body(req, 4000)), d = day(store, b.day)
      if (b.stamps) d.stamps = b.stamps.slice(0, 12).map(String)
      if (b.letters) d.letters = b.letters
      if (b.mood) d.mood = String(b.mood).slice(0, 20)
      store.save(); send(res, 200, { ok: true })
    },
    'POST buy': async (req, res, url, store) => {
      const { item, price } = JSON.parse(await body(req, 500))
      if (!['lantern', 'plant', 'garland', 'rainbow', 'balloons', 'shelf', 'hotair', 'kite', 'mailbox', 'glasses', 'ribbon', 'crown', 'wand', 'flower', 'bag'].includes(item)) return send(res, 400, { error: 'item' })
      if (!store.s.items.includes(item)) {
        const cost = home ? 5 : Math.max(1, +price || 1)
        if (store.s.coins < cost) return send(res, 400, { error: 'coins' })
        store.s.coins -= cost; store.s.items.push(item); store.s.journey.outfits[store.s.journey.active].push(item); store.save()
      }
      send(res, 200, { coins: store.s.coins, items: store.s.items })
    },
    'POST hear': async (req, res, url, store) => {
      const q = url.searchParams, wav = await body(req, 3_000_000)
      if (!isWav(wav)) return send(res, 400, { error: 'wav' })
      const id = Date.now().toString(36) + crypto.randomBytes(3).toString('hex'), name = id + '.wav'
      store.put('recordings', name, wav)
      const row = { id, day: +q.get('day') || 0, ask: (q.get('ask') || '').slice(0, 60), at: new Date().toISOString(), ...await understand(q, wav) }
      if (row.verdict === 'down') void voiceFailed()
      if (q.get('again')) row.again = true
      if (q.get('keep')) row.keep = q.get('keep')
      store.s.heard.push(row); store.save()
      send(res, 200, { id, verdict: row.verdict, found: row.found, en: row.en, ko: row.ko })
    },
    'POST drawing': async (req, res, url, store) => {
      const png = await body(req, 8_000_000), kind = url.searchParams.get('kind') || 'free', d = +url.searchParams.get('day') || 0
      if (png.readUInt32BE(0) !== 0x89504e47) return send(res, 400, { error: 'png' })
      if (!/^[a-z]{1,16}$/.test(kind)) return send(res, 400, { error: 'kind' })
      const name = `${today()}-${kind}-${Date.now().toString(36)}.png`
      store.put('drawings', name, png); store.s.drawings.push({ name, kind, friend:store.s.journey.active, day: d, at: new Date().toISOString() })
      store.save(); send(res, 200, { name })
    },
  }
  const pick = b => stores[KIDS.includes(b.kid) ? b.kid : '-']
  const parentApi = {
    'POST english-choice': async (req,res) => {
      const b=JSON.parse(await body(req,500)),store=pick(b)
      if(!store||!choose(store.s,b.block,b.choice))return send(res,400,{error:'적용할 수업이 바뀌었어요. 새로 열어 확인해 주세요.'})
      store.save()
      send(res,200,{ok:true})
    },
    'POST memo': async (req,res) => {
      const b=JSON.parse(await body(req,3000)), store=pick(b)
      if (!store || !Number.isInteger(b.day) || !['먼저 사용','질문 뒤','함께 연습'].includes(b.kind)
        || typeof b.text!=='string' || !b.text.trim()) return send(res,400,{error:'관찰 내용을 적어 주세요.'})
      ;(store.s.memos ??= []).push({day:b.day,text:b.text.trim().slice(0,300),kind:b.kind,date:today()})
      store.save(); send(res,200,{ok:true})
    },
    'POST resolve': reports.resolve,
    'GET parent': (req, res) => send(res, 200, { today: today(), guest: guestOpen(), kids: Object.fromEntries(KIDS.map(k => [k, { ...stores[k].s, englishReport:report(stores[k].s), hasPin: !!auth.s.kids[k] }])) }),
    'POST fix': async (req, res) => {
      const b = JSON.parse(await body(req, 2000)), store = pick(b), row = store?.s.heard.find(x => x.id === b.id)
      if (!row) return send(res, 404, { error: 'id' })
      row.fixed = String(b.heard).slice(0, 100); store.save(); send(res, 200, { ok: true })
    },
    'POST erase': async (req, res) => { const store = pick(JSON.parse(await body(req, 500))); if (!store) return send(res, 400, { error: 'kid' }); store.erase(); attach(store,KIDS.find(k=>stores[k]===store)); send(res, 200, { ok: true }) },
    'POST newcode': async(req,res)=>{
      const {kid,pin}=JSON.parse(await body(req,512))
      if(!KIDS.includes(kid)||typeof pin!=='string'||!/^\d{4}$/.test(pin))return send(res,400,{error:'숫자 네 개를 눌러 주세요.'})
      delete tries['kid:'+kid];auth.setKid(kid,pin);send(res,200,{ok:true})
    },
    'POST kidpin': async (req, res) => { const { kid } = JSON.parse(await body(req, 500)); if (!KIDS.includes(kid)) return send(res, 400, { error: 'kid' }); auth.setKid(kid, null); delete tries['kid:' + kid]; send(res, 200, { ok: true }) },
    'POST guestmode': async (req, res) => {
      const {on} = JSON.parse(await body(req,500))
      if (typeof on !== 'boolean') return send(res,400,{error:'체험 공개 여부를 선택해 주세요.'})
      if (!on) guestKey = crypto.randomUUID()
      guestConfig().guest = on
      auth.save()
      send(res,200,{guest:guestOpen()})
    },
    'POST pin': async (req, res) => {
      const { pin } = JSON.parse(await body(req, 500))
      if (typeof pin !== 'string' || !/^\d{6,8}$/.test(pin)) return send(res, 400, { error: '숫자 6~8자리로 정해 주세요.' })
      auth.setPin(pin); send(res, 200, { ok: true })
    },
  }

  const maintenance = () => {
    for (const store of Object.values(stores)) for (const row of store.s.issues || []) {
      if (row.pending && (!row.retryAt || row.retryAt <= Date.now())) deliver(store,row,notify).catch(()=>{})
      if (row.closedAt && Date.now()-row.closedAt > 30*86400000 && (row.events.length || row.text)) {
        row.text=''; row.events=[]; store.save()
      }
    }
  }
  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow')
    // 밖에서 http로 열면 https로 넘긴다. PIN이 암호화 없이 오가지 않게 하고, 마이크도 https에서만 켜진다.
    if (req.headers['x-forwarded-proto'] === 'http') {
      const host = /^[a-z0-9.-]+$/i.test(req.headers.host || '') ? req.headers.host : 'localhost'
      res.writeHead(301, { Location: `https://${host}/` }); return res.end()
    }
    try {
      const url = new URL(req.url, 'http://x'), p = decodeURIComponent(url.pathname)
      if (p.startsWith('/api/')) {
        const key = `${req.method} ${p.slice(5)}`
        if (req.method === 'POST' && req.headers['x-shop'] !== '1') return send(res, 403, { error: 'header' })
        if(home){
          home.clean()
          if ((req.method==='POST'&&req.headers.origin!==origin)||['POST setup','POST login','POST pin','POST kidpin','POST erase'].includes(key))
            return send(res,403,{error:'가족 전용이에요.'})
        }
        if (Object.hasOwn(api,key)) return await api[key](req, res, url)
        if (childApi[key]) {
          const k=kidOf(req), s=stores[k]?.s
          if (s && ((home&&req.method==='POST')||req.headers['x-profile']) && req.headers['x-profile']!==s.id+':'+s.journey.active)
            return send(res,409,{error:'다른 가게가 열렸어요. 화면을 다시 열어 주세요.'})
          if(k&&home)visits.get(home.device(req).id).until=Date.now()+1800000
          return k ? await childApi[key](req, res, url, stores[k]) : send(res, 401, { error: 'login' }) }
        if (parentApi[key]) return parent(req) ? await parentApi[key](req, res, url) : send(res, 401, { error: 'login' })
        return send(res, 404, { error: 'not found' })
      }
      const own = /^\/(recordings|drawings)\/([\w-]+\.(wav|png))$/.exec(p)
      if (own) {
        const k = parent(req) && (!home||url.searchParams.has('kid')) ? KIDS.find(x => x === url.searchParams.get('kid')) : kidOf(req)
        return k ? file(req, res, path.join(stores[k].dir, own[1], own[2]), home?'private, no-store':'private, max-age=3600') : send(res, 401, { error: 'login' })
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'method' })
      const page = p.replace(/^\/v\/[0-9a-f]{10}\//, '/')
      const versioned = page !== p
      const full = path.normalize(path.join(WEB, page === '/' || page === '/guest' ? 'index.html' : page === '/parent' ? 'parent.html' : page))
      if (!full.startsWith(WEB + path.sep)) return send(res, 403, { error: 'path' })
      // 선생님 목소리와 대본은 우리 집 기기와 체험 중인 게스트에게만 준다.
      // Mac은 /Audio도 /audio로 열어 주므로 디스크에 적힌 진짜 경로로 판단한다.
      let real; try { real = fs.realpathSync.native(full) } catch { return send(res, 404, { error: 'not found' }) }
      const voice = /^(audio|lessons\/.*\.json$)/.test(path.relative(WEB, real))
      const sample = /^(?:lessons\/day(?:[1-3](?:\.dragon)?|1\.rabbit)\.lines\.json|audio\/day(?:[1-3](?:\.dragon)?|1\.rabbit)\/\w+\.mp3)$/.test(path.relative(WEB, real))
      if (voice && !(home ? (parent(req) || kidOf(req)) : family(req))) {
        if (!sample || !guest(req)) return send(res,401,{error:'login'})
        return file(req,res,full,'private, no-store')
      }
      if (real.endsWith('.html')) {
        const html = fs.readFileSync(real, 'utf8').replace(/(src|href)="\/([\w-]+\.(?:js|css))"/g, `$1="/v/${stamp()}/$2"`).replace('<html ', `<html data-voice="${stamp(/\.mp3$/)}" `)
        res.writeHead(200, { 'Content-Type': TYPES['.html'], 'Cache-Control': 'private, no-store', ...PAGE, 'Content-Length': Buffer.byteLength(html) })
        return res.end(req.method === 'HEAD' ? undefined : html)
      }
      file(req, res, full, voice ? (versioned && real.endsWith('.mp3') ? 'private, max-age=31536000, immutable' : 'private, no-cache') : /\.(js|css)$/.test(real) ? 'private, no-store' : 'no-cache')
    } catch (e) {
      if (!res.headersSent) send(res, e.code === 413 ? 413 : e instanceof SyntaxError ? 400 : 500, { error: 'error' })
      if (!(e instanceof SyntaxError) && e.code !== 413) console.error(e)
    }
  })
  const timer = setInterval(maintenance,60000)
  timer.unref()
  server.once('close',()=>clearInterval(timer))
  return server
}

async function startWhisper() {
  const up = () => fetch('http://127.0.0.1:8791/').then(() => true, () => false)
  if (await up()) return
  const model = process.env.WHISPER_MODEL || path.join(os.homedir(), '.local/share/whisper/ggml-large-v3-turbo.bin')
  const p = spawn('/opt/homebrew/bin/whisper-server', ['-m', model, '--host', '127.0.0.1', '--port', '8791', '-nt'], { stdio: 'ignore' })
  p.on('error', e => console.error('음성 인식을 켜지 못했습니다. 손으로 하는 수업은 됩니다.', e.message))
  for (const s of ['exit', 'SIGINT', 'SIGTERM']) process.on(s, () => { p.kill(); if (s !== 'exit') process.exit() })
  for (let i = 0; i < 40 && !(await up()); i++) await new Promise(r => setTimeout(r, 500))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = +process.env.PORT || 8787
  if (!process.env.WHISPER_URL) await startWhisper()
  createServer({ origin:process.env.SHOP_ORIGIN, inviteHash:process.env.SHOP_INVITE_HASH, requireExisting: process.env.SHOP_REQUIRE_EXISTING === '1', dataDir: process.env.DATA_DIR || path.join(ROOT, 'data') }).listen(port, process.env.SHOP_HOST || '127.0.0.1', () => console.log(`유니콘 그림 가게 준비 완료 http://localhost:${port}`))
}
