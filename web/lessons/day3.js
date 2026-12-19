import { mouthSideS, jar, VISITORS, ANIMALS } from '../art/art.js'
import { h, $ } from '../engine/kit.js'
import { letterGuide, LETTERS } from '../engine/draw.js'
import { pickReview } from '../engine/review.js'
import { ORDER, WORDS, judge, readOrder } from '../engine/match.js'
import { COLORS, shuffle, jars, mouth, mirror, repeat, sort, callJars, askBye, stamps, keepVoice, decorate, slip, animal, knock, leave, mine, show } from './common.js'

const NEW = ['black', 'white', 'orange'], MET = ['green', 'pink', 'purple'], FIRST = ['red', 'blue', 'yellow']
const { colors: ALL, animals: ZOO } = ORDER
const SKY = '#CFE4FF'
const picture = (k, kind, bg) => k.draw({ title: { fish: '물고기를 그려요', bird: '새를 그려요', dog: '강아지를 그려요' }[kind], kind, bg, colors: ALL.map(x => COLORS[x]), ratio: 4 / 3 })

// 물감 통과 동물을 순서대로 눌러서 말을 만든다. 손님이 알아듣는 순서를 스스로 찾는다.
const build = async (k, c, a, say) => {
  while (true) {
    k.clear(); k.view()
    const box = h('<div class="build"><div class="slots" aria-label="말하는 순서"><i></i><i></i></div></div>'), order = []
    const parts = { color: jar(COLORS[c], true), animal: ANIMALS[a]('#FFF6E0') }
    await new Promise(ok => {
      const row = h('<div class="cards"></div>')
      for (const x of shuffle(['color', 'animal'])) {
        const b = h(`<button class="card" aria-label="${x === 'color' ? '물감 통' : '동물 그림'}">${parts[x]}</button>`)
        b.onclick = () => { if (order.includes(x)) return; k.quiet(); k.sfx.tap(); b.classList.add('down'); const s = $('.slots', box).children[order.length]; s.innerHTML = parts[x]; s.className = 'on'; order.push(x); if (order.length === 2) ok() }
        row.append(b)
      }
      box.append(row); k.el.tray.append(box); k.tell(say)
    })
    await k.sleep(250)
    if (order[0] === 'color') { await k.e(`e_${c}_${a}`); k.sfx.good(); k.clear(); k.cards([{ html: animal(a, c), cls: 'good', label: '손님이 알아들은 그림' }]); await k.s('s_nick_ok', { show: true }); await k.sleep(300); return }
    await k.e(`e_${a}_${c}`); k.el.sam.classList.add('huh'); await k.s('s_nick_huh', { show: true }); k.el.sam.classList.remove('huh'); await k.u('u_huh'); say = []
  }
}

// 그림을 건네주며 하는 말. 처음에는 본보기를 듣고, 다음부터는 떠올려서 말한다.
const give = (k, r, first) => k.ask({ id: '그림을 건네주며 하는 말', aside: mine(r), word: 'here', model: 'e_here', right: 'here', say: first ? ['t_here', 'e_here'] : ['t_here_again'],
  hint: first ? ['e_here'] : ['u_whisper', ['e_here', { gain: .35 }]], choices: shuffle([{ id: 'here', sound: 'e_here' }, first ? { id: 'bye', sound: 'e_bye' } : { id: 'hello', sound: 'e_hello' }]) })

