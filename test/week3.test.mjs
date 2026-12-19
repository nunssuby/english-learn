import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import lessons from '../web/lessons/index.js'
import {WORDS,judge} from '../web/engine/match.js'
import {LETTERS} from '../web/engine/draw.js'
import {growth} from '../web/engine/growth.js'

const book=(n,pet='unicorn')=>{
  const path='web/lessons/day'+n
  const read=p=>JSON.parse(fs.readFileSync(p+'.lines.json'))
  const lines={...read(path),...pet==='dragon'?read(path+'.dragon'):{}}
  return Object.fromEntries(Object.entries(lines).map(([k,v])=>[k,typeof v==='string'?read('web/lessons/'+v)[k]:v]))
}
for(const [n,phrase] of [[11,'I want an apple.'],[12,'Do you like apples?'],[13,'This is my dad.'],[14,'Touch your nose.'],[15,'This is my family.']]){
  test(n+'회차 · 소풍 숲의 이야기와 여덟 복습 구간',()=>{
    const lesson=lessons[n]
    assert.ok(lesson)
    const {steps,parts,plan}=lesson
    assert.equal(parts.length,8)
    assert.equal(new Set(steps.map(s=>s.id)).size,steps.length)
    assert.deepEqual([...new Set(steps.map(s=>s.corner))],[0,1,2,3,4])
    for(const [, ,ids] of parts)for(const id of ids)assert.ok(steps.some(s=>s.id===id))
    assert.ok(steps.findIndex(s=>s.id==='recall')<steps.findIndex(s=>s.id==='listen'))
    assert.ok(LETTERS[plan.letter])
    for(const pet of ['unicorn','dragon','rabbit']){
      const lines=book(n,pet)
      assert.ok(Object.values(lines).every(v=>Array.isArray(v)&&v[1]))
      assert.ok(Object.values(lines).some(v=>v[1]===phrase))
      assert.equal(lines.u_hello[0],pet==='dragon'?'dra':'uni')
      for(const w of [...plan.sounds,...plan.targets,...plan.read,...plan.recall]){
        assert.ok(lines['e_'+w],w)
      }
      for(const w of [...plan.targets,...plan.read,...plan.recall])assert.ok(WORDS[w],w)
      for(const [i] of plan.targets.entries())assert.ok(lines['s_find'+i])
    }
  })
}
test('새 단어도 뜻으로 답한 것과 영어를 구별한다',()=>{
  for(const [w,ko] of [['apple','사과'],['banana','바나나'],['dad','아빠'],['mom','엄마'],['nose','코'],['pot','냄비'],['dot','점'],['cap','모자'],['pig','돼지']]){
    assert.ok(WORDS[w],w)
    assert.equal(judge(WORDS[w],{en:w}),'yes')
    assert.equal(judge(WORDS[w],{ko}),'korean')
  }
})
test('다른 말투로 부탁한 장면만 새 표현으로 집계한다',()=>{
  const row={day:12,area:'듣기',target:'apple',result:'혼자'}
  assert.equal(growth([{...row,step:'find'},{...row,step:'change'}],12).changed.length,1)
})

test('cap과 cat을 서로 맞았다고 하지 않는다',()=>{
  assert.equal(judge(WORDS.cat,{en:'cap'}),'unclear')
  assert.equal(judge(WORDS.cap,{en:'cat'}),'unclear')
})
