import test from 'node:test'
import assert from 'node:assert/strict'
import { judge, WORDS, readOrder } from '../web/engine/match.js'
import { start, next } from '../web/engine/ladder.js'
import { schedule, pickReview, dueAt } from '../web/engine/review.js'

test('영어로 말하면 알아듣는다', () => {
  assert.equal(judge(WORDS.red, { en: 'Red.', ko: '' }), 'yes')
  assert.equal(judge(WORDS.blue, { en: 'It is blue!', ko: '' }), 'yes')
  assert.equal(judge(WORDS.clap, { en: 'Crap.', ko: '' }), 'yes')
  assert.equal(judge(WORDS.hello, { en: 'Hello, hello', ko: '' }), 'yes')
})
test('한국식 발음도 통과한다', () => {
  assert.equal(judge(WORDS.red, { en: '', ko: '레드!' }), 'yes')
  assert.equal(judge(WORDS.yellow, { en: 'Yeah, low', ko: '옐로우' }), 'yes')
  assert.equal(judge(WORDS.red, { en: 'Lady.', ko: '레티' }), 'yes')
  assert.equal(judge(WORDS.blue, { en: 'Clue', ko: '클루' }), 'yes')
  assert.equal(judge(WORDS.stop, { en: 'Step', ko: '스텝' }), 'yes')
  assert.equal(judge(WORDS.yes, { en: '', ko: 'YES!' }), 'yes')
})
test('한국어 뜻으로 답하면 한국어 답으로 안다', () => {
  assert.equal(judge(WORDS.red, { en: 'Balgan sek', ko: '빨간색이요' }), 'korean')
  assert.equal(judge(WORDS.hello, { en: 'Annyeong', ko: '안녕하세요' }), 'korean')
  assert.equal(judge(WORDS.no, { en: 'Anio', ko: '아니요' }), 'korean')
})
test('다른 색을 말하면 통과시키지 않는다', () => {
  assert.equal(judge(WORDS.red, { en: 'Blue.', ko: '블루' }), 'unclear')
  assert.equal(judge(WORDS.yellow, { en: 'Hello.', ko: '헬로' }), 'unclear')
  assert.equal(judge(WORDS.yes, { en: 'No.', ko: '노' }), 'unclear')
  assert.equal(judge(WORDS.no, { en: 'Nose.', ko: '노래' }), 'unclear')
})
test('이름 말하기는 이름이 무엇이든 받는다', () => {
  assert.equal(judge(WORDS.name, { en: "I'm Minji.", ko: '' }), 'yes')
  assert.equal(judge(WORDS.name, { en: 'Hello, I am Jiwoo', ko: '' }), 'yes')
  assert.equal(judge(WORDS.name, { en: 'Im Seo', ko: '아임 서연' }), 'yes')
  assert.equal(judge(WORDS.name, { en: 'Minji', ko: '민지' }), 'korean')
})
test('빈 소리는 못 들은 것으로 본다', () => assert.equal(judge(WORDS.red, { en: '', ko: '' }), 'unclear'))

const run = (events, opt) => {
  let s = start(opt), acts = [s.act]
  for (const e of events) { s = next(s, e); acts.push(s.act) }
  return { acts, level: s.level }
}
test('바로 맞으면 힌트 없이 끝난다', () => assert.deepEqual(run(['yes']), { acts: ['wait', 'done'], level: 0 }))
test('조용하면 힌트, 고르기, 같이 말하기로 이어진다', () =>
  assert.deepEqual(run(['silence', 'silence', 'silence', 'silence']), { acts: ['wait', 'hint', 'choose', 'together', 'done'], level: 3 }))
test('두 번 못 알아들으면 고르기로 넘어간다', () =>
  assert.deepEqual(run(['unclear', 'unclear', 'right']).acts, ['wait', 'sorry', 'choose', 'done']))
test('한국어 답은 인정하고 힌트를 준다', () =>
  assert.deepEqual(run(['korean', 'yes']), { acts: ['wait', 'korean', 'done'], level: 1 }))
