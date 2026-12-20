import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import lessons from '../web/lessons/index.js'
import {LETTERS} from '../web/engine/draw.js'
import {WORDS} from '../web/engine/match.js'
const load=n=>JSON.parse(fs.readFileSync('web/lessons/day'+n+'.lines.json'))
test('40회차까지 열리고 35회차까지 알파벳 26개를 만난다',()=>{
  assert.equal(Object.keys(lessons).length,40)
  const seen=new Set('amstpfinodcgubeh')
  for(let n=21;n<=35;n++)seen.add(lessons[n].plan.letter)
  assert.equal([...seen].sort().join(''),'abcdefghijklmnopqrstuvwxyz')
})
for(let n=21;n<=40;n++)test(n+'회차 · 대소문자, 조립, 듣기, 세 친구 대본과 복습',()=>{
  const {steps,parts,plan}=lessons[n]
  assert.ok(LETTERS[plan.letter])
  const ids=steps.map(s=>s.id)
  assert.equal(new Set(ids).size,ids.length)
  assert.equal(parts.length,8)
  for(const [, ,group] of parts)for(const id of group)assert.ok(ids.includes(id),id)
  for(const id of ['recall','pair','build','read','change',...(n>=36?['book']:[])])assert.ok(ids.includes(id),id)
  assert.ok(ids.indexOf('read')<ids.indexOf('build'))
  for(const w of [...plan.read,...plan.recall])assert.ok(WORDS[w],w)
  for(const overlay of [{},load(n+'.dragon')]){
    const raw={...load(n),...overlay}
    for(const [key,val] of Object.entries(raw))assert.ok(Array.isArray(typeof val==='string'?load(val.slice(3))[key]:val),key)
    for(const w of [...plan.read,...plan.recall,...plan.targets,...plan.sounds])assert.ok(raw['e_'+w],w)
    assert.ok(raw.s_change)
  }
})

import {practiceLetters, splitTiles, reviewWords} from '../web/lessons/month2.js'
import {areaOf,growth} from '../web/engine/growth.js'
test('첫 15회 안에 26개 모두 짝짓기, qu는 붙여서 조립',()=>{
  const all=new Set()
  for(let n=21;n<=35;n++){
    for(const ch of practiceLetters(n))all.add(ch)
    assert.equal(splitTiles(lessons[n].plan.read[0]).join(''),lessons[n].plan.read[0])
  }
  assert.equal(all.size,26)
  assert.deepEqual(splitTiles('quiz'),['qu','i','z'])
})
test('도움을 받은 글자와 복습할 낱말이 아이에 따라 다르다',()=>{
  const rows=[{step:'pair',day:30,target:'z',result:'도움 뒤'},{step:'pair',day:31,target:'k',result:'혼자'}]
  assert.ok(practiceLetters(36,rows).includes('z'))
  assert.ok(!practiceLetters(36,[]).includes('z'))
  assert.equal(reviewWords(38,{rat:{level:2,due:37,n:34}})[0],'rat')
  assert.equal(areaOf({step:'pair',day:21,area:'읽기'}),'글자 짝짓기')
  assert.equal(areaOf({step:'build',day:21,area:'읽기'}),'낱말 조립')
  assert.equal(growth([{step:'change',day:40,area:'듣기'}],40).changed.length,1)
})

import {finishNote} from '../web/engine/journey.js'
import {attach,view,remember} from '../server/journey.mjs'
test('20회차의 꿈을 보존하면서 여행책에 뒷장을 붙인다',()=>{
  const s={days:{},drawings:[],items:[]}
  attach({s},'unicorn')
  for(let i=1;i<=40;i++){
    s.days[i]={done:true}
    remember(s,i)
    if(i===20)s.journey.goal='rocket'
    assert.equal(view(s).level,Math.min(8,Math.floor(i/5)+1))
  }
  assert.equal(s.journey.ending.goal,'rainbow')
  assert.match(finishNote(view(s)),/40.*그림책/)
})
test('40회차 다섯 장에는 앞선 그림을 우선 사용하고 아이가 먼저 읽는다',async()=>{
  const order=[]
  const k={state:{drawings:[{kind:'story',day:37,name:'old.png'}]},page:{url:'blob:today'},pic:{},clear(){},cards(c){order.push(c[0].html)},t(){},e(key){order.push(key)},button(b){order.push(b)}}
  await lessons[40].steps.find(s=>s.id==='book').run(k)
  assert.ok(order.some(x=>x.includes('old.png')))
  assert.ok(order.some(x=>x.includes('blob:today')))
  assert.equal(order.filter(x=>x.startsWith('e_line')).length,5)
  assert.ok(order.indexOf('같이 읽어 보기')<order.indexOf('e_line40'))
})

test('36~40회차는 가운데 모음만 다른 두 낱말을 듣고 고른다',async()=>{
  for(let n=36;n<=40;n++){
    const lines=load(n),calls=[]
    const step=lessons[n].steps.find(s=>s.id==='vowels')
    assert.ok(step)
    await step.run({pic:{},state:{observations:[]},async think(options,target,hint,say){
      const [a,b]=options.map(x=>x.id)
      assert.equal(a[0]+a[2],b[0]+b[2])
      assert.notEqual(a[1],b[1])
      assert.equal(target[1],'aeiou'[n-36])
      for(const cue of say)assert.ok(lines[cue],cue)
      return 1
    },observe(...args){calls.push(args)}})
    assert.equal(calls.length,1)
    assert.equal(calls[0][2],'도움 뒤')
  }
})

import {pic} from '../web/art/art.js'
test('20개 수업의 실제 오답·도움말·직접 선택 경로에서도 대사와 그림이 있다',async()=>{
  for(let n=21;n<=40;n++){
    const lesson=lessons[n],lines=load(n),noop=()=>{}
    const check=key=>{if(typeof key==='string')assert.ok(lines[key],n+'회차 '+key)}
    const tell=keys=>keys?.forEach(check)
    const pictures={...pic}
    const cards=list=>{
      for(const c of list){
        assert.ok(c.html||pictures[c.pic],n+'회차 그림 '+c.pic)
        check(c.say)
      }
    }
    const k={state:{drawings:[],words:{}},pic:pictures,clear:noop,uniIn:noop,uniOut:noop,view:noop,
      sfx:{knock:noop,good:noop},come:noop,samQuiet:noop,samOut:noop,sleep:noop,button:noop,note:noop,
      t:check,u:check,s:check,e:check,tell,cards,observe:noop,draw:()=>({url:'blob:test'}),
      pick(list,say){cards(list);tell(say);return list[0]},
      free({say}){tell(say);return {}},
      ask({aside,say,model,hint,choices,word}){
        assert.ok(WORDS[word],word);assert.ok(aside.html,word)
        tell(say);check(model);tell(hint);choices.forEach(c=>check(c.sound))
      },
      explore(list,say){cards(list);tell(say);list.forEach(c=>check(c.say||'e_'+c.id))},
      pairPick(r,prompt){check(prompt);assert.ok(r.options.includes(r.answer));return r.answer},
      think(list,target,hint,say){
        cards(list);tell(say)
        assert.ok(list.some(c=>c.id===target),target)
        for(const c of list.filter(c=>c.id!==target))tell(hint(c))
        return 1
      }}
    for(const step of lesson.steps)if(!['mouth','mirror','stamps','shop'].includes(step.id))await step.run(k)
  }
})
