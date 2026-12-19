import test from 'node:test'
import assert from 'node:assert/strict'
import * as watch from '../server/voice-watch.mjs'
test('동시 오류와 10분 내 반복 오류를 한 번만 알린다',async()=>{
  assert.equal(typeof watch.onVoiceFailure,'function')
  let now=0,sent=0
  const alert=watch.onVoiceFailure(async()=>sent++,()=>now)
  await Promise.all([alert(),alert()])
  now=599999
  await alert()
  assert.equal(sent,1)
  now=600000
  await alert()
  assert.equal(sent,2)
})
test('Slack 중단은 수업을 막지 않고 다음 오류에서 다시 시도한다',async()=>{
  assert.equal(typeof watch.onVoiceFailure,'function')
  let n=0
  const alert=watch.onVoiceFailure(async()=>{if(++n===1)throw Error('offline')})
  await alert()
  await alert()
  assert.equal(n,2)
})
