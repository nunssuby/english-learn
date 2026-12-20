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
test('게스트는 1~3회차 대본과 소리만 받는다', async t=>{
  const {call,auth}=await family(t)
  await call('guestmode',{on:true},auth)
  const g=await call('guest',{})
  const cookie=g.headers.get('set-cookie').split(';')[0]
  for(const day of [1,2,3,4]){
    const response=await fetch(new URL('/lessons/day'+day+'.lines.json',g.url),{headers:{cookie}})
    assert.equal(response.status,day<=3?200:401)
  }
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

test('친구를 바꿔도 기존 기록과 친구별 그림·추억이 남는다',async t=>{
  const {call,parent}=await family(t)
  const state=async()=> (await call('state')).json()
  const old=await state()
  assert.equal(old.journey?.active,'dragon')
  await call('drawing?kind=pet&day=1',Buffer.from('89504e47','hex'))
  await call('step',{day:1,id:'finish',step:23,coins:5,done:true})
  for(const active of ['unicorn','dragon','unicorn'])assert.equal((await call('journey',{active})).status,200)
  const next=await state()
  assert.equal(next.id,old.id)
  assert.equal(next.coins,5)
  assert.equal(next.drawings[0].friend,'dragon')
  assert.deepEqual(next.journey.memories.dragon,[1])
  assert.deepEqual(next.journey.memories.unicorn,[])
  for(let i=0;i<2;i++)assert.equal((await call('journey',{share:1})).status,200)
  assert.deepEqual((await parent()).journey.memories.unicorn,[1])
  assert.equal((await call('journey',{share:7})).status,400)
  assert.equal((await call('journey',{active:'constructor'})).status,400)
  assert.equal((await call('step',{day:2,done:true},{'x-profile':old.id+':dragon'})).status,409)
  assert.equal((await state()).days[2],undefined)
})
test('다섯 회차마다 세계가 열리고 꿈을 바꿔도 여행책은 유지된다',async t=>{
  const {call}=await family(t)
  for(const day of [1,2,3,4,6]) await call('step',{day,done:true,step:1})
  const state=async()=> (await call('state')).json()
  assert.equal((await state()).journey?.level,1)
  await call('step',{day:5,done:true,step:1})
  assert.equal((await call('journey',{goal:'rocket'})).status,200)
  const j=(await state()).journey
  assert.equal(j.level,2)
  assert.equal(j.goal,'rocket')
  assert.deepEqual(j.pages,[5])
  assert.equal((await call('journey',{world:3})).status,400)
})
test('토끼의 색칠, 동작, 대사도 기존 친구와 구분한다',async t=>{
  const {call}=await family(t)
  assert.equal((await call('journey',{active:'rabbit'})).status,200)
  const {PETS}=await import('../web/art/art.js')
  assert.notEqual(PETS.rabbit.pic.jump,PETS.dragon.pic.jump)
  for (const n of [1,6]){
    const read=s=>JSON.parse(fs.readFileSync('web/lessons/day'+n+s+'.lines.json'))
    const lines={...read(''),...read('.rabbit')}
    assert.doesNotMatch(JSON.stringify(lines),/유니콘|발굽|드래곤/)
  }
})
test('여행 놀이는 열린 세계마다 다른 듣기 활동을 쓰며 수업 상태를 바꾸지 않는다',async()=>{
  const {outing}=await import('../web/engine/journey.js')
  assert.equal(typeof outing,'function')
  const names=new Set()
  for(let world=1;world<=8;world++){
    const scene=outing(world)
    names.add(scene.title)
    assert.equal(scene.cards.length,3)
    for(const card of scene.cards){
      const lines=JSON.parse(fs.readFileSync('web/lessons/day'+scene.day+'.lines.json'))
      assert.ok(lines[card.sound])
      assert.match(card.art,/<svg/)
    }
  }
  assert.equal(names.size,8)
})

import lessons from '../web/lessons/index.js'
test('영어 계획은 아이별로 잠그고 부모만 다음 미시작 수업을 바꾼다',async t=>{
  const {call,auth,parent}=await family(t)
  const option={kid:'dragon',block:26,choice:'support'}
  assert.equal((await call('english-choice',option)).status,401)
  assert.equal((await call('english-choice',option,auth)).status,400)
  assert.equal((await call('english-plan',{day:26})).status,400)
  for(let day=21;day<=25;day++)await call('step',{day,step:99,done:true})
  for(const diff of [{block:21},{block:31},{choice:'wrong'},{kid:'unicorn'}])
    assert.equal((await call('english-choice',{...option,...diff},auth)).status,400)
  assert.equal((await call('english-choice',option,auth)).status,200)
  const plan=async()=> (await call('english-plan',{day:26})).json()
  assert.deepEqual(await plan(),{mode:'support'})
  await call('english-choice',{...option,choice:'base'},auth)
  assert.deepEqual(await plan(),{mode:'support'})
  const p=await parent()
  assert.equal(p.englishReport[0].next,27)
  assert.equal(p.englishReport[0].confirmed,0)
  const state=await (await call('state')).json()
  for(const key of ['englishChoices','englishPlans','englishReport'])assert.ok(!(key in state))
  assert.equal((await (await call('parent',undefined,auth)).json()).kids.unicorn.englishPlans,undefined)
})
test('첫 장면은 서버에서 판정한다. 중복 전송·도움 요청·중단·정답 강조와 다시 하기',async t=>{
  const {call,parent}=await family(t)
  await call('step',{day:20,step:99,done:true})
  for(const [day,events,want] of [[21,['m','a'],'도움 뒤'],[22,['help','s'],'미확인'],[23,['f','m','p'],'연습'],[24,['n'],'미확인'],[25,['r'],'혼자']]){
    const step=lessons[day].steps.findIndex(x=>x.id==='pair')
    const key=crypto.randomUUID()
    const post=(index,action,session=key)=>call('english-pair',{day,key:session,index,action})
    assert.equal((await call('english-plan',{day})).status,200)
    assert.equal((await post(0,'begin')).status,400)
    await call('step',{day,step})
    assert.equal((await post(0,'begin')).status,200)
    assert.equal((await post(1,'!')).status,400)
    for(const [i,x] of events.entries()){
      assert.equal((await post(i+1,x)).status,200)
      assert.equal((await post(i+1,x)).status,200)
    }
    if(day===21)await call('observe',{day,step:'pair',target:'r',area:'읽기',result:'연습'})
    const other=crypto.randomUUID()
    await post(0,'begin',other)
    await post(1,'i',other)
    await call('step',{day,step:99,done:true})
    assert.equal((await post(0,'begin')).status,400)
    const s=await parent(),p=s.englishPlans[day].probe
    assert.equal(p.result,want)
    assert.equal(p.first,events[0])
    assert.equal(s.observations.filter(x=>x.day===day&&x.standard).length,1)
  }
  assert.equal((await parent()).englishReport[0].confirmed,1)
})

test('손으로만 참여해도 앞선 말하기 복습 단계는 보존한다',async t=>{
  const {call,parent}=await family(t)
  for(const day of [19,20])await call('word',{day,word:'mat',level:0})
  await call('word',{day:23,word:'mat',level:2,result:'미확인'})
  const {mat}= (await parent()).words
  assert.equal(mat.box,1)
  assert.equal(mat.due,26)
  assert.equal(mat.result,'미확인')
})

test('낱말 공방 칸별 도움은 정해진 목표와 칸 수만 저장하며 아이 설정에 노출하지 않는다',async t=>{
  const {call,parent}=await family(t)
  const b={day:32,step:'build',area:'읽기',target:'quiz',result:'도움 뒤',slots:['혼자','도움 뒤','혼자']}
  for(const diff of [{slots:['?','?','?']},{slots:['혼자']},{target:'other'},{step:'pair'}]){
    assert.equal((await call('observe',{...b,...diff})).status,400)
  }
  assert.equal((await call('observe',b)).status,200)
  assert.deepEqual((await parent()).observations[0].slots,b.slots)
  assert.deepEqual((await (await call('state')).json()).observations,[])
})
