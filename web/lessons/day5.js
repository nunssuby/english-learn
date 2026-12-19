import { VISITORS } from '../art/art.js'
import { h, $ } from '../engine/kit.js'
import { playBuffer, decode } from '../engine/audio.js'
import { keptVoice } from '../engine/api.js'
import { pickReview } from '../engine/review.js'
import { COLORS, shuffle, callJars, stamps, keepVoice, decorate, slip, animal, knock, leave, mine, show, sayMood, house } from './common.js'

const OLD = ['red', 'blue', 'yellow', 'green', 'pink', 'purple', 'black', 'white', 'orange', 'brown'], PAINT = OLD.map(x => COLORS[x])
const letters = list => list.map(x => ({ id: x, cls: 'letter', html: x, label: '글자 ' + x }))
const big = x => `<div class="card letter bigone">${x}</div>`
const readAloud = (k, w, say) => k.ask({ id: '혼자 읽기: ' + w, aside: { cls: 'word3', html: w }, word: w.toLowerCase(), model: 'e_' + w.toLowerCase(), right: w, say, hint: ['t_recall'],
  choices: shuffle([w, w === 'mat' ? 'sat' : 'mat']).map(x => ({ id: x, sound: 'e_' + x.toLowerCase() })) })

// 잔치 손님. 주문을 듣고, 누가 그릴지 정하고, 건네준다. 힌트는 막힐 때만 나온다.
const guest = (id, { hi, order, color, kind, title, thanks, bye, cheer, colors, animals }) => async k => {
  if (hi) await knock(k, id, hi); else { k.come(id); k.view('wide'); await k.sleep(400) }
  await k.s(order)
  await slip(k, colors, animals, ['t_order', order], { color, animal: kind }, ['t_order_again', order])
  k.tell(['t_who']); k.clear(); k.cards([{ html: animal(kind, color), label: '주문한 그림' }])
  const who = await k.buttons([['me', '내가 그릴래요'], ['pet', `${k.pet.name}에게 부탁하기`, 'plain']])
  let aside
  if (who === 'me') { k.tell(['t_draw']); const r = await k.draw({ title, kind, colors: PAINT, bg: color === 'white' ? '#CFE4FF' : '#fff', ratio: 4 / 3 }); aside = mine(r); show(k, r) }
  else { k.clear(); k.el.tray.append(h(`<div class="card easel">${animal(kind, color)}</div>`)); await Promise.all([k.u('u_mine'), k.sleep(1900)]); aside = { html: animal(kind, color) } }
  await k.ask({ id: '그림을 건네주며 하는 말', aside, word: 'here', model: 'e_here', right: 'here', say: ['t_give'], hint: ['u_whisper', ['e_here', { gain: .35 }]], choices: shuffle([{ id: 'here', sound: 'e_here' }, { id: 'thanks', sound: 'e_thanks' }]) })
  k.el.tray.append(h(`<div class="card ${aside.cls || ''}">${aside.html}</div>`)); await k.s(thanks, { show: true }); await k.s(bye, { show: true }); await leave(k); k.clear(); await k.u(cheer)
}

