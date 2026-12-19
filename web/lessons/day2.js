import { mouthSideM, jar, VISITORS } from '../art/art.js'
import { h, $ } from '../engine/kit.js'
import { letterGuide, LETTERS } from '../engine/draw.js'
import { pickReview } from '../engine/review.js'
import { COLORS, INK, shuffle, jars, mouth, mirror, repeat, sort, callJars, askName, askBye, stamps, keepVoice, decorate } from './common.js'

const OLD = ['red', 'blue', 'yellow'], NEW = ['green', 'pink', 'purple'], PAINT = [...OLD, ...NEW].map(x => COLORS[x])
const nameOf = c => Object.keys(COLORS).find(x => COLORS[x] === c)
// 섞기. 이름이 없는 색은 손님이 찾는 색이 아니다.
const MIX = { 'blue+yellow': 'green', 'red+white': 'pink', 'blue+red': 'purple', 'red+yellow': 'orange', 'blue+white': '#9CC3FF', 'white+yellow': '#FFE9A0' }
const POTS = [...OLD, 'white']
const knock = async (k, id, hi) => { k.clear(); k.view('wide'); k.sfx.knock(); await k.sleep(800); k.come(id); await k.sleep(800); await k.s(hi, { show: true }) }
const leave = async k => { k.samOut(); await k.sleep(700) }
const picture = (k, kind) => k.draw({ title: kind === 'cat' ? '고양이를 그려요' : kind === 'gift' ? '손님에게 줄 그림을 그려요' : '내가 좋아하는 것을 그려요', kind, colors: [...PAINT, INK], ratio: 4 / 3 })
const show = (k, r) => { k.clear(); k.el.tray.append(h(`<div class="card drawn"><img alt="내가 그린 그림" src="${r.url}"></div>`)) }

