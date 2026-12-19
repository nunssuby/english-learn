import { mouthSideT, jar, VISITORS } from '../art/art.js'
import { h } from '../engine/kit.js'
import { letterGuide, LETTERS } from '../engine/draw.js'
import { pickReview } from '../engine/review.js'
import { COLORS, shuffle, jars, mouth, mirror, repeat, sort, callJars, stamps, keepVoice, decorate, slip, animal, knock, leave, mine, show, sayMood, house } from './common.js'

const MET = ['black', 'white', 'orange'], OLD = [...MET, 'green', 'pink', 'purple', 'red', 'blue', 'yellow'], MOODS = ['happy', 'sad', 'angry']
const PAINT = [...OLD.slice(6), 'green', 'pink', 'purple', 'orange', 'brown', 'black', 'white'].map(x => COLORS[x])
const picture = (k, kind, title) => k.draw({ title, kind, colors: PAINT, ratio: 4 / 3 })
const faces = k => shuffle(MOODS).map(x => ({ id: x, pic: x }))
const give = (k, r) => k.ask({ id: '그림을 건네주며 하는 말', aside: mine(r), word: 'here', model: 'e_here', right: 'here', say: ['t_give'], hint: ['u_whisper', ['e_here', { gain: .35 }]],
  choices: shuffle([{ id: 'here', sound: 'e_here' }, { id: 'thanks', sound: 'e_thanks' }]) })

// 손님이 말한 색 두 가지를 고른다.
const two = async (k, list, want, say, again) => {
  for (let misses = 0; ; misses++) {
    k.clear(); const on = []
    await new Promise(ok => {
      const cards = jars(list, list); k.cards(cards, { onTap: (c, b) => {
        if (on.includes(c.id)) { on.splice(on.indexOf(c.id), 1); b.classList.remove('down'); return }
        if (on.length > 1) return
        on.push(c.id); b.classList.add('down'); k.quiet(); k.e('e_' + c.id); if (on.length === 2) k.sleep(700).then(() => ok())
      } })
      if (misses > 1) cards.filter(c => want.includes(c.id)).forEach(c => c.el.classList.add('good'))
      k.tell(say)
    })
    if (want.every(x => on.includes(x))) { k.quiet(); k.sfx.good(); return }
    say = again
  }
}

