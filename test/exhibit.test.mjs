import test from 'node:test'
import assert from 'node:assert/strict'
import {WORDS,judge} from '../web/engine/match.js'
import {LETTERS} from '../web/engine/draw.js'
import {growth} from '../web/engine/growth.js'

test('전시회 네 글자를 모두 따라 쓸 수 있다',()=>{
  for (const ch of 'ubeh') assert.ok(LETTERS[ch],ch)
})
test('전시회에서 영어로 읽기와 한국어로 뜻 말하기를 구분한다',()=>{
  for (const [word,ko] of Object.entries({sun:'해',bus:'버스',bed:'침대',hat:'모자',cup:'컵',bag:'가방',dress:'원피스',shirt:'셔츠',shoes:'신발',park:'공원',house:'집',school:'학교'})){
    assert.ok(WORDS[word],word)
    assert.equal(judge(WORDS[word],{en:word}),'yes',word)
    assert.equal(judge(WORDS[word],{ko}),'korean',word)
  }
})
test('전시회에서도 달라진 문장을 들은 장면을 별도로 집계한다',()=>{
  for(let day=16;day<=20;day++){
    const row={day,area:'듣기',target:'hat',result:'혼자'}
    assert.equal(growth([{...row,step:'find'},{...row,step:'change'}],day).changed.length,1)
  }
})

test('20회차 마무리는 처음 완성한 목표를 축하하고 그림책 위치를 알려 준다',async()=>{
  const {finishNote}=await import('../web/engine/journey.js')
  const note=finishNote({goal:'rainbow',ending:{goal:'treasure'}})
  assert.match(note,/보물섬/)
  assert.match(note,/20.*전시회/)
  assert.ok(!note.includes('무지개'))
})

test('첫소리로 글자 찾기와 문장 듣기, 읽기 결과를 구분한다',async()=>{
  const {areaOf}=await import('../web/engine/growth.js')
  assert.equal(areaOf({area:'듣기',day:20,step:'sort'}),'첫소리와 글자')
  assert.equal(areaOf({area:'듣기',day:20,step:'change'}),'듣기')
  assert.equal(areaOf({area:'읽기',day:20,step:'read'}),'읽기')
})
