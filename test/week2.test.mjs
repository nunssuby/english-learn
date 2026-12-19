import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {WORDS,judge} from '../web/engine/match.js'
for(const [day,question] of [[7,'How many?'],[8,'How many birds?'],[9,'The big one, please.'],[10,'Can I have a blue fish?']]){
  test(day+'회차 손님과 두 친구',()=>{
    const read=s=>JSON.parse(fs.readFileSync('web/lessons/day'+day+s+'.lines.json'))
    assert.ok(Object.values(read('')).some(v=>v[1]===question))
    assert.equal(read('.dragon').u_hello[0],'dra')
    assert.match(fs.readFileSync('web/lessons/index.js','utf8'),new RegExp('day'+day+'\\.js'))
  })
}
test('새 낱말의 뜻과 영어 구분',()=>{
  for(const [word,ko] of Object.entries({one:'하나',two:'둘',three:'셋',four:'넷',five:'다섯',big:'큰',small:'작은',pat:'고양이',sit:'앉다',fan:'부채'})){
    assert.equal(judge(WORDS[word],{en:word}),'yes')
    assert.equal(judge(WORDS[word],{ko}),'korean')
  }
})
test('3~7일 뒤 처음 다시 꺼낸 말과 새 문장 듣기를 구분한다',async()=>{
  const {growth}=await import('../web/engine/growth.js')
  const a={day:7,date:'2026-12-19',step:'say',area:'말하기',result:'혼자',target:'three'}
  const rows=[a,{...a,day:8,step:'recall'},{...a,step:'recall',day:10,date:'2026-12-23'},
    {...a,day:10,area:'듣기',step:'find',target:'blue_fish'},
    {...a,day:10,area:'듣기',step:'find',target:'red_cat'},
    {...a,day:10,area:'읽기',step:'read',result:'미확인'}]
  assert.deepEqual(growth(rows,8).later,[])
  assert.deepEqual(growth(rows,10).later.map(x=>x.target),['three'])
  assert.deepEqual(growth(rows,10).changed.map(x=>x.target),['blue_fish'])
})
