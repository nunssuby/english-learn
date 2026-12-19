import fs from 'node:fs'
import crypto from 'node:crypto'

export async function slack(id, env = process.env, post = fetch) {
  return sendSlack('그림 가게 도움 요청 #'+id,env,post)
}

export async function sendSlack(text, env = process.env, post = fetch) {
  const file = env.SHOP_SLACK_WEBHOOK_FILE
  const url = file ? fs.readFileSync(file,'utf8').trim() : env.SHOP_SLACK_WEBHOOK
  if (!url) return
  if (new URL(url).origin !== 'https://hooks.slack.com') throw Error('invalid webhook')
  const r = await post(url, { method:'POST', redirect:'error', signal:AbortSignal.timeout(5000),
    headers:{'content-type':'application/json'}, body:JSON.stringify({text}) })
  if (!r.ok) throw Error('notification')
}

const sending = new WeakSet()
export async function deliver(store,row,notify) {
  if (!row.pending || sending.has(row) || !store.s.issues.includes(row)) return
  sending.add(row)
  try {
    await notify(row.id)
    row.pending = false
  } catch {
    row.failures = (row.failures || 0) + 1
    row.pending = row.failures < 4
    row.retryAt = Date.now() + 60000 * 2 ** (row.failures - 1)
  } finally {
    sending.delete(row)
    if (store.s.issues?.includes(row)) store.save()
  }
}

export function issues({ send, body, hear, notify, pick }) {
  const bad = res => send(res,400,{error:'신고 정보를 확인해 주세요.'})
  const done = (res,id) => send(res,200,{id})
  return {
    async add(req,res,url,store) {
      const b = JSON.parse(await body(req,4096))
      const rows = store.s.issues ??= []
      if (!/^[a-f0-9-]{36}$/.test(b.key) || !Number.isSafeInteger(b.at) || !Number.isInteger(b.day)
        || !/^[a-zA-Z0-9_-]{1,40}$/.test(b.step) || !['소리','내 말','화면','그리기','모르겠어'].includes(b.kind)) return bad(res)
      const known = rows.find(x=>x.key===b.key)
      if (known) return done(res,known.id)
      const events = (Array.isArray(b.events)?b.events:[]).filter(x=>['card','button','draw','mic','audio-error','error'].includes(x)).slice(-20)
      const id = crypto.randomBytes(6).toString('hex')
      rows.push({id,pending:true,key:b.key,at:b.at,received:Date.now(),day:b.day,step:b.step,kind:b.kind,events,
        version:/^[a-f0-9]{10}$/.test(b.version)?b.version:'',again:!!b.again,status:'접수',text:''})
      store.save(); done(res,id)
      await deliver(store,rows.at(-1),notify)
    },
    async explain(req,res,url,store) {
      const row = store.s.issues?.find(x=>x.key===url.searchParams.get('key'))
      if (!row) return bad(res)
      const wav = await body(req,720000)
      if (wav.subarray(0,4).toString()!=='RIFF') return bad(res)
      if (!row.text) {
        let text
        try { text = await hear(wav,'ko','') } catch { text = '' }
        if (!row.text) row.text = text.slice(0,500) || '받아쓰기 미확인'
        store.save()
      }
      done(res,row.id)
    },
    async resolve(req,res) {
      const b = JSON.parse(await body(req,4096)), store = pick(b)
      const row = store?.s.issues?.find(x=>x.id===b.id)
      if (!row || !['접수','확인 중','수정 시험 중','해결 확인','삭제'].includes(b.status)) return bad(res)
      if (b.status==='삭제') store.s.issues = store.s.issues.filter(x=>x!==row)
      else { row.status=b.status; row.closedAt=b.status==='해결 확인'?Date.now():null; if(typeof b.text==='string') row.text=b.text.slice(0,500) }
      store.save(); done(res,row.id)
    }
  }
}
