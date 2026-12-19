import { mouthSide, jar, svgUrl, VISITORS } from '../art/art.js'
import { h } from '../engine/kit.js'
import { letterGuide, LETTERS } from '../engine/draw.js'
import { COLORS, INK, shuffle, jars, mouth, mirror, repeat, sort, callJars, askName, askBye, stamps, keepVoice, decorate } from './common.js'

const { red: RED, blue: BLUE, yellow: YELLOW } = COLORS, JARS = ['red', 'blue', 'yellow']
const VERBS = ['jump', 'clap', 'point', 'run', 'stop']

export default {
  id: 1, title: '가게 문을 열자',
  dinner: "저녁 먹을 때 “What's your name?”이라고 물어봐 주세요. “I'm ___.”이라고 답할 수 있어요.",
  // 징검다리에서 골라서 다시 할 수 있는 부분
  parts: [
    ['인사와 글자 찾기', 'wave', ['meet', 'mood', 'know', 'letters']], ['소리 탐정', 'apple', ['hear', 'sort', 'write']], ['거울 놀이', 'mouthOpen', ['mouth', 'mirror', 'repeat']], ['몸으로 놀기', 'jump', ['move', 'boss']],
    ['물감 통 열기', jar(RED, true), ['jars', 'call']], ['친구 색칠하기', 'pet', ['color', 'name']], ['간판 그리기', 'tag', ['sign']], ['곰 손님', VISITORS.sam, ['sam', 'yesno']],
  ],
  steps: [
    /* ── 가게 문 열기 ── */
    { id: 'meet', name: '인사와 마이크 켜기', corner: 0, async run(k) {
      k.view('wide')
      await k.t('t_hello'); await k.t('t_open'); await k.t('t_rule')
      k.uniIn(); await k.sleep(700); await k.u('u_hello')
      if (k.touchOnly) return
      const m = k.mic(); k.tell(['t_mic'])
      const p = await m.wait(20000)
      const r = p === 'press' ? await m.hear({ word: 'any', ask: '마이크 켜 보기' }) : { verdict: p }
      k.clear()
      r.verdict === 'yes' || r.verdict === 'unclear' ? (k.sfx.good(), await k.u('u_heard')) : await k.t('t_mic_later')
    } },
    { id: 'mood', name: '오늘 기분', corner: 0, async run(k) {
      const c = await k.pick(['happy', 'sad', 'angry'].map(x => ({ id: x, pic: x })), ['t_mood'])
      k.note({ mood: c.id }); await k.e('e_' + c.id); await k.e('e_' + c.id); await k.u('u_mood')
    } },
    { id: 'know', name: '아는 영어 말하기', corner: 0, async run(k) {
      if (k.hand || k.micOff) return
      let n = 0, say = ['t_know']
      for (let i = 0; i < 6; i++) {
        const r = await k.free({ id: '영어로 아는 말', skip: n ? '이제 없어요' : '생각이 안 나요', say })
        if (r.verdict === 'skip' || r.verdict === 'denied') break
        if (r.verdict === 'yes') { n++; k.sfx.good(); say = ['u_know' + Math.min(n, 3)] } else say = []
      }
      if (n) await k.t('t_know_end')
    } },
    { id: 'letters', name: '글자 찾기', corner: 0, coins: 3, async run(k) {
      const log = {}; let say = ['t_letters']
      for (const x of ['S', 'M', 'A', 'B', 'T', 'O']) {
        const set = shuffle([x, ...shuffle(['S', 'M', 'A', 'B', 'T', 'O'].filter(y => y !== x)).slice(0, 2)])
        log[x] = await k.think(set.map(y => ({ id: y, cls: 'letter', html: y, label: y })), x, c => ['e_L_' + c.id, 250, 'e_L_' + x], [...say, 'e_L_' + x]); say = []
      }
      k.note({ letters: log }); k.clear(); await k.t('t_letters_end')
    } },

    /* ── 소리 탐정 ── */
    { id: 'hear', name: '소리 탐정: 듣기', corner: 1, async run(k) {
      await k.explore(['apple', 'animal', 'angry'].map(x => ({ id: x, pic: x })), ['t_detective'])
      await k.free({ id: '맨 앞 소리 추리', skip: '잘 모르겠어요', say: ['t_same'] })
      await k.t('t_guess_ok')
    } },
    { id: 'mouth', name: '입 모양 영상', corner: 1, run: k => mouth(k, { video: 'bdAz2QuVLq0', right: 'open', side: mouthSide }) },
    { id: 'mirror', name: '거울 보기', corner: 1, run: k => mirror(k, mouthSide, k.pic.mouthOpen) },
    { id: 'repeat', name: '따라 말하기', corner: 1, run: k => repeat(k, ['apple', 'animal', 'angry']) },
    { id: 'sort', name: '바구니에 담기', corner: 1, run: k => sort(k, ['apple', 'milk', 'animal', 'sun', 'angry', 'dog'], w => 'aeiou'.includes(w[0]), 'apple') },
    { id: 'write', name: '글자 쓰기', corner: 1, coins: 3, async run(k) {
      k.tell(['t_write'])
      await k.draw({ title: '점선을 따라 써 봐요', kind: 'letter', colors: [BLUE, RED, INK], ratio: 2, guide: letterGuide(LETTERS.a), done: '다 썼어요' })
      await k.u('u_write')
    } },

    /* ── 들썩들썩 ── */
    { id: 'move', name: '몸으로 따라 하기', corner: 2, async run(k) {
      k.clear(); await k.t('t_move')
      for (const v of VERBS) { k.clear(); k.cards([{ pic: v }]); k.act(v, 3400); await k.e('e_' + v); await k.sleep(1600); await k.e('e_' + v); await k.sleep(1500) }
      k.clear(); await k.t('t_move_listen'); k.uniOut(); await k.sleep(500)
      for (const v of shuffle(VERBS)) { await k.e('e_' + v); await k.sleep(3200); k.cards([{ pic: v, cls: 'good' }]); k.sfx.good(); await k.sleep(1300); k.clear() }
      k.uniIn(); await k.sleep(500)
    } },
    { id: 'boss', name: '영어로 시키기', corner: 2, coins: 3, async run(k) {
      const done = new Set(); let say = ['t_boss'], mic = !k.hand && !k.micOff
      for (let i = 0; i < 8 && done.size < 4; i++) {
        k.clear()
        const v = await new Promise(ok => {
          let m; k.cards(VERBS.map(x => ({ id: x, pic: x, cls: 'small' })), { onTap: c => { m?.stop(); ok(c.id) } })
          if (mic) { m = k.mic({ hand: false }); (async () => { if (await m.wait() === 'press') { const r = await m.hear({ find: VERBS.join(','), ask: k.pet.name + '에게 시키기' }); ok(r.found || (r.verdict === 'denied' || r.verdict === 'down' ? 'off' : 'again')) } })() }
          k.tell(say); say = []
        })
        k.quiet()
        if (v === 'off') { mic = false; continue }
        if (v === 'again') { say = ['t_sorry1']; continue }
        done.add(v); await Promise.all([k.e('e_' + v), k.act(v)])
      }
      k.clear(); await k.u('u_tired'); k.tell(['t_water']); await k.button('다녀왔어요')
    } },

    /* ── 손님이 왔어요 ── */
    { id: 'jars', name: '물감 통 듣기', corner: 3, async run(k) {
      await k.explore(jars(JARS), ['t_paint']); let say = ['t_paint_find']
      for (const w of ['blue', 'red', 'yellow', 'red', 'blue']) { await k.think(jars(JARS), w, c => ['e_' + c.id, 300, 'e_' + w], [...say, 'e_' + w]); say = [] }
    } },
    { id: 'call', name: '물감 통 부르기', corner: 3, run: k => callJars(k, JARS, 't_paint_call') },
    { id: 'color', name: '친구 색칠하기', corner: 3, async run(k) {
      k.tell(['t_color'])
      const r = await k.draw({ title: `${k.pet.name}${k.pet.id==='rabbit'?'를':'을'} 마음대로 칠해 줘요`, kind: 'pet', colors: [RED, BLUE, YELLOW], ratio: 440 / 460, base: svgUrl(k.pet.art), size: 1000 })
      k.setUnicorn(r.url); await k.act('jump', 1400); await k.u('u_color')
    } },
    { id: 'name', name: '이름표 쓰기', corner: 3, async run(k) {
      k.tell(['t_name'])
      const r = await k.draw({ title: `${k.pet.name} 이름을 써 줘요`, kind: 'name', colors: [INK, RED, BLUE, YELLOW], ratio: 2.4, done: '이름표 완성' })
      k.setName(r.url); k.sfx.bell(); await k.u('u_name')
    } },
    { id: 'sign', name: '간판 그리기', corner: 3, async run(k) {
      k.tell(['t_sign'])
      const r = await k.draw({ title: '우리 가게 간판을 그려요', kind: 'sign', colors: [RED, BLUE, YELLOW, INK], ratio: 16 / 6, done: '간판 달기' })
      k.setSign(r.url); k.sfx.bell(); await k.u('u_sign')
    } },
    { id: 'sam', name: '손님 맞이', corner: 3, async run(k) {
      k.clear(); k.view('wide'); k.sfx.knock(); await k.sleep(900); await k.t('t_knock'); k.come('sam'); await k.sleep(800); await k.s('s_hello'); await k.s('s_hello')
      await k.think(shuffle([{ id: 'hi', pic: 'wave' }, { id: 'eat', pic: 'food' }, { id: 'sleep', pic: 'sleep' }]), 'hi', () => ['s_hello'], ['t_what_hello'])
      await k.ask({ id: '손님에게 인사', aside: { html: k.pic.wave }, word: 'hello', model: 'e_hello', right: 'hello', say: ['t_say_hello'], hint: ['s_hello'],
        choices: shuffle([{ id: 'hello', sound: 'e_hello' }, { id: 'red', sound: 'e_red' }]) })
      await k.s('s_hello', { show: true }); await k.s('s_im'); await k.s('s_im'); await k.s('s_name')
      await k.think(shuffle([{ id: 'name', pic: 'tag', cap: '내 이름' }, { id: 'cake', pic: 'cake', cap: '내 간식' }, { id: 'time', pic: 'clock', cap: '지금 시간' }]), 'name', () => ['s_im', 's_name'], ['t_what_name'])
      await askName(k, ['t_how_name', 's_im'], ['s_im'])
      await k.s('s_nice', { show: true }); await k.yay()
    } },
    { id: 'yesno', name: 'Yes, No 답하기', corner: 3, visitor: 'sam', coins: 3, async run(k) {
      let say = ['t_yesno']
      for (const [j, said] of [['blue', 'blue'], ['red', 'yellow'], ['yellow', 'yellow'], ['blue', 'red']]) {
        const right = j === said ? 'yes' : 'no'
        await k.ask({ id: `맞으면 yes, 아니면 no (${said})`, aside: { cls: 'jar', html: jar(COLORS[j], true) }, word: right, model: 'e_' + right, right, say: [...say, 's_' + said],
          hint: ['e_' + j, 's_' + said], choices: [{ id: 'yes', pic: 'yes', label: 'Yes' }, { id: 'no', pic: 'no', label: 'No' }] })
        say = []; await k.e('e_' + right); await k.s(right === 'yes' ? 's_oh_yes' : 's_oh_no')
      }
      await k.s('s_wow', { show: true })
      await askBye(k, 's_bye')
      await k.s('s_bye', { show: true }); k.samOut(); await k.sleep(700); await k.u('u_first')
    } },

    /* ── 오늘의 장부 ── */
    { id: 'stamps', name: '도장 찍기', corner: 4, run: k => stamps(k, ['영어로 인사할 수 있어요', '내 이름을 말할 수 있어요', '색깔 세 가지를 알아들어요', '입을 크게 벌려 소리 낼 수 있어요']) },
    { id: 'first', name: '첫 목소리', corner: 4, guest: false, coins: 3, run: k => keepVoice(k, '첫 목소리', 'firstday') },
    { id: 'shop', name: '가게 꾸미기', corner: 4, run: k => decorate(k, ['lantern', 'plant', 'garland']) },
    { id: 'end', name: '마무리', corner: 4, async run(k) { k.view('wide'); await k.t('t_end'); await k.u('u_end'); k.uniOut(); await k.sleep(500) } },
  ],
}