export default {
  id: 5, title: '개업 잔치',
  dinner: '첫 번째 주를 마쳤어요. 저녁 먹을 때 아이에게 가게 소개를 부탁해 보세요. “Hello! I’m ___. I like ___. I’m happy. Thank you!”라고 말할 수 있어요. 첫날 목소리와 함께 들어 보셔도 좋아요.',
  // 징검다리에서 골라서 다시 할 수 있는 부분
  parts: [
    ['잔치 준비', 'wave', ['hi', 'mood', 'recall']], ['글자 짝꿍', 'sock', ['first', 'twins']], ['혼자 읽기', 'mat', ['house', 'read', 'samname']], ['잔치 춤추기', 'jump', ['dance']],
    ['곰과 고양이 손님', VISITORS.sam, ['sam', 'pat']], ['괴물과 별나라 손님', VISITORS.nick, ['matt', 'nick']], ['손님들의 인사', 'cake', ['party']], ['가게 소개하기', 'same', ['intro', 'record']],
  ],
  steps: [
    /* ── 가게 문 열기 ── */
    { id: 'hi', name: '잔칫날 아침', corner: 0, async run(k) { k.view('wide'); await k.t('t_hello'); k.uniIn(); await k.sleep(700); await Promise.all([k.act('jump', 1600), k.u('u_hello')]) } },
    { id: 'mood', name: '내 기분 말하기', corner: 0, async run(k) {
      const c = await k.pick(['happy', 'sad', 'angry'].map(x => ({ id: x, pic: x })), ['t_my_mood']); k.note({ mood: c.id })
      await sayMood(k, c.id, ['t_my_say']); await k.e('e_im_' + c.id); await k.u('u_mood')
    } },
    { id: 'recall', name: '물감 통 모두 열기', corner: 0, async run(k) {
      const due = pickReview(k.state.words, 5, [], 99).filter(w => OLD.includes(w)), words = [...due, ...shuffle(['brown', 'black', 'white', 'orange'].filter(w => !due.includes(w)))].slice(0, 4)
      await callJars(k, words, 't_recall_jars', OLD); await k.u('u_open')
    } },

    /* ── 소리 탐정 ── */
    { id: 'first', name: '첫소리 글자 찾기', corner: 1, async run(k) {
      let say = ['t_first']
      for (const [w, x] of shuffle([['monkey', 'm'], ['sock', 's'], ['tiger', 't'], ['apple', 'a'], ['milk', 'm'], ['sun', 's'], ['table', 't']]).slice(0, 5)) {
        await k.think(letters(['a', 'm', 's', 't']), x, () => ['t_recall', 'e_' + w], [...say, 'e_' + w], `<div class="card">${k.pic[w]}</div>`); await k.e('e_' + w); say = []
      }
      k.clear(); await k.u('u_first')
    } },
    { id: 'twins', name: '큰 글자와 작은 글자 짝꿍', corner: 1, async run(k) {
      let say = ['t_twins']
      for (const x of ['S', 'M', 'T', 'A']) { await k.think(letters(shuffle(['a', 'm', 's', 't'])), x.toLowerCase(), () => [], say, big(x)); await k.e({ S: 'e_sun', M: 'e_monkey', T: 'e_tiger', A: 'e_apple' }[x]); say = [] }
      await k.think(shuffle([{ id: 'sound', html: k.icon.ear, cap: '소리가 같아' }, { id: 'shape', pic: 'tag', cap: '모양이 같아' }]), 'sound', () => ['e_sun'], ['t_twins_why'], big('S s'))
      k.clear(); await k.t('t_twins_yes')
    } },
    { id: 'house', name: '낱말 집 놀이', corner: 1, async run(k) { let say = ['t_house']; for (const want of shuffle(['mat', 'sat'])) { await house(k, { want, say: [...say, 'e_' + want], again: ['e_' + want] }); say = [] } } },
    { id: 'read', name: '소리 내어 읽기', corner: 1, coins: 3, async run(k) {
      for (const [i, w] of shuffle(['mat', 'sat']).entries()) { await readAloud(k, w, [i ? 't_read_next' : 't_read']); k.cards([{ pic: w, cls: 'good' }]); await k.e('e_' + w); await k.sleep(500) }
      k.clear(); await k.u('u_read')
    } },

    /* ── 들썩들썩 ── */
    { id: 'dance', name: '잔치 춤추기', corner: 2, async run(k) {
      k.clear(); await k.t('t_dance'); await k.u('u_dance')
      for (const w of [...shuffle(['jump', 'clap', 'run', 'point']), 'stop']) {
        k.clear(); k.tell(['e_' + w, 900, 'e_' + w]); await k.button('했어요!')
        k.clear(); k.cards([{ pic: w, cls: 'good' }]); await Promise.all([k.act(w, 1500), k.e('e_' + w)])
      }
      k.clear(); k.tell(['u_dance_end', 't_water']); await k.button('다녀왔어요')
    } },

    /* ── 손님이 왔어요 ── */
    // 첫날부터 달고 있던 이름표를 처음으로 혼자 읽는다.
    { id: 'samname', name: '손님 이름표 읽기', corner: 3, coins: 3, async run(k) {
      await k.t('t_knock'); await knock(k, 'sam', 's_sam_hello'); await readAloud(k, 'Sam', ['t_sam_tag'])
      await k.s('s_sam_me', { show: true }); k.sfx.good(); await k.t('t_sam_yes')
    } },
    { id: 'sam', name: '첫 번째 잔치 손님, 곰', corner: 3, coins: 3, run: guest('sam', { order: 's_sam_order', color: 'yellow', kind: 'bird', title: '새를 그려요', thanks: 's_sam_wow', bye: 's_bye', cheer: 'u_guest1', colors: ['yellow', 'green', 'orange', 'white', 'red'], animals: ['bird', 'fish', 'cat', 'dog'] }) },
    { id: 'pat', name: '두 번째 잔치 손님, 고양이', corner: 3, coins: 3, run: guest('pat', { hi: 's_pat_hi', order: 's_pat_order', color: 'pink', kind: 'cat', title: '고양이를 그려요', thanks: 's_pat_glad', bye: 's_pat_bye', cheer: 'u_guest2', colors: ['purple', 'pink', 'red', 'orange', 'black'], animals: ['dog', 'cat', 'bird', 'fish'] }) },
    { id: 'matt', name: '세 번째 잔치 손님, 초록 괴물', corner: 3, coins: 3, run: guest('matt', { hi: 's_matt_hi5', order: 's_matt_order', color: 'purple', kind: 'fish', title: '물고기를 그려요', thanks: 's_matt_wow', bye: 's_matt_bye', cheer: 'u_guest3', colors: ['blue', 'pink', 'purple', 'brown', 'black'], animals: ['fish', 'dog', 'cat', 'bird'] }) },
    { id: 'nick', name: '네 번째 잔치 손님, 별나라', corner: 3, coins: 3, run: guest('nick', { hi: 's_nick_hi5', order: 's_nick_order', color: 'orange', kind: 'dog', title: '강아지를 그려요', thanks: 's_nick_wow', bye: 's_nick_bye', cheer: 'u_guest4', colors: ['yellow', 'brown', 'red', 'orange', 'white'], animals: ['cat', 'bird', 'dog', 'fish'] }) },
    { id: 'party', name: '손님들의 인사', corner: 3, async run(k) {
      await k.explore(['sam', 'pat', 'matt', 'nick'].map(id => ({ id, cls: 'said', html: VISITORS[id], label: '손님', say: `s_${id}_cheer` })), ['t_party'])
      await k.ask({ id: '손님들에게 고맙다고 말하기', aside: { html: k.pic.cake }, word: 'thanks', model: 'e_thanks', right: 'thanks', say: ['t_party_thanks'], hint: ['e_thanks'], choices: shuffle([{ id: 'thanks', sound: 'e_thanks' }, { id: 'bye', sound: 'e_bye' }]) })
      await Promise.all([k.act('clap', 2200), k.u('u_party')])
    } },

    /* ── 오늘의 장부 ── */
    { id: 'intro', name: '가게 소개 연습', corner: 4, run: k => k.explore([['im', 'tag'], ['like', 'same'], ['im_happy', 'happy'], ['thanks', 'give']].map(([id, p]) => ({ id, pic: p })), ['t_intro']) },
    { id: 'record', name: '가게 소개 녹음하기', corner: 4, guest: false, coins: 3, run: k => keepVoice(k, '우리 가게 소개', 'intro', { slow: true, aside: `<div class="cue">${['tag', 'same', 'happy', 'give'].map(x => `<i>${k.pic[x]}</i>`).join('')}</div>` }) },
    // 첫날 목소리와 오늘 목소리를 번갈아 듣는다. 남긴 목소리가 없으면 넘어간다.
    { id: 'then', name: '첫날의 나, 오늘의 나', corner: 4, guest: false, async run(k) {
      const get = async (...keeps) => { for (const x of keeps) { const b = await keptVoice(x), a = b && await decode(b).catch(() => null); if (a) return a } return null }
      const [old, now] = await Promise.all([get('firstday', 'like'), get('intro')])
      if (old && now) {
        const seen = new Set(), c = h(`<div class="cards"><button class="card cap">${k.icon.ear}<span>첫날의 나</span></button><button class="card cap">${k.icon.ear}<span>오늘의 나</span></button></div>`); k.clear(); k.view(); k.el.tray.append(c); k.tell(['t_then'])
        await new Promise(ok => [old, now].forEach((b, i) => { c.children[i].onclick = () => { k.tell([() => playBuffer(b)]); c.children[i].classList.add('heard'); seen.add(i); if (seen.size === 2 && !c.nextSibling) k.button('다 들었어요').then(ok) } }))
        await k.free({ id: '뭐가 달라졌어? (한국어도 좋아요)', skip: '잘 모르겠어요', say: ['t_changed'] })
      }
      k.clear(); await k.t('t_proud'); await k.u('u_proud')
    } },
    { id: 'stamps', name: '도장 찍기', corner: 4, run: k => stamps(k, ['손님 이름을 혼자 읽었어요', '큰 글자와 작은 글자의 짝을 알아요', '손님 네 명의 주문을 받았어요', '우리 가게를 영어로 소개했어요']) },
    { id: 'shop', name: '가게 꾸미기', corner: 4, run: k => decorate(k, ['wand', 'flower', 'bag', 'crown', 'glasses', 'ribbon', 'hotair', 'kite', 'mailbox', 'rainbow', 'balloons', 'shelf', 'lantern', 'plant', 'garland']) },
    { id: 'end', name: '다음 주의 발자국', corner: 4, async run(k) {
      k.clear(); k.sfx.knock(); await k.sleep(900); const seen = new Set()
      await new Promise(ok => { k.cards(['paw1', 'paw2', 'paw3'].map(x => ({ id: x, pic: x, label: '발자국' })), { onTap: (c, b) => { k.sfx.tap(); b.classList.add('heard'); seen.add(c.id); if (seen.size === 3 && !b.parentNode.nextSibling) k.button('누굴까?').then(ok) } }); k.tell(['t_paws']) })
      k.clear(); k.view('wide'); await k.u('u_paws'); await k.t('t_end'); await k.u('u_end'); k.uniOut(); await k.sleep(500)
    } },
  ],
}
