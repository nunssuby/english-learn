import test from 'node:test'
import assert from 'node:assert/strict'
import { check, probe, alertText } from '../server/voice-watch.mjs'

test('한 번 흔들리면 조용히 재확인하고 연속 실패와 복구에 한 번씩만 보낸다', async () => {
  const events=[]
  let state={}
  for (const ok of [true,false,true,false,false,false,false,true,true]) {
    state=await check(state,ok,event=>events.push(event))
    state=JSON.parse(JSON.stringify(state))
  }
  assert.deepEqual(events,['down','up'])
})
test('전송 실패는 다음 점검에 다시 보내고 재시작해도 중복하지 않는다',async()=>{
  let state={failures:1}
  const fail=()=>{throw Error('offline')}
  state=await check(state,false,fail)
  const events=[]
  for(const ok of [false,false,true,true]) state=await check(state,ok,e=>events.push(e))
  assert.deepEqual(events,['down','up'])
})
test('Slack도 같이 끊겼다가 돌아오면 지난 장애로 표시한다',async()=>{
  const state=await check({failures:1},false,()=>{throw Error('offline')})
  const events=[]
  await check(state,true,e=>events.push(e))
  assert.deepEqual(events,['missed'])
  assert.match(alertText('missed'),/복구/)
})
test('연결돼 있어도 오인식, 시간 초과, 서버 오류는 실패다',async()=>{
  const wav=Buffer.from('RIFF')
  for(const [result,ok] of [['One.',true],['1',true],['two',false],['',false]]){
    assert.equal(await probe('http://voice/inference',wav,async(url,options)=>{
      assert.equal(url,'http://voice/inference')
      assert.equal(options.body.get('file').size,wav.length)
      return Response.json({text:result})
    }),ok)
  }
  assert.equal(await probe('http://voice/inference',wav,async()=>Response.json({text:'one'},{status:503})),false)
  assert.equal(await probe('http://voice/inference',wav,async()=>{throw Error('timeout')}),false)
})
