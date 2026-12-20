import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {createServer} from '../server/server.mjs'
import {Auth} from '../server/store.mjs'

const origin='https://family.example.org'
const secret='temporary enrollment for tests'
async function start(t){
  const dataDir=fs.mkdtempSync(path.join(os.tmpdir(),'private-'))
  const a=new Auth(dataDir)
  a.setPin('482615')
  a.s.guest=true
  a.save()
  const srv=createServer({dataDir,origin,inviteHash:createHash('sha256').update(secret).digest('hex')})
  await new Promise(r=>srv.listen(0,'127.0.0.1',r))
  t.after(()=>{srv.close();srv.closeAllConnections();fs.rmSync(dataDir,{recursive:true,force:true})})
  return (p,b,headers={})=>fetch('http://127.0.0.1:'+srv.address().port+'/api/'+p,{headers:{origin,'x-shop':'1',...headers},method:b?'POST':'GET',body:b?JSON.stringify(b):undefined})
}
test('가족 전용에서는 기존 PIN·게스트·임의 가입·미승인 기기를 거절한다',async t=>{
  const call=await start(t)
  assert.equal((await (await call('session')).json()).private,true)
  for(const [p,b] of [['guest',{}],['signup',{}],['login',{pin:'482615',parent:true}],['kid',{kid:'unicorn',first:true,pin:'1234'}],['register',{invite:'wrong'}],['parent']])
    assert.ok((await call(p,b)).status>=400,p)
  assert.equal((await call('pair',{}, {origin:'https://wrong.example.org'})).status,403)
  const pair=await (await call('pair',{})).json()
  assert.match(pair.code,/^\d{9}$/)
  assert.equal((await call('approve',{code:pair.code})).status,401)
  assert.equal((await call('claim',{ticket:pair.ticket})).status,403)
})
test('초대받은 부모만 패스키를 등록하고 본인 확인이 필수다',async t=>{
  const call=await start(t)
  const r=await call('register',{invite:secret})
  assert.equal(r.status,200)
  const {options,id}=await r.json()
  assert.equal(options.authenticatorSelection.userVerification,'required')
  assert.equal(options.rp.id,'family.example.org')
  assert.equal((await call('verify',{id,response:{}})).status,403)
  assert.equal((await call('verify',{id,response:{}})).status,403)
})

