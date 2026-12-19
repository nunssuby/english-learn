import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createServer } from '../server/server.mjs'

async function family(t, options = {}) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(),'family-'))
  const notices = []
  const srv = createServer({ dataDir, notify: id => notices.push(id), hear: async (_,lang,prompt) => {
    assert.equal(lang,'ko'); assert.equal(prompt,''); return '안 들려'
  }, ...options })
  await new Promise(r=>srv.listen(0,'127.0.0.1',r))
  t.after(()=>{ srv.close(); srv.closeAllConnections(); fs.rmSync(dataDir,{recursive:true,force:true}) })
  let cookie = ''
  const call = (route,data,headers={}) => fetch('http://127.0.0.1:'+srv.address().port+'/api/'+route,{
    method:data?'POST':'GET',headers:{cookie,'x-shop':'1',...headers},body:data instanceof Buffer?data:JSON.stringify(data)})
  const pin='124578'
  cookie=(await call('setup',{pin})).headers.get('set-cookie').split(';')[0]
  const auth={'x-parent':(await (await call('login',{pin,parent:true})).json()).token}
  cookie+='; '+(await call('kid',{kid:'dragon',first:true,pin:'9876'})).headers.get('set-cookie').split(';')[0]
  const parent=async()=> (await (await call('parent',undefined,auth)).json()).kids.dragon
  return {call,auth,parent,notices,dataDir}
}
test('신고 시각과 장면은 한 번만 저장하고 부모에게만 보인다',async t=>{
  const {call,auth,parent,notices}=await family(t)
  const issue={key:crypto.randomUUID(),at:Date.now()-25000,day:6,step:'find',kind:'소리',events:['card','pin=1234']}
  assert.equal((await call('issue',issue,{cookie:''})).status,401)
  const r=await call('issue',issue)
  assert.equal(r.status,200)
  const {id}=await r.json()
  assert.equal((await (await call('issue',issue)).json()).id,id)
  assert.deepEqual(notices,[id])
  const [row]=(await parent()).issues
  assert.equal(row.at,issue.at); assert.deepEqual(row.events,['card'])
  assert.equal((await (await call('state')).json()).issues,undefined)
  const wav=Buffer.from('RIFF0000WAVEfmt ')
  assert.equal((await call('explain?key='+issue.key,wav)).status,200)
  assert.equal((await parent()).issues[0].text,'안 들려')
  assert.equal((await parent()).heard.length,0)
  const edit={kid:'dragon',id,status:'확인 중',text:'소리가 안 나'}
  assert.equal((await call('resolve',edit)).status,401)
  assert.equal((await call('resolve',edit,auth)).status,200)
  assert.equal((await parent()).issues[0].text,edit.text)
  await call('resolve',{...edit,status:'삭제'},auth)
  assert.deepEqual((await parent()).issues,[])
})
test('같은 장면의 첫 반응과 부모 관찰은 따로 남고 다시 하기는 제외',async t=>{
  const {call,auth,parent}=await family(t)
  const a={day:6,step:'find',area:'듣기',target:'bear',result:'도움 뒤'}
  assert.equal((await call('observe',a)).status,200)
  await call('observe',{...a,result:'혼자'})
  await call('observe',{...a,target:'bird',again:true})
  await call('observe',{...a,area:'말하기',result:'미확인'})
  const rows=(await parent()).observations
  assert.deepEqual(rows.map(x=>x.result),['도움 뒤','미확인'])
  const memo={kid:'dragon',day:6,text:'먼저 곰이라고 말함',kind:'먼저 사용'}
  assert.equal((await call('memo',memo)).status,401)
  assert.equal((await call('memo',memo,auth)).status,200)
  assert.equal((await parent()).memos[0].text,memo.text)
  assert.equal((await (await call('state')).json()).memos,undefined)
})
test('게스트는 첫 수업 대본과 소리만 받는다', async t=>{
  const {call,auth}=await family(t)
  await call('guestmode',{on:true},auth)
  const g=await call('guest',{})
  const cookie=g.headers.get('set-cookie').split(';')[0]
  for(const path of ['/lessons/day6.lines.json','/audio/day6/e_bear.mp3','/audio/day1/manifest.json']){
    const status=(await fetch(new URL(path,g.url),{headers:{cookie}})).status
    assert.equal(status,fs.existsSync('web'+path)?401:404)
  }
})
test('웹훅 파일로 보낼 때 접수 번호만 전달한다',async t=>{
  const {slack}=await import('../server/issues.mjs')
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hook-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const file=path.join(dir,'hook'), sent=[]
  const post=async (url,opt)=>{sent.push(JSON.parse(opt.body));return {ok:true}}
  fs.writeFileSync(file,'https://hooks.slack.com/services/TEST/ONLY/FAKE\n')
  await slack('abcd12345678',{SHOP_SLACK_WEBHOOK_FILE:file},post)
  assert.deepEqual(sent,[{text:'그림 가게 도움 요청 #abcd12345678'}])
  fs.writeFileSync(file,'https://example.org/')
  await assert.rejects(slack('abcd12345678',{SHOP_SLACK_WEBHOOK_FILE:file},post))
  assert.equal(sent.length,1)
})
test('운영 모드는 빈 기록 폴더에서 열리지 않는다',t=>{
  const dataDir=fs.mkdtempSync(path.join(os.tmpdir(),'empty-'))
  t.after(()=>fs.rmSync(dataDir,{recursive:true,force:true}))
  assert.throws(()=>createServer({dataDir,requireExisting:true}),/기록/)
})
test('운영 모드로 두 아이의 기존 기록을 다시 열 수 있다',async t=>{
  const {dataDir}=await family(t)
  const server=createServer({dataDir,requireExisting:true})
  server.close()
})
test('알림 실패 뒤에는 같은 번호로 다시 시도하고 성공한 건은 건너뛴다',async()=>{
  const {deliver}=await import('../server/issues.mjs')
  const row={id:'test',pending:true}, store={s:{issues:[row]},save(){}}
  const sent=[]
  await deliver(store,row,async id=>{sent.push(id);throw Error('offline')})
  assert.equal(row.pending,true)
  for(let i=0;i<2;i++)await deliver(store,row,async id=>sent.push(id))
  assert.equal(row.pending,false)
  assert.deepEqual(sent,['test','test'])
})
test('아이 수업 중 인식 서버가 실패할 때만 알리고 연속 오류를 묶는다', async t=>{
  const alerts=[]
  let down=true
  const {call}=await family(t,{
    hear:async()=>{if(down)throw Error('private error');return 'other'},
    voiceNotify:async text=>alerts.push(text)
  })
  const wav=Buffer.from('RIFF0000WAVEfmt ')
  await call('try?word=one',wav)
  assert.equal(alerts.length,0)
  down=false
  await call('hear?word=one',wav)
  assert.equal(alerts.length,0)
  down=true
  const result=await (await call('hear?word=one',wav)).json()
  assert.equal(result.verdict,'down')
  await call('hear?word=one',wav)
  assert.equal(alerts.length,1)
  assert.match(alerts[0],/음성 인식/)
  assert.doesNotMatch(alerts[0],/private|dragon|one|http/)
  down=false
  await call('hear?word=one',wav)
  assert.equal(alerts.length,1)
})
