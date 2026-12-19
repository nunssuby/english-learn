import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { setTimeout as sleep } from 'node:timers/promises'
import { sendSlack } from './issues.mjs'

// 수업과 동일한 경로로 짧은 합성 음성 one을 보낸다. 아이 기록은 연결하지 않는다.
export async function probe(url, wav, post = fetch) {
  try {
    const body = new FormData()
    body.set('file', new Blob([wav], { type: 'audio/wav' }), 'test.wav')
    for (const [key,value] of Object.entries({
      language:'en', prompt:'one', response_format:'json', temperature:'0', audio_ctx:'1024', temperature_inc:'0'
    })) body.set(key,value)
    const r = await post(url,{method:'POST',body,redirect:'error',signal:AbortSignal.timeout(9000)})
    return r.ok && /^(one|1)[.!?]?$/i.test((await r.json()).text.trim())
  } catch { return false }
}

export function alertText(event) {
  return {
    down:'그림 가게 · 음성 인식이 두 번 연속 실패했어요. Mac이 켜져 있는지, 음성 인식 창이 열려 있는지 확인해 주세요. 손으로는 계속 수업할 수 있어요.',
    up:'그림 가게 · 음성 인식이 복구됐어요. 시험 단어를 다시 알아들었어요.',
    missed:'그림 가게 · 알림을 보내지 못한 사이에 음성 인식 장애가 있었고 지금은 복구됐어요.'
  }[event]
}

export async function check(previous, ok, notify) {
  const failures = ok ? 0 : Math.min(2,(previous.failures || 0)+1)
  const next = {failures, announced:!!previous.announced, missed:!!previous.missed}
  const event = ok ? (next.announced ? 'up' : next.missed ? 'missed' : null)
    : failures === 2 && !next.announced ? 'down' : null
  if (event) {
    try {
      await notify(event)
      next.announced = event === 'down'
      next.missed = false
    } catch {
      if (event === 'down') next.missed = true
    }
  }
  return next
}

async function run() {
  const {WHISPER_URL:url, WATCH_WAV:wavFile, WATCH_STATE:file, SHOP_SLACK_WEBHOOK_FILE:hook} = process.env
  if (!url || !wavFile || !file || !hook) throw Error('감시 설정 확인 필요')
  const wav=fs.readFileSync(wavFile)
  let state=fs.existsSync(file) ? JSON.parse(fs.readFileSync(file,'utf8')) : {}
  for (;;) {
    const started=Date.now()
    const ok=await probe(url,wav)
    state=await check(state,ok,event=>sendSlack(alertText(event)))
    fs.writeFileSync(file+'.tmp',JSON.stringify({...state,checked:Date.now(),ok}),{mode:0o600})
    fs.renameSync(file+'.tmp',file)
    const interval=state.failures===1 ? 15000 : 60000
    await sleep(Math.max(1000,interval-(Date.now()-started)))
  }
}

if (process.argv[1]===fileURLToPath(import.meta.url)) await run()
