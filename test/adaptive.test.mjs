import test from 'node:test'
import assert from 'node:assert/strict'
import {rounds,probe,readingResult} from '../web/engine/adaptive.js'
import {recommend,lock,choose,report} from '../server/adaptive.mjs'
import lessons from '../web/lessons/index.js'
import {practiceLetters,reviewWords} from '../web/lessons/month2.js'

const date=n=>new Date(Date.UTC(2026,11,n)).toISOString().slice(0,10)
function sample(results){
  const s={days:{},englishPlans:{},words:{mat:{level:3}}}
  results.forEach((result,i)=>{
    const n=21+i
    s.days[n]={done:date(n)}
    s.englishPlans[n]={version:1,probe:{...probe(n),date:date(n),result,finished:result!=='미확인'}}
  })
  return s
}
const solo='혼자',help='도움 뒤',unknown='미확인',practice='연습'
test('관찰은 지정한 다섯 회차의 첫 기회만 비교하고 자료 부족은 기본',()=>{
  for(const [results,mode] of [
    [[solo,help,solo,help,help],'support'],[[help,solo,help,help,solo],'base'],
    [[solo,help,solo,solo,solo],'challenge'],[[unknown,practice,unknown,help,help],'base'],
    [[help,unknown,help,practice,help],'support'],[[solo,solo,solo,solo],'base']]){
    const s=sample(results),copy=structuredClone(s)
    const r=recommend(s,26)
    assert.equal(r.mode,mode)
    assert.equal(r.ready,results.length===5)
    assert.deepEqual(s,copy)
  }
  const s=sample([unknown,solo,solo,solo,solo])
  for(const plan of Object.values(s.englishPlans))plan.probe.date=date(21)
  assert.equal(recommend(s,26).confirmed,0)
  Object.assign(s.englishPlans[21].probe,{result:solo,finished:true})
  assert.equal(recommend(s,26).confirmed,1)
  assert.equal(recommend(s,26).rows[4].exclude,'같은 날 연습')
})
test('다른 방향·보기·이전 버전·기존 단순 기록과 미완료 회차는 제외',()=>{
  const s=sample(Array(5).fill(solo)),p=s.englishPlans
  p[21].probe.direction='lower'
  p[22].probe.options='st'
  p[23].version=0
  delete p[24]
  s.observations=[{day:24,step:'pair',result:solo}]
  delete s.days[25].done
  assert.equal(recommend(s,26).confirmed,0)
  assert.equal(recommend(s,26).mode,'base')
})
test('부모가 채택할 때만 적용, 시작한 날 고정, 도전 한 번, 다섯 회 뒤 만료',()=>{
  const s=sample([solo,solo,help,solo,solo])
  assert.equal(lock(structuredClone(s),26,date(26)).mode,'base')
  assert.ok(choose(s,26,'auto'))
  assert.equal(lock(s,26,date(26)).mode,'challenge')
  assert.equal(lock(s,27,date(27)).mode,'base')
  assert.ok(choose(s,26,'support'))
  assert.equal(lock(s,26,date(27)).mode,'challenge')
  assert.equal(lock(s,28,date(28)).mode,'support')
  assert.equal(lock(s,31,date(31)).mode,'base')
  assert.equal(lock(sample([]),21,date(21)).mode,'base')
  const rested=sample(Array(5).fill(help))
  choose(rested,26,'auto')
  assert.equal(lock(rested,26,'2027-01-15').mode,'base')
})
test('두 묶음 사이 같은 글자·다른 날끼리만 비교',()=>{
  const s=sample([help,solo,help,help,solo,solo,solo,solo,solo,solo])
  const r=report(s).find(x=>x.block===31)
  assert.deepEqual(r.comparisons.map(x=>x.target),['a','p'])
  s.englishPlans[26].probe.date=date(25)
  assert.equal(recommend(s,31).confirmed,4)
})
test('21~40회차 한 자리만 바뀌고 새 글자와 짧은 모음은 지킨다',()=>{
  assert.deepEqual([21,22,23,24,25,26,27,29].map(n=>probe(n).options),['amt','sta','pfm','int','rlk','oma','amt','pfm'])
  const old=[{step:'pair',day:30,target:'z',result:help}]
  for(let n=21;n<=40;n++){
    const letters=practiceLetters(n,old)
    const normal=rounds(n,letters,'base')
    assert.equal(letters.length,n%5===0&&n<=35||n===34?4:3,n)
    assert.equal(new Set(letters).size,letters.length)
    assert.ok(letters.includes(lessons[n].plan.letter),n)
    for(const mode of ['challenge','support']){
      const list=rounds(n,letters,mode)
      assert.deepEqual(list[0],normal[0])
      assert.deepEqual(list.slice(2),normal.slice(2))
      for(const [i,r] of list.entries()){
        assert.equal(new Set(r.options).size,i===1&&n>=26&&mode==='support'?2:3)
        assert.ok(r.options.includes(r.answer))
      }
    }
  }
  for(const [mode,options] of [['support','od'],['base','oda'],['challenge','odb']]){
    const d=rounds(26,practiceLetters(26),mode)[1]
    assert.deepEqual([d.cue,d.options],['D',options])
  }
})
test('읽기 본보기를 들은 날은 연습, 그림 회상은 말하기, 오늘 읽을 정답은 먼저 복습하지 않는다',()=>{
  assert.deepEqual(readingResult(36,'read','cat',solo),['읽기',practice])
  assert.deepEqual(readingResult(36,'read','cat',unknown),['읽기',unknown])
  assert.deepEqual(readingResult(25,'read','run',solo),['읽기',solo])
  assert.deepEqual(readingResult(25,'recall','mat',solo),['말하기',solo])
  assert.ok(!reviewWords(36,{cat:{level:2,due:36,n:35}}).includes('cat'))
})