test('고르기에서 두 번 다르게 골라도 끝난다', () =>
  assert.deepEqual(run(['silence', 'silence', 'wrong', 'wrong', 'unclear']).acts, ['wait', 'hint', 'choose', 'listen', 'together', 'done']))
test('손으로 하기는 고르기부터 시작한다', () => assert.deepEqual(run(['right'], { hand: true }).acts, ['choose', 'done']))
test('어떤 답을 섞어도 여섯 번 안에 끝난다', () => {
  const all = ['silence', 'unclear', 'korean', 'wrong']
  for (let n = 0; n < 4 ** 6; n++) {
    let s = start(), i = n, steps = 0
    while (s.act !== 'done' && steps < 6) { s = next(s, all[i % 4]); i = Math.floor(i / 4); steps++ }
    assert.equal(s.act, 'done')
  }
})
test('배운 말은 1, 3, 7회차 뒤에 다시 만난다', () => {
  assert.equal(schedule(null, 0, 1).due, 2)
  assert.equal(schedule({ box: 0 }, 0, 2).due, 5)
  assert.equal(schedule({ box: 1 }, 1, 5).due, 12)
  assert.deepEqual(schedule({ box: 2 }, 3, 4), { box: 0, level: 3, n: 4, due: 5 })
})
test('날짜로 적힌 1회차 기록도 2회차에 다시 만난다', () => {
  const old = { box: 0, level: 2, due: '2026-12-21', day: '2026-12-19', before: null }
  assert.equal(dueAt(old), 2); assert.deepEqual(pickReview({ no: old }, 2), ['no']); assert.deepEqual(pickReview({ no: old }, 1), [])
})
test('2회차의 말을 알아듣고, 서로 헷갈리지 않는다', () => {
  const yes = (w, en, ko = '') => assert.equal(judge(WORDS[w], { en, ko }), 'yes', `${w}: ${en} ${ko}`)
  yes('green', 'Green.'); yes('green', 'Clean'); yes('green', '', '그린'); yes('pink', 'Pink!'); yes('pink', '', '핑크'); yes('purple', 'People.'); yes('purple', '', '퍼플이요'); yes('cat', 'Cat.'); yes('cat', '', '캣')
  yes('like', 'I like blue.'); yes('like', 'I like Pokémon'); yes('like', 'Hello, I love my dog.'); yes('like', '', '아이 라이크 떡볶이'); yes('no', 'Now', 'lao'); yes('hello', 'hell out'); yes('red', '"Roll"', '롤')
  for (const [w, en] of [['green', 'Pink.'], ['pink', 'Purple.'], ['purple', 'Green.'], ['cat', 'Dog.'], ['like', 'Blue.'], ['like', 'I like.']]) assert.notEqual(judge(WORDS[w], { en, ko: '' }), 'yes', `${w}: ${en}`)
  assert.equal(judge(WORDS.cat, { en: '', ko: '고양이' }), 'korean')
})
test('복습은 하루 8개까지, 어려워한 말부터', () => {
  const w = {}
  for (let i = 0; i < 10; i++) w['w' + i] = { box: 1, level: i === 9 ? 3 : 0, due: i < 5 ? 1 : 2 }
  const r = pickReview(w, 3, ['w8'])
  assert.equal(r.length, 8); assert.deepEqual(r.slice(0, 2), ['w9', 'w8'])
})
test('3회차의 말과 주문을 알아듣는다', () => {
  const v = (w, en, ko = '') => judge(WORDS[w], { en, ko })
  for (const [w, en, ko] of [['black', 'Black.'], ['black', '', '블랙'], ['white', 'White!'], ['white', '', '화이트'], ['orange', 'Orange.'], ['fish', 'Fish.'], ['fish', '', '피쉬'], ['bird', 'Bird.'], ['bird', '', '버드'], ['dog', 'Dog.'],
    ['here', 'Here you are.'], ['here', '', '히어 유 아'], ['thanks', 'Thank you!'], ['thanks', '', '땡큐'], ['greenfish', 'A green fish.'], ['greenfish', 'Fish green'], ['greenfish', '', '그린 피쉬'], ['order', 'A blue cat, please.'], ['order', 'I want orange dog']]) assert.equal(v(w, en, ko), 'yes', `${w}: ${en} ${ko || ''}`)
  for (const [w, en] of [['black', 'White.'], ['white', 'Black.'], ['fish', 'Bird.'], ['bird', 'Fish.'], ['dog', 'Cat.'], ['here', 'Hello.'], ['thanks', 'Goodbye.'], ['greenfish', 'Green.'], ['greenfish', 'A blue fish.'], ['order', 'A blue car.']]) assert.notEqual(v(w, en), 'yes', `${w}: ${en}`)
  assert.equal(v('bird', '', '새'), 'korean'); assert.equal(v('bird', '', '냄새 나'), 'unclear'); assert.equal(v('greenfish', '', '초록 물고기'), 'korean')
})
test('주문한 색깔과 동물을 모두 바르게 찾는다', () => {
  for (const color of ['red', 'blue', 'yellow', 'green', 'pink', 'purple', 'black', 'white', 'orange']) for (const animal of ['cat', 'dog', 'fish', 'bird'])
    assert.deepEqual(readOrder({ en: `A ${color} ${animal}, please.`, ko: '' }), { color, animal })
  assert.deepEqual(readOrder({ en: 'A blue car', ko: '' }), { color: 'blue', animal: null })
})
test('4회차의 기분 말을 알아듣는다', () => {
  const v = (w, en, ko = '') => judge(WORDS[w], { en, ko })
  for (const [w, en, ko] of [['happy', "I'm happy."], ['happy', '', '아임 해피'], ['sad', 'I am sad'], ['sad', '', '새드'], ['angry', "I'm hungry."], ['angry', '', '앵그리'], ['brown', 'Brown.'], ['browndog', 'A brown dog, please.']]) assert.equal(v(w, en, ko), 'yes', `${w}: ${en} ${ko || ''}`)
  for (const [w, en] of [['happy', "I'm sad."], ['sad', "I'm happy."], ['angry', "I'm happy."], ['brown', 'Black.'], ['browndog', 'A black dog.']]) assert.notEqual(v(w, en), 'yes', `${w}: ${en}`)
  assert.equal(v('sad', '', '슬퍼요'), 'korean')
})
test('혼자 읽은 낱말을 알아듣는다', () => {
  const v = (w, en, ko = '') => judge(WORDS[w], { en, ko })
  for (const [w, en, ko] of [['mat', 'Matt.'], ['mat', '', '매트'], ['sat', 'Sat.'], ['sat', 'Set'], ['sam', 'Sam!'], ['sam', '', '샘']]) assert.equal(v(w, en, ko), 'yes', `${w}: ${en} ${ko || ''}`)
  for (const [w, en] of [['mat', 'Sat.'], ['sat', 'Mat.'], ['sam', 'Matt.'], ['sam', 'Hello']]) assert.notEqual(v(w, en), 'yes', `${w}: ${en}`)
})

import { weekOf, firstOf, spotOf, SPOTS } from '../web/engine/trail.js'
test('매주 다섯 돌을 건너고 새 주는 첫 돌에서 시작한다', () => {
  for (let n = 1; n <= 20; n++) {
    assert.equal(weekOf(n), Math.ceil(n / 5))
    assert.equal(firstOf(weekOf(n)), n - (n - 1) % 5)
    assert.deepEqual(spotOf(n), SPOTS[(n - 1) % 5])
  }
})

test('동물 이름만 말해도 문장으로 말해도 알아듣는다', () => {
  for (const [word, line, ko] of [['bear', "It's a bear.", '곰'], ['elephant', "It's an elephant!", '코끼리'], ['bird', 'It’s a bird.', '새']]) {
    assert.equal(judge(WORDS[word], { en: word }), 'yes')
    assert.equal(judge(WORDS[word], { en: line }), 'yes')
    assert.equal(judge(WORDS[word], { ko }), 'korean')
    assert.equal(judge(WORDS[word], { en: 'A pink cat.' }), 'unclear')
  }
})
