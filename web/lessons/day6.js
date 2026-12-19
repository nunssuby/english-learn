import { letterGuide, LETTERS } from '../engine/draw.js'
import { pickReview } from '../engine/review.js'
import { COLORS, shuffle, mouth, mirror, repeat, sort, callJars, stamps, decorate, slip, knock, leave, mine, show, sayMood } from './common.js'

const animals = ['bear', 'bird', 'elephant']
const sounds = ['pink', 'purple', 'point']
const cards = words => words.map(id => ({ id, pic: id }))
const answer = async (k, word) => {
  const other = shuffle(animals.filter(x => x !== word))[0]
  await k.ask({ id: '그림 속 동물 소개하기', word, aside: { html: k.pic[word] },
    model: 'e_it_' + word, say: ['s_what'], right: word, hint: ['e_' + word],
    choices: shuffle([word, other]).map(id => ({ id, sound: 'e_it_' + id })) })
  k.cards(cards([word])); await k.e('e_it_' + word)
}

export default {
  id: 6, title: '발자국의 주인은 누구?',
  dinner: '아이가 그린 곰 카드를 보며 “What is it?” 하고 기다려 주세요. 곰이라고 하거나 손으로 가리켜도 좋아요. 그 뒤에 “It’s a bear!” 하고 같이 말해 보세요. 코끼리는 “It’s an elephant!”예요.',
  parts: [
    ['가게 열기', 'happy', ['hi', 'mood', 'recall']], ['발자국 찾기', 'paw1', ['tracks']],
    ['입 모양 탐정', 'mouthShut', ['hear', 'mouth', 'mirror', 'repeat']], ['소리 바구니', 'pink', ['sort', 'write']],
    ['동물 흉내', 'bird', ['move']], ['어떤 동물일까?', 'elephant', ['listen', 'find', 'say']],
    ['첫 동물 카드', 'bear', ['order', 'draw']], ['다시 만난 발자국', 'paw3', ['remember']],
  ],
  steps: [
    { id: 'hi', name: '가게 앞에 난 길', corner: 0, async run(k) {
      k.uniIn(); k.cards(cards(['paw1', 'paw2', 'paw3'])); await k.t('t_hello'); await k.u('u_hello')
    } },
    { id: 'mood', name: '오늘 내 기분', corner: 0, async run(k) {
      const c = await k.pick(cards(['happy', 'sad', 'angry']), ['t_my_mood'])
      k.note({ mood: c.id }); await sayMood(k, c.id, ['t_my_say']); await k.e('e_im_' + c.id); await k.u('u_mood')
    } },
    { id: 'recall', name: '물감 깨우기', corner: 0, async run(k) {
      const colors = ['brown', 'pink', 'purple']
      const due = pickReview(k.state.words, 6, ['brown'], 99).filter(w => colors.includes(w))
      await callJars(k, [...new Set([...due, ...colors])], 't_recall_jars')
    } },
    { id: 'tracks', name: '발자국과 동물 짝짓기', corner: 0, coins: 3, async run(k) {
      for (const [i, w] of animals.entries()) {
        await k.think(cards(shuffle(animals)), w, () => ['t_recall'], i ? [] : ['t_tracks'],
          `<div class="card">${k.pic['paw' + (i + 1)]}</div>`)
        await k.e('e_' + w)
      }
      await k.explore(cards(shuffle(animals)), [])
    } },
    { id: 'hear', name: '첫소리 찾기', corner: 1, async run(k) {
      await k.explore(cards(sounds), ['t_detective'])
      await k.free({ id: '같은 첫소리 찾기', skip: '잘 모르겠어요', say: ['t_same'] })
      await k.t('t_guess_ok')
    } },
    { id: 'mouth', name: '입술을 자세히 봐요', corner: 1, run: k => mouth(k, { video: 'w1hljQveEVQ', right: 'shut', side: k.pic.mouthShut }) },
    { id: 'mirror', name: '바람이 톡', corner: 1, run: k => mirror(k, k.pic.mouthShut, k.pic.mouthShut) },
    { id: 'repeat', name: '내 소리와 비교하기', corner: 1, run: k => repeat(k, sounds) },
    { id: 'sort', name: '첫소리 바구니', corner: 1, run: k => sort(k, shuffle([...sounds, 'sun', 'milk', 'bird']), w => w.startsWith('p'), 'pink') },
    { id: 'write', name: 'p 따라 쓰기', corner: 1, coins: 3, async run(k) {
      k.tell(['t_write'])
      await k.draw({ title: '점선을 따라 써 봐요', kind: 'letter', colors: [COLORS.pink, COLORS.purple, COLORS.brown], ratio: 2, guide: letterGuide(LETTERS.p), done: '다 썼어요' })
    } },
    { id: 'move', name: '동물처럼 움직이기', corner: 2, async run(k) {
      await k.t('t_move6')
      for (const w of [...shuffle(animals), 'stop']) {
        k.clear(); k.tell(['e_' + w, 850, 'e_' + w]); await k.button('했어요!')
        k.clear(); k.cards(cards([w])); await k.e('e_' + w)
      }
      k.clear(); k.tell(['t_water']); await k.button('다녀왔어요')
    } },
    { id: 'listen', name: '곰 손님의 질문', corner: 3, async run(k) {
      await knock(k, 'sam', 's_sam_hello')
      for (const w of animals) { k.clear(); k.cards(cards([w])); await k.s('s_what'); await k.e('e_it_' + w) }
      await k.explore(animals.map(id => ({ id, pic: id, say: 'e_it_' + id })), ['t_listen6', 's_what'])
    } },
    { id: 'find', name: '듣고 그림 고르기', visitor: 'sam', corner: 3, async run(k) {
      for (const [i, w] of shuffle(animals).entries()) {
        const line = 'e_it_' + w
        await k.think(cards(shuffle(animals)), w, c => ['e_it_' + c.id, 400, line], i ? [line] : ['t_find6', line])
      }
    } },
    { id: 'say', name: '동물 소개하기', visitor: 'sam', corner: 3, coins: 3, async run(k) {
      for (const w of shuffle(['bear', 'bird'])) await answer(k, w)
    } },
    { id: 'order', name: '카드 주문 받기', visitor: 'sam', corner: 3, async run(k) {
      await k.s('s_card')
      await slip(k, ['pink', 'brown', 'purple'], shuffle(animals), ['t_slip', 's_card'], { color: 'brown', animal: 'bear' }, ['t_slip_again', 's_card'])
    } },
    { id: 'draw', name: '갈색 곰 카드 만들기', visitor: 'sam', corner: 3, coins: 3, async run(k) {
      k.tell(['s_card', 't_card'])
      const r = await k.draw({ title: '갈색 곰 카드', kind: 'bear', colors: [COLORS.brown, COLORS.black, COLORS.pink, COLORS.purple, COLORS.white], ratio: 4 / 3 })
      await k.ask({ id: '카드 건네기', aside: mine(r), word: 'here', model: 'e_here', right: 'here', say: ['t_give'], hint: ['e_here'],
        choices: shuffle(['here', 'thanks']).map(id => ({ id, sound: 'e_' + id })) })
      show(k, r); await k.s('s_sam_wow', { show: true })
    } },
    { id: 'remember', name: '둥근 발자국의 주인 떠올리기', corner: 4, visitor: 'sam', coins: 3, async run(k) {
      k.samQuiet(); k.cards(cards(['paw3'])); await k.sleep(1200); await answer(k, 'elephant')
      await k.s('s_bye', { show: true }); await leave(k)
    } },
    { id: 'stamps', name: '도장 찍기', corner: 4, run: k => stamps(k, ['발자국 주인을 찾았어요', '입술에서 바람이 톡 나요', '동물을 영어로 소개했어요', '첫 동물 카드를 그렸어요']) },
    { id: 'shop', name: '가게 꾸미기', corner: 4, run: k => decorate(k, ['wand', 'flower', 'bag', 'crown', 'glasses', 'ribbon', 'hotair', 'kite', 'mailbox', 'rainbow', 'balloons', 'shelf', 'lantern', 'plant', 'garland']) },
    { id: 'end', name: '늘어난 발자국', corner: 4, async run(k) {
      k.cards(cards(['paw2', 'paw2', 'paw2', 'paw2'])); await k.u('u_end6'); await k.u('u_end'); k.uniOut()
    } },
  ],
}