import {generateKeyPairSync,sign,randomBytes} from 'node:crypto'
import {isoCBOR} from '@simplewebauthn/server/helpers'
const digest=x=>createHash('sha256').update(x).digest()
const encode=x=>Buffer.from(x).toString('base64url')
const cookie=r=>r.headers.get('set-cookie').split(';')[0]
test('가상 보안 키로 등록·재인증하고 승인한 자녀만 열고 기기 해제',async t=>{
  const call=await start(t)
  const {privateKey,publicKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'})
  const {x,y}=publicKey.export({format:'jwk'})
  const key=isoCBOR.encode(new Map([[1,2],[3,-7],[-1,1],[-2,Buffer.from(x,'base64url')],[-3,Buffer.from(y,'base64url')]]))
  const raw=randomBytes(32)
  const ceremony=async(register,uv=true)=>{
    const {options,id}=await (await call(register?'register':'authenticate',{invite:secret})).json()
    const client=Buffer.from(JSON.stringify({origin,challenge:options.challenge,type:register?'webauthn.create':'webauthn.get'}))
    const data=Buffer.concat([digest('family.example.org'),Buffer.from([(register?64:0)+(uv?5:1),0,0,0,0])])
    const payload=register?{attestationObject:encode(isoCBOR.encode(new Map([['fmt','none'],['attStmt',new Map()],['authData',Buffer.concat([data,Buffer.alloc(17),Buffer.from([32]),raw,key])]])))}:
      {authenticatorData:encode(data),signature:encode(sign('sha256',Buffer.concat([data,digest(client)]),privateKey))}
    return call('verify',{id,response:{id:encode(raw),rawId:encode(raw),type:'public-key',clientExtensionResults:{},response:{clientDataJSON:encode(client),...payload}}})
  }
  assert.equal((await ceremony(true)).status,200)
  assert.equal((await ceremony(false,false)).status,403)
  const guardian={cookie:cookie(await ceremony(false))}
  assert.equal((await call('parent',null,guardian)).status,200)
  await t.test('패스키 부모만 1~3회차를 열고 닫으며 체험과 가입은 별개다',async()=>{
    const guestState=async()=> (await (await call('session')).json()).guest
    assert.equal(await guestState(),false)
    assert.equal((await (await call('parent',null,guardian)).json()).guest,false)
    assert.equal((await call('guestmode',{on:true})).status,401)
    assert.equal((await call('guestmode',{on:true},{...guardian,origin:'https://wrong.example.org'})).status,403)
    assert.equal((await call('guestmode',{on:true},guardian)).status,200)
    assert.equal(await guestState(),true)
    const startGuest=await call('guest',{})
    assert.equal(startGuest.status,200)
    const client={cookie:cookie(startGuest)}
    assert.equal((await call('guest',null,client)).status,200)
    assert.equal((await call('try',{},client)).status,401)
    const asset=name=>fetch(new URL('/'+name,startGuest.url),{headers:client})
    for(const day of [1,2,3,4,10,20]){
      for(const pet of ['', '.dragon', ...(day===1?['.rabbit']:[])]){
        const r=await asset('lessons/day'+day+pet+'.lines.json')
        assert.equal(r.status,day<=3?200:401)
        if(day<=3)assert.match(r.headers.get('cache-control'),/no-store/)
      }
    }
    for(const path of ['state','parent','devices'])assert.equal((await call(path,null,client)).status,401)
    for(const path of ['signup','register','guestmode','step','drawing','observe','hear'])
      assert.ok((await call(path,{on:false},client)).status>=400,path)
    assert.equal(await guestState(),true)
    assert.equal((await call('guestmode',{on:false},guardian)).status,200)
    assert.equal(await guestState(),false)
    assert.equal((await call('guest',null,client)).status,401)
    assert.equal((await asset('lessons/day2.lines.json')).status,401)
    assert.equal((await call('try',{},client)).status,401)
    assert.equal((await call('guest',{})).status,403)
    await call('guestmode',{on:true},guardian)
    assert.equal((await asset('lessons/day1.lines.json')).status,401)
    await call('guestmode',{on:false},guardian)
  })
  const {code,ticket}=await (await call('pair',{})).json()
  await call('approve',{code,kids:['dragon']},guardian)
  const device=cookie(await call('claim',{ticket}))
  assert.equal((await call('claim',{ticket})).status,403)
  assert.equal((await call('kid',{kid:'unicorn',pin:'1998'},{cookie:device})).status,403)
  await call('newcode',{kid:'dragon',pin:'1998'},guardian)
  const child={cookie:device+'; '+cookie(await call('kid',{kid:'dragon',pin:'1998'},{cookie:device}))}
  assert.equal((await call('state',null,child)).status,200)
  assert.equal((await call('parent',null,child)).status,401)
  assert.equal((await call('journey',{goal:'rocket'},child)).status,409)
  const state=await (await call('state',null,child)).json()
  const scoped={...child,'x-profile':state.id+':dragon'}
  assert.equal((await call('journey',{goal:'rocket'},scoped)).status,200)
  assert.equal((await call('step',{day:10,step:1,done:true,coins:500},scoped)).status,400)
  const lessons=(await import('../web/lessons/index.js')).default
  for (const day of Object.keys(lessons).map(Number)) {
    if(day===26){
      const option={kid:'dragon',block:26,choice:'challenge'}
      assert.equal((await call('english-choice',option,scoped)).status,401)
      assert.equal((await call('english-choice',option,guardian)).status,200)
      assert.equal((await call('english-plan',{day},child)).status,409)
      assert.equal((await call('english-plan',{day},guardian)).status,401)
      assert.deepEqual(await (await call('english-plan',{day},scoped)).json(),{mode:'challenge'})
    }
    if(day===27)assert.deepEqual(await (await call('english-plan',{day},scoped)).json(),{mode:'base'})
    for (const [i,step] of lessons[day].steps.entries()) {
      if(day===26&&step.id==='pair'){
        const key=crypto.randomUUID()
        for(const [index,action] of ['begin','o','base'].entries())
          assert.equal((await call('english-pair',{day,key,index,action},scoped)).status,200)
        const {kids}=await (await call('parent',null,guardian)).json()
        assert.equal(kids.dragon.englishPlans[day].played,'base')
        assert.equal(kids.unicorn.englishPlans,undefined)
      }
      const r=await call('step',{day,id:step.id,step:i+1,done:true,coins:500},scoped)
      assert.equal(r.status,200,day+' '+step.id)
    }
  }
  for(const [step,target] of [['pair','b'],['build','bed']]){
    const observation={day:37,area:'읽기',step,target,result:'도움 뒤'}
    assert.equal((await call('observe',observation,scoped)).status,200)
  }
  const final=await (await call('state',null,child)).json()
  assert.deepEqual(final.observations.map(x=>x.target),['o','b'])
  assert.ok(!final.englishPlans && !final.englishChoices && !final.englishReport)
  assert.equal(final.journey.level,8)
  assert.equal(final.journey.ending?.goal,'rocket')
  assert.deepEqual(final.journey.pages,[5,10,15,20,25,30,35,40])
  assert.equal(final.coins,Object.values(lessons).flatMap(x=>x.steps).reduce((n,x)=>n+(x.coins||0),0))
  await call('leave',{},child)
  assert.equal((await call('state',null,child)).status,401)
  const reopened={cookie:device+'; '+cookie(await call('kid',{kid:'dragon',pin:'1998'},{cookie:device}))}
  assert.equal((await call('state',null,reopened)).status,200)
  assert.equal((await call('state',null,child)).status,401)
  const [d]=await (await call('devices',null,guardian)).json()
  await call('revoke',{id:d.id},guardian)
  assert.equal((await call('state',null,reopened)).status,401)
  assert.equal((await call('state',null,child)).status,401)
  await call('logout',{},guardian)
  assert.equal((await call('parent',null,guardian)).status,401)
})

test('이전 기록은 파일 이동 없이 유지되고 두 아이가 같은 토끼를 골라도 분리된다',async t=>{
  const {Store}=await import('../server/store.mjs')
  const {attach,change,view}=await import('../server/journey.mjs')
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'migration-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  for(const [i,first] of ['unicorn','dragon'].entries()){
    const dir=path.join(root,first),store=new Store(dir)
    const old={...store.s,coins:i+7,days:{1:{done:'yesterday'},2:{step:4}},items:['hat'],words:{cat:{level:i}},drawings:[{kind:'pet',name:'pet.png'}],memos:[{day:1,text:'note'}]}
    store.s=structuredClone(old)
    store.save()
    attach(store,first)
    assert.equal(change(store.s,{active:'rabbit'}),true)
    store.save()
    const after=new Store(dir)
    attach(after,first)
    const j=view(after.s)
    assert.deepEqual(j.memories[first],[1])
    assert.equal(j.active,'rabbit')
    assert.equal(after.s.drawings[0].friend,first)
    for(const k of ['coins','id','days','words','items','memos'])assert.deepEqual(after.s[k],old[k])
    assert.throws(()=>attach(after,first==='unicorn'?'dragon':'unicorn'))
  }
})