export default {
  id: 4, title: '기분을 그려요',
  dinner: '저녁 먹을 때 서로 얼굴을 보고 기분을 맞혀 보세요. “I’m happy.”, “I’m sad.”, “I’m angry.” 중에서 골라 말하면 돼요. “Are you happy?”라고 물어봐 주셔도 좋아요.',
  // 징검다리에서 골라서 다시 할 수 있는 부분
  parts: [
    ['기분 말하기', 'happy', ['hi', 'mood', 'recall']], ['소리 탐정', 'tiger', ['hear', 'sort', 'write']], ['거울 놀이', 'mouthTip', ['mouth', 'mirror', 'repeat']], ['낱말 집 놀이', 'mat', ['blend', 'house', 'read']],
    ['표정 연기하기', 'angry', ['act']], ['슬픈 손님', VISITORS.mattSad, ['matt']], ['화난 손님', VISITORS.nickAngry, ['nick']], ['곰 손님과 갈색', VISITORS.sam, ['brown', 'sam']],
  ],
  steps: [
    /* ── 가게 문 열기 ── */
    { id: 'hi', name: '손님들의 기분', corner: 0, async run(k) {
      k.view('wide'); await k.t('t_hello'); k.uniIn(); await k.sleep(700); await k.u('u_hello'); await k.e('e_im_happy')
      const list = [['sam', 'sam', 'happy'], ['matt', 'mattSad', 'sad'], ['nick', 'nickAngry', 'angry']]
      const card = ([id, art]) => ({ id, cls: 'said', html: VISITORS[art], label: '손님', say: 's_f_' + id })
      await k.explore(list.map(card), ['t_faces']); let say = ['t_faces_pick']
      for (const [id, , mood] of shuffle(list)) { await k.think(faces(k), mood, c => ['e_im_' + c.id, 400, 's_f_' + id], [...say, 's_f_' + id]); say = [] }
    } },
    { id: 'mood', name: '내 기분 말하기', corner: 0, async run(k) {
      const c = await k.pick(MOODS.map(x => ({ id: x, pic: x })), ['t_my_mood']); k.note({ mood: c.id })
      await sayMood(k, c.id, ['t_my_say']); await k.e('e_im_' + c.id); await k.u('u_mood')
    } },
    // 다시 만날 때가 된 색을 어려워한 것부터, 네 개까지만 부른다.
    { id: 'recall', name: '배운 색 다시 부르기', corner: 0, async run(k) {
      const due = pickReview(k.state.words, 4, [], 99).filter(w => OLD.includes(w)), words = [...due, ...shuffle(MET.filter(w => !due.includes(w)))].slice(0, Math.max(3, Math.min(4, due.length)))
      await callJars(k, words, 't_recall_jars', OLD); await k.u('u_open')
    } },

    /* ── 소리 탐정 ── */
    { id: 'hear', name: '소리 탐정: 듣기', corner: 1, async run(k) {
      await k.explore(['tiger', 'tail', 'table'].map(x => ({ id: x, pic: x })), ['t_detective'])
      await k.free({ id: '맨 앞 소리 추리', skip: '잘 모르겠어요', say: ['t_same'] })
      await k.t('t_guess_ok')
    } },
    { id: 'mouth', name: '입 모양 영상', corner: 1, run: k => mouth(k, { video: 's6lN3-OJlak', right: 'tip', side: mouthSideT, shapes: ['tip', 'shut', 'round'] }) },
    { id: 'mirror', name: '거울 보기', corner: 1, run: k => mirror(k, mouthSideT, k.pic.mouthTip) },
    { id: 'repeat', name: '따라 말하기', corner: 1, run: k => repeat(k, ['tiger', 'tail', 'table']) },
    { id: 'sort', name: '바구니에 담기', corner: 1, run: k => sort(k, ['table', 'sun', 'tiger', 'monkey', 'tail', 'milk'], w => w[0] === 't', 'tiger') },
    { id: 'write', name: '글자 쓰기', corner: 1, coins: 3, async run(k) {
      k.tell(['t_write'])
      await k.draw({ title: '점선을 따라 써 봐요', kind: 'letter', colors: [COLORS.blue, COLORS.red, '#3B2A6B'], ratio: 2, guide: letterGuide(LETTERS.t), done: '다 썼어요' })
      await k.u('u_write')
    } },
    { id: 'blend', name: '두 소리 잇기', corner: 1, async run(k) { await k.slide('a', 't', 'e_at_slow', ['t_blend']); await k.e('e_at'); await k.e('e_at') } },
    { id: 'house', name: '낱말 집 만들기', corner: 1, async run(k) {
      await house(k, { say: ['t_house'] }); await k.u('u_house'); let say = ['t_house_find']
      for (const want of ['sat', 'mat', 'sat']) { await house(k, { want, say: [...say, 'e_' + want], again: ['e_' + want] }); say = [] }
    } },
    // 처음으로 혼자 읽는다. 소리를 먼저 들려주지 않는다.
    { id: 'read', name: '낱말 혼자 읽기', corner: 1, async run(k) {
      let say = ['t_read']
      for (const w of shuffle(['mat', 'sat'])) {
        const word = `<div class="card word3">${w}</div>`; k.clear(); k.el.tray.append(h(word)); k.tell(say); await k.button('읽었어요!')
        await k.think(shuffle(['mat', 'sat', 'cat']).map(x => ({ id: x, pic: x })), w, c => ['e_' + c.id, 500, 'e_' + w], [], word); await k.e('e_' + w); say = []
      }
      k.clear(); await k.t('t_read_yes')
    } },

    /* ── 들썩들썩 ── */
    { id: 'act', name: '기분 흉내 내기', corner: 2, async run(k) {
      k.clear(); await k.t('t_act'); await k.u('u_act')
      for (const w of [...shuffle(MOODS), shuffle(MOODS)[0]]) {
        k.clear(); k.tell(['e_im_' + w, 900, 'e_im_' + w]); await k.button('보여 줬어요!')
        k.clear(); k.cards([{ pic: w, cls: 'good' }]); k.sfx.good(); await Promise.all([k.act({ happy: 'jump', sad: 'stop', angry: 'run' }[w], 1700), k.e('e_' + w)])
      }
      k.clear(); k.tell(['u_act_end', 't_water']); await k.button('다녀왔어요')
    } },

    /* ── 손님이 왔어요 ── */
    { id: 'matt', name: '첫 번째 손님, 슬픈 초록 괴물', corner: 3, coins: 4, async run(k) {
      await k.t('t_knock'); await knock(k, 'mattSad', 's_matt_sad')
      await k.think(faces(k), 'sad', c => ['e_im_' + c.id, 400, 's_f_matt'], ['t_matt_look', 's_f_matt'])
      await k.free({ id: '슬픈 손님에게 무엇을 그려 줄까? (한국어도 좋아요)', skip: '그리면서 생각할래요', say: ['t_matt_idea'] })
      k.tell(['t_matt_draw']); const r = await picture(k, 'gift', '손님의 기분이 좋아질 그림을 그려요')
      await give(k, r); show(k, r); k.come('matt'); k.sfx.good(); await k.s('s_matt_glad', { show: true }); await k.s('s_matt_bye', { show: true }); await leave(k); await k.u('u_matt')
    } },
    { id: 'nick', name: '두 번째 손님, 화난 별나라 손님', corner: 3, coins: 4, async run(k) {
      await knock(k, 'nickAngry', 's_nick_mad')
      await k.think(faces(k), 'angry', c => ['e_im_' + c.id, 400, 's_f_nick'], ['t_nick_look', 's_f_nick'])
      await k.s('s_nick_two')
      await two(k, ['blue', 'red', 'white', 'black', 'pink'], ['red', 'black'], ['t_nick_two', 's_nick_two'], ['t_nick_again', 's_nick_two'])
      k.tell(['t_nick_draw']); const r = await picture(k, 'feel', '화난 마음을 그려요')
      show(k, r); k.come('nick'); k.sfx.good(); await k.s('s_nick_glad', { show: true }); await k.s('s_nick_bye', { show: true }); await leave(k); await k.u('u_nick')
    } },
    { id: 'brown', name: '새 물감, 갈색', corner: 3, async run(k) {
      await k.explore(jars(['brown'], ['brown']), ['t_brown'])
      await k.think(jars(['brown', 'black', 'orange', 'red'], OLD.concat('brown')), 'brown', c => ['e_' + c.id, 300, 'e_brown'], ['t_brown_find', 'e_brown'])
      await callJars(k, ['brown'], 't_brown_call', ['brown', 'black', 'orange'])
    } },
    { id: 'sam', name: '세 번째 손님, 기분 좋은 곰', corner: 3, coins: 4, async run(k) {
      await knock(k, 'sam', 's_sam_want')
      await k.think(faces(k), 'happy', c => ['e_im_' + c.id, 400, 's_f_sam'], ['t_sam_look', 's_f_sam'])
      await slip(k, ['brown', 'black', 'orange', 'white'], ['cat', 'dog', 'fish', 'bird'], ['t_slip', 's_sam_want'], { color: 'brown', animal: 'dog' }, ['t_slip_again', 's_sam_want'])
      await k.ask({ id: '주문 다시 말하기: a brown dog', aside: { html: animal('dog', 'brown') }, word: 'browndog', model: 'e_brown_dog', right: 'browndog', say: ['t_sam_say'], hint: ['s_sam_want'],
        choices: shuffle([{ id: 'browndog', sound: 'e_brown_dog' }, { id: 'greenfish', sound: 'e_green_fish' }]) })
      await k.e('e_brown_dog'); k.tell(['t_sam_draw']); const r = await picture(k, 'dog', '강아지를 그려요')
      await give(k, r); show(k, r); await k.s(r.colors.includes(COLORS.brown) ? 's_sam_dog' : 's_sam_wow', { show: true })
      // 맞고 틀림이 없는 물음. 어떤 기분이어도 괜찮다.
      const c = await k.pick([{ id: 'yes', pic: 'yes', cap: 'Yes!' }, { id: 'no', pic: 'no', cap: 'No.' }], ['s_sam_ask', 't_sam_ask', 's_sam_ask'])
      await k.e('e_' + c.id); k.clear(); await k.s('s_sam_' + c.id, { show: true }); await k.s('s_bye', { show: true }); await leave(k); await k.u('u_sam')
    } },

    /* ── 오늘의 장부 ── */
    { id: 'me', name: '오늘 내 기분 그리기', corner: 4, coins: 3, async run(k) { k.tell(['t_me']); const r = await picture(k, 'mood', '오늘 내 기분을 그려요'); show(k, r); await k.yay() } },
    { id: 'record', name: '내 기분 녹음하기', corner: 4, guest: false, run: k => keepVoice(k, '오늘 내 기분 한 문장', 'mood') },
    { id: 'stamps', name: '도장 찍기', corner: 4, run: k => stamps(k, ['내 기분을 영어로 말해요', '손님의 기분을 알아들어요', '짧은 낱말을 혼자 읽었어요', '혀끝으로 톡 소리를 낼 수 있어요']) },
    { id: 'shop', name: '가게 꾸미기', corner: 4, run: k => decorate(k, ['crown', 'glasses', 'ribbon', 'hotair', 'kite', 'mailbox', 'rainbow', 'balloons', 'shelf', 'lantern', 'plant', 'garland']) },
    { id: 'end', name: '마무리', corner: 4, async run(k) { k.view('wide'); await k.t('t_end'); await k.u('u_end'); k.uniOut(); await k.sleep(500) } },
  ],
}