export default {
  id: 3, title: '주문이 들어왔어요',
  dinner: '저녁 먹을 때 그림 가게 놀이를 해 보세요. “A blue cat, please.”처럼 색깔과 동물을 넣어 주문하고, 종이에 그려 주면 “Here you are.”, “Thank you!”라고 주고받으면 돼요.',
  // 징검다리에서 골라서 다시 할 수 있는 부분
  parts: [
    ['인사와 색깔', 'wave', ['hi', 'mood', 'recall']], ['소리 탐정', 'sun', ['hear', 'sort', 'write', 'turtle']], ['거울 놀이', 'mouthTeeth', ['mouth', 'mirror', 'repeat']], ['동물 흉내 내기', 'bird', ['animals', 'move', 'names']],
    ['새 물감 통', jar(COLORS.orange, true), ['paint', 'call']], ['별나라 손님', VISITORS.nick, ['order', 'nick']], ['고양이와 초록 괴물', VISITORS.pat, ['pat', 'matt']], ['내가 손님', 'give', ['swap']],
  ],
  steps: [
    /* ── 가게 문 열기 ── */
    { id: 'hi', name: '좋아하는 것 주고받기', corner: 0, async run(k) {
      k.view('wide'); await k.t('t_hello'); k.uniIn(); await k.sleep(700); await k.u('u_hello'); await k.e('e_like')
      await k.ask({ id: '내가 좋아하는 것 말하기', aside: { html: k.pic.same }, word: 'like', model: 'e_like', right: 'like', say: ['t_like_you'], hint: ['s_like_sam'],
        choices: shuffle([{ id: 'like', sound: 'e_like' }, { id: 'bye', sound: 'e_bye' }]) })
      await Promise.all([k.act('jump', 1400), k.u('u_like')])
    } },
    { id: 'mood', name: '오늘 기분', corner: 0, async run(k) {
      const c = await k.pick(['happy', 'sad', 'angry'].map(x => ({ id: x, pic: x })), ['t_mood'])
      k.note({ mood: c.id }); await k.e('e_' + c.id); await k.e('e_' + c.id)
    } },
    // 다시 만날 때가 된 색을 어려워한 것부터, 네 개까지만 부른다.
    { id: 'recall', name: '배운 색 다시 부르기', corner: 0, async run(k) {
      const old = [...MET, ...FIRST], due = pickReview(k.state.words, 3, [], 99).filter(w => old.includes(w)), words = [...due, ...shuffle(MET.filter(w => !due.includes(w)))].slice(0, Math.max(3, Math.min(4, due.length)))
      await callJars(k, words, 't_recall_jars', old); await k.u('u_open')
    } },

    /* ── 소리 탐정 ── */
    { id: 'hear', name: '소리 탐정: 듣기', corner: 1, async run(k) {
      await k.explore(['sun', 'sock', 'sad'].map(x => ({ id: x, pic: x })), ['t_detective'])
      await k.free({ id: '맨 앞 소리 추리', skip: '잘 모르겠어요', say: ['t_same'] })
      await k.t('t_guess_ok')
    } },
    { id: 'mouth', name: '입 모양 영상', corner: 1, run: k => mouth(k, { video: 'a5HJUiUSyaA', right: 'teeth', side: mouthSideS, shapes: ['teeth', 'shut', 'open'] }) },
    { id: 'mirror', name: '거울 보기', corner: 1, run: k => mirror(k, mouthSideS, k.pic.mouthTeeth) },
    { id: 'repeat', name: '따라 말하기', corner: 1, run: k => repeat(k, ['sun', 'sock', 'sad']) },
    { id: 'sort', name: '바구니에 담기', corner: 1, run: k => sort(k, ['sock', 'monkey', 'sun', 'apple', 'sad', 'dog'], w => w[0] === 's', 'sun') },
    { id: 'write', name: '글자 쓰기', corner: 1, coins: 3, async run(k) {
      k.tell(['t_write'])
      await k.draw({ title: '점선을 따라 써 봐요', kind: 'letter', colors: [COLORS.blue, COLORS.red, '#3B2A6B'], ratio: 2, guide: letterGuide(LETTERS.s), done: '다 썼어요' })
      await k.u('u_write')
    } },
    // 글자 없이 귀로만 소리를 이어 낱말을 찾는다.
    { id: 'turtle', name: '거북이 말 알아맞히기', corner: 1, async run(k) {
      const words = ['sun', 'milk', 'sock']
      for (const [i, w] of words.entries()) {
        const slow = `e_${w}_slow`; k.clear()
        await new Promise(ok => { const b = k.cards([{ pic: 'turtle', label: '거북이 소리 듣기' }], { onTap: async () => { if (await k.e(slow) && !b.nextSibling) k.button('알 것 같아요!').then(ok) } }); k.tell([i ? 't_turtle_next' : 't_turtle', slow]) })
        await k.think(shuffle([...words, 'cat']).map(x => ({ id: x, pic: x })), w, c => ['e_' + c.id, 300, slow], i ? [slow] : ['t_turtle_pick', slow])
        await k.e('e_' + w); await k.e(slow)
      }
      k.clear(); await k.t('t_turtle_end')
    } },

    /* ── 들썩들썩 ── */
    { id: 'animals', name: '동물 만나기', corner: 2, run: k => k.explore(['fish', 'bird', 'cat', 'dog'].map(x => ({ id: x, pic: x })), ['t_animals']) },
    { id: 'move', name: '듣고 동물 흉내 내기', corner: 2, async run(k) {
      k.clear(); await k.t('t_move'); await k.u('u_move')
      for (const w of shuffle(ZOO)) {
        k.clear(); k.tell(['e_' + w, 900, 'e_' + w]); await k.button('흉내 냈어요!')
        k.clear(); k.cards([{ pic: w, cls: 'good' }]); k.sfx.good(); await Promise.all([k.act({ fish: 'run', bird: 'jump', cat: 'point', dog: 'run' }[w], 1700), k.e('e_' + w)])
      }
      k.clear(); await k.u('u_move_end')
    } },
    { id: 'names', name: '동물 이름 말하기', corner: 2, async run(k) {
      for (const [i, w] of ['fish', 'bird', 'dog'].entries()) {
        await k.ask({ id: '동물 이름 말하기', aside: { html: k.pic[w] }, word: w, model: 'e_' + w, right: w, say: [i ? 't_names_next' : 't_names'], hint: ['u_whisper', ['e_' + w, { gain: .35 }]],
          choices: shuffle([w, shuffle(ZOO.filter(x => x !== w))[0]]).map(x => ({ id: x, sound: 'e_' + x })) })
        k.cards([{ pic: w, cls: 'good' }]); await Promise.all([k.act(w === 'bird' ? 'jump' : 'run', 1700), k.e('e_' + w)])
      }
      k.clear(); k.tell(['t_water']); await k.button('다녀왔어요')
    } },

    /* ── 손님이 왔어요 ── */
    { id: 'paint', name: '새 물감 듣고 찾기', corner: 3, async run(k) {
      await k.explore(jars(NEW, NEW), ['t_paint']); let say = ['t_new_find']
      for (const w of ['white', 'orange', 'black']) { await k.think(jars([...NEW, 'yellow'], NEW), w, c => ['e_' + c.id, 300, 'e_' + w], [...say, 'e_' + w]); say = [] }
    } },
    { id: 'call', name: '새 물감 이름 부르기', corner: 3, run: k => callJars(k, NEW, 't_new_call') },
    { id: 'order', name: '어떤 말이 먼저일까', corner: 3, async run(k) {
      const orders = [['pat', 'cat', 'blue'], ['matt', 'bird', 'red'], ['sam', 'fish', 'yellow']]
      await k.explore(orders.map(([id, a, c]) => ({ id, cls: 'said', html: `<div class="both">${VISITORS[id]}<i>${animal(a, c)}</i></div>`, label: '손님', say: 's_ord_' + id })), ['t_orders'])
      await knock(k, 'nick', 's_nick_hi'); let say = ['t_build']
      for (const [c, a] of [['blue', 'cat'], ['black', 'dog'], ['pink', 'fish']]) { await build(k, c, a, say); say = ['t_build_next'] }
      k.samQuiet(); await k.free({ id: '말의 순서 추리 (한국어도 좋아요)', skip: '잘 모르겠어요', say: ['t_rule_ask'] })
      await k.think(shuffle([{ id: 'color', html: jar(COLORS.blue, true), cap: '색깔 먼저' }, { id: 'animal', html: ANIMALS.cat('#FFF6E0'), cap: '동물 먼저' }]), 'color', () => ['e_blue_cat', 300, 'e_black_dog'], ['t_rule_pick'])
      k.clear(); await k.t('t_rule')
    } },
    { id: 'nick', name: '첫 번째 주문, 별나라 손님', corner: 3, visitor: 'nick', coins: 4, async run(k) {
      k.view('wide'); await k.sleep(500); await k.s('s_nick_want'); await k.s('s_nick_want')
      await k.think(shuffle([['fish', 'green'], ['fish', 'blue'], ['bird', 'green'], ['cat', 'red']]).map(([a, c]) => ({ id: c + a, html: animal(a, c) })), 'greenfish', () => ['s_nick_want'], ['t_nick_want'])
      await k.ask({ id: '주문 다시 말하기: a green fish', aside: { html: animal('fish', 'green') }, word: 'greenfish', model: 'e_green_fish', right: 'greenfish', say: ['t_nick_say'], hint: ['s_nick_want'],
        choices: shuffle([{ id: 'greenfish', sound: 'e_green_fish' }, { id: 'bluecat', sound: 'e_blue_cat' }]) })
      await k.e('e_green_fish'); k.tell(['t_draw']); const r = await picture(k, 'fish')
      await give(k, r, true); show(k, r)
      await k.s(r.colors.includes(COLORS.green) ? 's_nick_yes' : 's_nick_wow', { show: true }); await k.s('s_nick_bye', { show: true }); await leave(k); await k.u('u_nick')
    } },
    { id: 'pat', name: '두 번째 주문, 하얀 그림', corner: 3, coins: 4, async run(k) {
      await k.t('t_knock'); await knock(k, 'pat', 's_pat_hi2'); await k.s('s_pat_order')
      await slip(k, ['black', 'white', 'orange', 'blue'], ['bird', 'cat', 'dog'], ['t_slip', 's_pat_order'], { color: 'white', animal: 'bird' }, ['t_slip_again', 's_pat_order'])
      k.tell(['t_white']); const r = await picture(k, 'bird', SKY); let say = ['t_check']
      for (const [q, right] of [['s_pat_q1', 'no'], ['s_pat_q2', 'yes']]) {
        await k.ask({ id: right === 'yes' ? '하얀 새가 맞나요?' : '파란 물고기인가요?', aside: mine(r), word: right, model: 'e_' + right, right, say: [...say, q], hint: ['e_' + right, q],
          choices: [{ id: 'yes', pic: 'yes', label: 'Yes' }, { id: 'no', pic: 'no', label: 'No' }] })
        say = []; await k.e('e_' + right)
      }
      await give(k, r); show(k, r); await k.s('s_pat_thanks', { show: true })
      await askBye(k, 's_pat_bye'); await leave(k); await k.u('u_pat')
    } },
    { id: 'matt', name: '세 번째 주문, 긴 말 듣기', corner: 3, coins: 4, async run(k) {
      await knock(k, 'matt', 's_matt_hi'); await k.s('s_matt_order')
      await slip(k, ['black', 'white', 'purple', 'red'], ['dog', 'cat', 'fish', 'bird'], ['t_slip', 's_matt_order'], { color: 'black', animal: 'dog' }, ['t_slip_again', 's_matt_order'])
      k.tell(['t_draw']); const r = await picture(k, 'dog')
      await give(k, r); show(k, r); await k.s(r.colors.includes(COLORS.black) ? 's_matt_dog' : 's_matt_wow', { show: true }); await k.s('s_matt_bye', { show: true })
      await leave(k); await k.u('u_matt')
    } },
    // 역할을 바꿔서 아이가 주문한다. 들은 색깔과 동물을 그대로 그려 준다.
    { id: 'swap', name: '내가 손님 되기', corner: 3, coins: 3, async run(k) {
      k.clear(); k.view('wide'); await k.t('t_swap'); await k.t('t_please'); await k.e('e_please'); await k.e('e_order'); await k.u('u_swap')
      for (let turn = 0; ; turn++) {
        let got = {}, heard = false, korean = false
        if (!k.hand && !k.micOff) {
          for (let i = 0; i < 2 && !(got.color && got.animal); i++) {
            k.clear(); const m = k.mic(); k.tell(i ? [korean ? 't_korean' : 't_sorry1'] : turn ? ['u_swap'] : [])
            const p = await m.wait(i ? 12000 : 15000); if (p !== 'press') { m.stop(); break }
            const r = await m.hear({ word: 'order', ask: '동물 그림 주문하기' })
            if (r.verdict === 'denied' || r.verdict === 'down') break
            const o = readOrder(r); heard ||= r.verdict !== 'silent'; korean = [...ALL, ...ZOO].some(w => judge(WORDS[w], r) === 'korean'); got = { color: got.color || o.color, animal: got.animal || o.animal }
          }
        }
        if (!(got.color && got.animal)) got = await slip(k, ALL, ZOO, heard ? ['u_swap_miss'] : ['t_swap_pick'])
        const { color, animal: a } = got
        k.clear(); k.view(); await k.e(`e_${color}_${a}`)
        k.el.tray.append(h(`<div class="card easel">${animal(a, color)}</div>`)); await Promise.all([k.u('u_swap_draw'), k.sleep(1900)]); await k.e('e_here')
        await k.ask({ id: '그림을 받고 하는 말', aside: { html: animal(a, color) }, word: 'thanks', model: 'e_thanks', right: 'thanks', say: ['t_thanks'], hint: ['e_thanks'],
          choices: shuffle([{ id: 'thanks', sound: 'e_thanks' }, { id: 'here', sound: 'e_here' }]) })
        k.clear(); await k.u('u_swap_end')
        if (turn > 1) break
        k.cards([{ html: animal(a, color), label: '받은 그림' }]); if (await k.buttons([['more', '하나 더 주문하기'], ['done', '다 했어요', 'plain']]) === 'done') break
      }
      k.clear()
    } },

    /* ── 오늘의 장부 ── */
    { id: 'stamps', name: '도장 찍기', corner: 4, run: k => stamps(k, ['자세한 주문을 알아들어요', '색깔과 동물을 이어서 말해요', '그림을 건네며 영어로 말해요', '이 사이로 바람 소리를 낼 수 있어요']) },
    { id: 'record', name: '주문하는 목소리 녹음하기', corner: 4, guest: false, coins: 3, run: k => keepVoice(k, '내가 손님이 되어 주문하기', 'order') },
    { id: 'shop', name: '가게 꾸미기', corner: 4, run: k => decorate(k, ['hotair', 'kite', 'mailbox', 'rainbow', 'balloons', 'shelf', 'lantern', 'plant', 'garland']) },
    { id: 'end', name: '마무리', corner: 4, async run(k) { k.view('wide'); await k.t('t_end'); await k.u('u_end'); k.uniOut(); await k.sleep(500) } },
  ],
}