export default {
  id: 2, title: '첫 손님',
  dinner: '저녁 먹을 때 “What do you like?”라고 물어봐 주세요. “I like ___.”라고 답할 수 있어요. 모르는 낱말은 한국어로 넣어도 괜찮아요.',
  // 징검다리에서 골라서 다시 할 수 있는 부분
  parts: [
    ['인사와 색깔', 'wave', ['hi', 'mood', 'recall']], ['소리 탐정', 'monkey', ['hear', 'sort', 'write', 'blend']], ['거울 놀이', 'mouthShut', ['mouth', 'mirror', 'repeat']], ['집에서 색 찾기', 'run', ['hunt']],
    ['물감 섞기', jar(COLORS.purple, true), ['mix', 'find', 'call']], ['고양이 손님', VISITORS.pat, ['like', 'pat']], ['초록 괴물 손님', VISITORS.matt, ['matt']], ['곰 손님', VISITORS.sam, ['sam']],
  ],
  steps: [
    /* ── 가게 문 열기 ── */
    { id: 'hi', name: '다시 만난 인사', corner: 0, async run(k) {
      k.view('wide'); await k.t('t_hello'); k.uniIn(); await k.sleep(700); await k.u('u_hello')
      await k.ask({ id: '친구에게 인사', aside: { html: k.pic.wave }, word: 'hello', model: 'e_hello', right: 'hello', say: ['t_greet'], hint: ['u_whisper', ['e_hello', { gain: .35 }]],
        choices: shuffle([{ id: 'hello', sound: 'e_hello' }, { id: 'red', sound: 'e_red' }]) })
      await Promise.all([k.act('jump', 1400), k.u('u_greet')])
    } },
    { id: 'mood', name: '오늘 기분', corner: 0, async run(k) {
      const c = await k.pick(['happy', 'sad', 'angry'].map(x => ({ id: x, pic: x })), ['t_mood'])
      k.note({ mood: c.id }); await k.e('e_' + c.id); await k.e('e_' + c.id)
    } },
    // 어려워했던 색부터 다시 부른다.
    { id: 'recall', name: '지난번 색 다시 부르기', corner: 0, async run(k) {
      const due = pickReview(k.state.words, 2, [], 99).filter(w => OLD.includes(w)), words = [...due, ...shuffle(OLD.filter(w => !due.includes(w)))]
      await callJars(k, words, 't_recall_jars'); await k.u('u_open')
    } },

    /* ── 소리 탐정 ── */
    { id: 'hear', name: '소리 탐정: 듣기', corner: 1, async run(k) {
      await k.explore(['monkey', 'monster', 'milk'].map(x => ({ id: x, pic: x })), ['t_detective'])
      await k.free({ id: '맨 앞 소리 추리', skip: '잘 모르겠어요', say: ['t_same'] })
      await k.t('t_guess_ok')
    } },
    { id: 'mouth', name: '입 모양 영상', corner: 1, run: k => mouth(k, { video: 'BcTHMOA0ocA', right: 'shut', side: mouthSideM }) },
    { id: 'mirror', name: '거울 보기', corner: 1, run: k => mirror(k, mouthSideM, k.pic.mouthShut) },
    { id: 'repeat', name: '따라 말하기', corner: 1, run: k => repeat(k, ['monkey', 'monster', 'milk']) },
    { id: 'sort', name: '바구니에 담기', corner: 1, run: k => sort(k, ['milk', 'sun', 'monkey', 'apple', 'monster', 'dog'], w => w[0] === 'm', 'monkey') },
    { id: 'write', name: '글자 쓰기', corner: 1, coins: 3, async run(k) {
      k.tell(['t_write'])
      await k.draw({ title: '점선을 따라 써 봐요', kind: 'letter', colors: [COLORS.blue, COLORS.red, INK], ratio: 2, guide: letterGuide(LETTERS.m), done: '다 썼어요' })
      await k.u('u_write')
    } },
    { id: 'blend', name: '두 소리 잇기', corner: 1, async run(k) {
      await k.slide('a', 'm', 'e_am_slow', ['t_blend']); await k.e('e_am')
      await k.slide('a', 'm', 'e_am_slow', ['t_blend_again']); await k.e('e_am')
      await k.think(shuffle(['am', 'ma', 'bo']).map(x => ({ id: x, cls: 'letter two', html: x, label: x })), 'am', () => ['e_am'], ['t_blend_find', 'e_am'])
      await k.yay()
    } },

    /* ── 들썩들썩 ── */
    { id: 'hunt', name: '집에서 색 찾기', corner: 2, async run(k) {
      k.clear(); await k.t('t_hunt'); await k.u('u_hunt')
      for (const w of shuffle(OLD)) {
        k.clear(); k.tell(['e_point', 'e_' + w, 900, 'e_' + w]); await k.button('찾았어요!')
        k.clear(); k.cards(jars([w], [w]).map(c => ({ ...c, cls: 'jar good' }))); k.sfx.good(); await Promise.all([k.act('point', 1500), k.e('e_' + w)])
      }
      k.clear(); k.tell(['u_hunt_end', 't_water']); await k.button('다녀왔어요')
    } },

    /* ── 손님이 왔어요 ── */
    { id: 'mix', name: '물감 섞기', corner: 3, async run(k) {
      const made = []; let misses = 0, say = ['t_mix']
      const slots = () => k.el.tray.append(h(`<div class="mix" aria-label="만든 색">${[0, 1, 2].map(i => made[i] ? `<i class="on">${jar(COLORS[made[i]], true)}</i>` : '<i></i>').join('')}</div>`))
      while (made.length < 3) {
        k.clear()
        const pair = await new Promise(ok => {
          const on = []; const list = jars(POTS)
          k.cards(list, { onTap: (c, b) => {
            if (on.includes(c.id)) { on.splice(on.indexOf(c.id), 1); b.classList.remove('down'); return }
            if (on.length > 1) return
            on.push(c.id); b.classList.add('down'); k.quiet(); k.e('e_' + c.id)
            if (on.length === 2) k.sleep(650).then(() => ok([...on].sort().join('+')))
          } })
          slots()
          if (misses > 1) { const [need] = Object.entries(MIX).find(([, v]) => NEW.includes(v) && !made.includes(v)); list.filter(x => need.split('+').includes(x.id)).forEach(x => x.el.classList.add('good')); say = ['u_mix_hint'] }
          k.tell(say)
        })
        k.quiet(); const got = MIX[pair], fresh = NEW.includes(got) && !made.includes(got)
        k.clear(); k.cards([{ cls: 'jar' + (fresh ? ' good' : ''), html: jar(COLORS[got] || got, true), label: '섞은 색' }])
        if (fresh) { made.push(got); misses = 0; slots(); k.sfx.good(); await k.e('e_' + got); await k.e('e_' + got); say = [] }
        else { misses++; slots(); if (COLORS[got]) await k.e('e_' + got); say = [made.includes(got) ? 'u_mix_known' : 'u_mix_other'] }
      }
      k.clear(); await k.t('t_mix_end')
    } },
    { id: 'find', name: '새 색 듣고 찾기', corner: 3, async run(k) {
      let say = ['t_new_find']
      for (const w of ['pink', 'green', 'purple', 'blue']) { await k.think(jars([...NEW, 'blue']), w, c => ['e_' + c.id, 300, 'e_' + w], [...say, 'e_' + w]); say = [] }
    } },
    { id: 'call', name: '새 색 이름 부르기', corner: 3, run: k => callJars(k, NEW, 't_new_call') },
    { id: 'like', name: 'like는 무슨 뜻일까', corner: 3, async run(k) {
      const likes = [['sam', jar(COLORS.blue, true)], ['pat', k.pic.cat], ['matt', jar(COLORS.purple, true)]]
      const cards = () => likes.map(([id, x]) => ({ id, cls: 'said', html: `<div class="both">${VISITORS[id]}<i>${x}</i></div>`, label: '손님', say: 's_like_' + id }))
      await k.explore(cards(), ['t_like'])
      await k.free({ id: 'like의 뜻 추리 (한국어도 좋아요)', skip: '잘 모르겠어요', say: ['t_like_same'] })
      const again = likes.map(([id]) => () => k.A.play('s_like_' + id))
      await k.think(shuffle([{ id: 'like', pic: 'same', cap: '좋아해' }, { id: 'eat', pic: 'food', cap: '먹고 싶어' }, { id: 'sleep', pic: 'sleep', cap: '졸려' }]), 'like', () => again, ['t_like_pick'])
      k.clear(); await k.t('t_like_yes')
    } },
    { id: 'pat', name: '첫 번째 손님, 고양이 그림', corner: 3, coins: 4, async run(k) {
      await k.t('t_knock'); await knock(k, 'pat', 's_pat_hi'); await k.s('s_pat_name')
      await askName(k, ['t_pat_name'], ['s_pat_name', 's_pat_hi']); await k.s('s_pat_nice', { show: true })
      await k.s('s_pat_want')
      await k.think(shuffle([{ id: 'cat', pic: 'cat' }, { id: 'dog', pic: 'dog' }, { id: 'milk', pic: 'milk' }]), 'cat', () => ['s_pat_want'], ['t_pat_want'])
      await k.ask({ id: '고양이는 영어로?', aside: { html: k.pic.cat }, word: 'cat', model: 'e_cat', right: 'cat', say: ['t_pat_say'], hint: ['s_pat_want'],
        choices: shuffle([{ id: 'cat', sound: 'e_cat' }, { id: 'dog', sound: 'e_dog' }]) })
      await k.s('s_pat_yes', { show: true }); k.tell(['t_pat_draw'])
      const r = await picture(k, 'cat'); let say = ['t_pat_guess']
      for (const [q, right] of [['s_pat_dog', 'no'], ['s_pat_cat', 'yes']]) {
        await k.ask({ id: right === 'yes' ? '고양이가 맞나요?' : '강아지인가요?', aside: { cls: 'drawn', html: `<img alt="내가 그린 그림" src="${r.url}">` }, word: right, model: 'e_' + right, right, say: [...say, q], hint: ['e_' + right, q],
          choices: [{ id: 'yes', pic: 'yes', label: 'Yes' }, { id: 'no', pic: 'no', label: 'No' }] })
        say = []; await k.e('e_' + right)
      }
      // 많이 칠한 색을 손님이 알아본다.
      const c = nameOf(r.main); show(k, r); await k.s(c ? 's_pat_' + c : 's_pat_wow', { show: true })
      await askBye(k, 's_pat_bye'); await leave(k); await k.u('u_pat')
    } },
    { id: 'matt', name: '두 번째 손님, 좋아하는 색', corner: 3, coins: 4, async run(k) {
      await knock(k, 'matt', 's_matt_hi'); await k.s('s_matt_want')
      await k.think(jars([...NEW, ...OLD]).map(c => ({ ...c, cls: 'jar six' })), 'purple', c => ['e_' + c.id, 300, 's_matt_want'], ['t_matt_want'])
      k.tell(['t_matt_draw']); const r = await picture(k, 'gift'); show(k, r)
      await k.s(r.colors.includes(COLORS.purple) ? 's_matt_yes' : 's_matt_wow', { show: true }); await k.s('s_matt_bye', { show: true })
      await leave(k); await k.u('u_matt')
    } },
    { id: 'sam', name: '단골손님에게 내 그림 보여 주기', corner: 3, coins: 4, async run(k) {
      await knock(k, 'sam', 's_hello'); await k.s('s_sam_ask'); await k.s('s_sam_ask')
      await k.think(shuffle([{ id: 'like', pic: 'same', cap: '내가 좋아하는 것' }, { id: 'name', pic: 'tag', cap: '내 이름' }, { id: 'time', pic: 'clock', cap: '지금 시간' }]), 'like', () => ['s_sam_ask'], ['t_sam_want'])
      k.tell(['t_sam_draw']); const r = await picture(k, 'like')
      await k.ask({ id: '내가 좋아하는 것 말하기', aside: { cls: 'drawn', html: `<img alt="내가 그린 그림" src="${r.url}">` }, word: 'like', model: 'e_like', right: 'like', say: ['t_sam_say'], hint: ['s_like_sam'],
        choices: shuffle([{ id: 'like', sound: 'e_like' }, { id: 'bye', sound: 'e_bye' }]) })
      show(k, r); await k.s('s_sam_wow', { show: true }); await k.s('s_bye', { show: true }); await leave(k); await k.u('u_sam')
    } },

    /* ── 오늘의 장부 ── */
    { id: 'stamps', name: '도장 찍기', corner: 4, run: k => stamps(k, ['좋아하는 것을 말할 수 있어요', '새 색깔 세 가지를 알아요', '손님이 원하는 그림을 알아들어요', '입술을 붙이고 콧소리를 낼 수 있어요']) },
    { id: 'record', name: '좋아하는 것 녹음하기', corner: 4, guest: false, coins: 3, run: k => keepVoice(k, '내가 좋아하는 것 두 가지', 'like') },
    { id: 'shop', name: '가게 꾸미기', corner: 4, run: k => decorate(k, ['rainbow', 'balloons', 'shelf', 'lantern', 'plant', 'garland']) },
    { id: 'end', name: '마무리', corner: 4, async run(k) { k.view('wide'); await k.t('t_end'); await k.u('u_end'); k.uniOut(); await k.sleep(500) } },
  ],
}
