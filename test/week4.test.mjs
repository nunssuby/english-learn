import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import lessons from '../web/lessons/index.js'

const load = day => JSON.parse(fs.readFileSync('web/lessons/'+day+'.lines.json'))
const plans = [
  [16,'u','sun',"What's this?"],
  [17,'b','bus','Where is my bag?'],
  [18,'e','bed','Where are you?'],
  [19,'h','hat','How much is it?'],
  [20,'h','cat',"It's five."]
]
for (const [day,letter,word,question] of plans) {
  test(day+'회차 · 구름 전시장 수업과 친구별 음성',()=>{
    const lesson=lessons[day]
    assert.ok(lesson)
    const {steps,parts,plan}=lesson
    assert.equal(plan.letter,letter)
    assert.equal(plan.read[0],word)
    assert.equal(parts.length,8)
    const ids=steps.map(step=>step.id)
    assert.equal(new Set(ids).size,ids.length)
    assert.deepEqual([...new Set(steps.map(step=>step.corner))],[0,1,2,3,4])
    assert.ok(ids.indexOf('recall')>=0&&ids.indexOf('recall')<ids.indexOf('listen'))
    assert.ok(ids.indexOf('change')>ids.indexOf('find'))
    for(const [, ,group] of parts)for(const id of group)assert.ok(ids.includes(id))
    for(const pet of ['unicorn','dragon','rabbit']){
      const raw={...load('day'+day),...(pet==='dragon'?load('day'+day+'.dragon'):{})}
      const lines=Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,typeof v==='string'?load(v)[k]:v]))
      for(const [k,v] of Object.entries(lines))assert.ok(Array.isArray(v)&&v[1],k)
      assert.equal(lines.u_hello[0],pet==='dragon'?'dra':'uni')
      assert.equal(lines.u_farewell[0],pet==='dragon'?'dra':'uni')
      assert.ok(Object.values(lines).some(v=>v[1]===question))
      for(const w of [...plan.sounds,...plan.targets,...plan.read,...plan.recall])assert.ok(lines['e_'+w],w)
      const basic=plan.targets.map((_,i)=>lines['s_find'+i][1])
      assert.ok(!basic.includes(lines.s_change[1]))
    }
  })
}
test('20회차 책은 그림이 없는 미리 보기에서도 여섯 쪽을 넘긴다',async()=>{
  const lesson=lessons[20]
  assert.ok(lesson)
  const page=lesson.steps.find(s=>s.id==='book')
  assert.ok(lesson.parts.some(([, ,ids])=>ids.includes('book')))
  for(const state of [{drawings:[]},{drawings:[{day:10,name:'a.png'},{day:8,name:'b.png'}],journey:{picks:{10:'b.png'},goal:'rocket'}}]){
    const seen=[],voices=[],buttons=[]
    await page.run({state,pic:{},clear(){},cards(list){seen.push(list[0].html)},tell(keys){voices.push(...keys)},button(label){buttons.push(label)}})
    assert.equal(seen.length,6)
    assert.equal(buttons.length,6)
    for(let i=0;i<6;i++)assert.ok(voices.includes('e_page'+i))
    if(state.journey){assert.ok(seen[2].includes('b.png'));assert.ok(seen[5].includes('🚀'))}
  }
})
test('손님은 답을 기다리기 전에 같은 가격 질문을 두 번 하지 않는다', async()=>{
  const prompts=[]
  await lessons[20].steps.find(s=>s.id==='choose').run({
    pic:{},s:key=>prompts.push(key),ask:({say})=>prompts.push(...say),e:()=>{}
  })
  assert.deepEqual(prompts,['s_question'])
})

const step=(n,id)=>lessons[n].steps.find(s=>s.id===id)
test('20회차에는 네 낱말의 첫소리로 서로 다른 글자를 고른다',async()=>{
  const found=[],results=[]
  await step(20,'sort').run({pic:{},observe:(...row)=>results.push(row),think:async(cards,right,again,say)=>{
    assert.equal(cards.length,3)
    assert.ok(cards.some(c=>c.id===right && c.html.includes(right)))
    assert.ok(say.at(-1).startsWith('e_'+right))
    assert.ok(load('day20')[say.at(-1)])
    found.push(right)
    return right==='b'?1:0
  }})
  assert.deepEqual(results.sort(),[['듣기','b','도움 뒤'],['듣기','e','혼자'],['듣기','h','혼자'],['듣기','u','혼자']])
  assert.deepEqual(found.sort(),['b','e','h','u'])
})
test('새 글자의 이름과 대소문자 짝을 쓰기 전에 보여 준다',async()=>{
  for(const [n,ch] of [[16,'u'],[17,'b'],[18,'e'],[19,'h']]){
    const events=[]
    await step(n,'write').run({pic:{},cards:cs=>events.push(cs[0].html),t:key=>events.push(key),clear(){},tell(){},draw:()=>events.push('그리기')})
    assert.deepEqual(events,[ch.toUpperCase()+' '+ch,'t_letter','그리기'])
    assert.ok(load('day'+n).t_letter)
  }
})
test('복습할 때는 이미 만난 낱말 중 복습할 때가 된 말을 먼저 꺼낸다',async()=>{
  const seen=[]
  const run=words=>step(19,'recall').run({state:{words},pic:{},ask:o=>seen.push(o.word),cards(){},e(){}})
  await run({apple:{due:17,n:14,level:2},nose:{due:20,n:17,level:0},here:{due:8,n:7,level:2}})
  await run({})
  assert.deepEqual(seen,['apple','bag'])
})
test('그림책에 방금 그린 그림을 넣고 이전에 직접 고른 작품은 존중한다',async()=>{
  const pages=[]
  const k={state:{drawings:[{day:19,name:'old.png'}]},pic:{},clear(){},tell(){},button(){},cards(cs){pages.push(cs[0].html)},
    draw:()=>({url:'blob:fresh'}),free(){},ask(){},sleep(){}}
  await step(20,'draw').run(k)
  pages.length=0
  await step(20,'book').run(k)
  assert.match(pages[4],/blob:fresh/)
  k.state.journey={picks:{20:'old.png'}}
  await step(20,'book').run(k)
  assert.match(pages[10],/old.png/)
})
test('17회차는 영어 질문을 듣기 전에 잃어버린 물건의 이름을 알려 주지 않는다',()=>{
  const b=load('day17')
  for(const line of [b.t_lost,b.u_hello,load('day17.dragon').u_hello,load('day16').u_farewell,load('day16.dragon').u_farewell])assert.doesNotMatch(line[1],/가방/)
  assert.doesNotMatch(lessons[17].title,/가방/)
})