async function play(mode,actions,decision){
  const log=[],events=[],observations=[]
  const k={state:{},pic:{},english:{mode},clear(){},buttons(){return decision},
    pairPick(r){log.push(r);return actions.shift()??r.answer},
    pairEvent:x=>events.push(x),observe:(...args)=>observations.push(args)}
  await lessons[26].steps.find(s=>s.id==='pair').run(k)
  return {log,events,observations}
}
test('수업 중 첫 오답은 한 장 덜기, 또 틀리면 짝을 보여 주고 기본 연습으로 돌아간다',async()=>{
  const {log,events}=await play('challenge',['m','a','o'],'base')
  assert.deepEqual(log.map(x=>x.options.length),[3,2,2,3,3])
  assert.ok(log[2].show)
  assert.deepEqual(events,['begin','m','a','o','base'])
  assert.equal(log[3].options,'oda')
})
test('아이도 도전을 거절하거나 두 장에서 세 장으로 바꿀 수 있다',async()=>{
  assert.equal((await play('challenge',[],'challenge')).log[1].options,'odb')
  assert.equal((await play('support',[],'support')).log[1].options,'od')
  assert.equal((await play('support',[],'base')).log[1].options,'oda')
  assert.deepEqual((await play('base',['help'])).events,['begin','help','o','base'])
})

test('마지막 묶음의 관찰도 부모에게 남고 41회차 설정은 만들지 않는다',()=>{
  const s=sample(Array(20).fill(solo))
  const last=report(s).at(-1)
  assert.equal(last.rows.at(-1).day,40)
  assert.equal(last.next,undefined)
  assert.equal(last.mode,undefined)
  assert.equal(choose(s,41,'support'),false)
})

import {growth} from '../web/engine/growth.js'
test('복습 후보 자료가 없으면 준비한 그림을 쓰고 같은 날 중간에 본 말은 장기 회상에서 제외',()=>{
  assert.deepEqual(reviewWords(38,{rat:{n:34,due:37,level:2}},()=>false),['bed','hat'])
  const row={target:'rat',day:22,date:date(22),result:solo,area:'말하기',step:'recall'}
  const again={...row,day:26,date:date(26)}
  assert.equal(growth([row,again],26).later.length,1)
  assert.equal(growth([row,{...again,day:25,area:'읽기',step:'build'},again],26).later.length,0)
  assert.equal(growth([row,{...again,day:25},again],26).later.length,0)
})
test('말하기 미확인으로 복습 순서를 올리지 않고 연습을 독립 성공으로 세지 않는다',async()=>{
  const {nextReview}=await import('../web/engine/review.js')
  const old={box:1,level:0,n:21,due:24}
  assert.deepEqual(nextReview(old,2,24,'미확인'),{box:1,level:0,n:24,due:27})
  assert.deepEqual(nextReview(old,0,24,'연습'),{box:1,level:0,n:24,due:27})
  assert.deepEqual(nextReview(old,0,24,'혼자'),{box:2,level:0,n:24,due:31})
  assert.equal(nextReview(null,3,24,'미확인').level,undefined)
})

test('정답이 표시된 조립은 연습이며 어느 칸에서 도움을 받았는지 남긴다',async()=>{
  const tries=[0,1,2],rows=[]
  await lessons[31].steps.find(s=>s.id==='build').run({
    pic:{},think:()=>tries.shift(),observe:(...args)=>rows.push(args),clear(){},cards(){},e(){}
  })
  assert.deepEqual(rows,[['읽기','fox','연습',{slots:['혼자','도움 뒤','연습']}]])
})
test('오늘 읽는 낱말을 미리 알려 주는 후보는 제외하고, 읽기와 그림 복습을 구분한다',async()=>{
  for(let day=21;day<=40;day++){
    const word=lessons[day].plan.read[0]
    const choices=reviewWords(day,{[word]:{n:day-1,due:day,level:2}})
    assert.equal(choices.length,2)
    assert.ok(!choices.includes(word))
    assert.equal(new Set(choices).size,2)
  }
  const observed=[]
  await lessons[36].steps.find(s=>s.id==='vowels').run({pic:{},think:()=>2,observe:(...args)=>observed.push(args)})
  assert.equal(observed[0][2],practice)
})

test('무효 날짜나 끝나지 않은 기록은 혼자 성공으로 추정하지 않는다',()=>{
  const s=sample(Array(5).fill(solo))
  s.englishPlans[22].probe.date='날짜 없음'
  s.englishPlans[24].probe.finished=false
  assert.equal(recommend(s,26).confirmed,3)
  assert.equal(recommend(s,26).mode,'base')
})
test('권장 선택도 아이별로 따로 저장되며 지원은 다음 다섯 회차로 넘어가지 않는다',()=>{
  const a=sample([help,solo,help,solo,help]),b=sample([solo,solo,solo,solo,solo])
  for(const s of [a,b])assert.ok(choose(s,26,'auto'))
  assert.equal(lock(a,26,date(26)).mode,'support')
  assert.equal(lock(b,26,date(26)).mode,'challenge')
  assert.equal(lock(a,27,date(27)).mode,'support')
  assert.equal(lock(b,27,date(27)).mode,'base')
  const c=sample(Array(10).fill(help))
  c.englishChoices={26:'auto'}
  assert.equal(lock(c,31,date(31)).mode,'base')
})
