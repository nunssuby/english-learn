import { api } from './engine/api.js'
import { PETS } from './art/art.js'
import L from './lessons/index.js'
import { dueAt, metAt } from './engine/review.js'
const main = document.querySelector('main')
const el = (tag, text, props = {}) => Object.assign(document.createElement(tag), text === undefined ? {} : { textContent: text }, props)
const KO = { bear: 'bear 곰', elephant: 'elephant 코끼리', red: 'red 빨강', blue: 'blue 파랑', yellow: 'yellow 노랑', hello: 'hello 인사', bye: 'goodbye 인사', yes: 'yes', no: 'no', name: "I'm ___. 이름 말하기", green: 'green 초록', pink: 'pink 분홍', purple: 'purple 보라', cat: 'cat 고양이', like: 'I like ___. 좋아하는 것 말하기', black: 'black 검정', white: 'white 하양', orange: 'orange 주황', dog: 'dog 강아지', fish: 'fish 물고기', bird: 'bird 새', here: 'Here you are. 건네주며 하는 말', thanks: 'Thank you! 고맙다는 말', happy: "I'm happy. 기분 좋아요", sad: "I'm sad. 슬퍼요", angry: "I'm angry. 화났어요", brown: 'brown 갈색', mat: 'mat 혼자 읽기', sat: 'sat 혼자 읽기', sam: 'Sam 이름표 혼자 읽기', browndog: 'A brown dog. 색깔과 동물 함께 말하기', greenfish: 'A green fish. 색깔과 동물 함께 말하기' }
const HOW = ['혼자 말했어요', '힌트를 듣고 말했어요', '골라서 답했어요', '같이 말했어요']
const MOOD = { happy: '기분 좋음', sad: '슬픔', angry: '화남' }, KIND = { pet: '색칠한 친구', name: '이름표', sign: '간판', letter: '글자 쓰기', free: '자유 그림', cat: '고양이 그림', gift: '손님에게 준 그림', like: '내가 좋아하는 것', fish: '물고기 그림', bird: '새 그림', dog: '강아지 그림', feel: '마음 그림', mood: '오늘 내 기분', bear: '갈색 곰 동물 카드' }
let token, tab = 'unicorn', seen = {}
const head = () => ({ 'x-parent': token })

function login() {
  const f = el('form', undefined, { className: 'pin' }), i = el('input', undefined, { type: 'password', inputMode: 'numeric', maxLength: 8, autocomplete: 'off', id: 'pin' }), msg = el('p', '', { role: 'alert' })
  f.append(el('label', 'PIN', { htmlFor: 'pin' }), i, el('button', '열기'), msg)
  f.onsubmit = async e => { e.preventDefault(); try { token = (await api('POST', 'login', { pin: i.value, parent: true })).token; show() } catch (x) { msg.textContent = x.message } }
  main.replaceChildren(el('h1', '부모 화면'), f); i.focus()
}
const act = (label, f, cls = 'plain') => { const b = el('button', label, { className: cls }); b.onclick = async () => { try { await f(b) } catch (x) { if (x.status === 401) login(); else alert(x.message) } }; return b }

// 왼쪽은 아이별 기록, 오른쪽 두 칸은 부모가 쓰는 것
async function show() {
  let all; try { all = await api('GET', 'parent', undefined, head()) } catch { return login() }
  const nav = el('nav', undefined, { className: 'tabs' })
  for (const [id, name] of [...Object.values(PETS).map(p => [p.id, p.shop]), ['try', '미리 보기'], ['set', '설정']]) {
    const b = el('button', name); b.setAttribute('aria-pressed', tab === id); b.onclick = () => { tab = id; show() }; nav.append(b)
  }
  main.replaceChildren(nav, ...(tab === 'try' ? trying() : tab === 'set' ? settings(all) : record(tab, all.kids[tab])))
}

function trying() {
  const out = [el('h1', '수업 미리 해 보기'), el('p', '아이와 똑같은 수업을 원하는 단계부터 해 볼 수 있어요. 녹음, 그림, 진도, 코인은 남지 않고 아이들 기록도 바뀌지 않아요. 선생님 글을 누르면 말을 건너뛰어요.')]
  for (const les of Object.values(L)) {
    const t = el('table'), b = el('tbody'); t.innerHTML = '<thead><tr><th>단계</th><th>미리 보기</th></tr></thead>'
    les.steps.forEach((s, i) => { const r = el('tr'), c = el('td', undefined, { className: 'go' }); for (const p of Object.values(PETS)) c.append(el('a', p.name, { href: `/?preview=${p.id}&day=${les.id}&step=${i + 1}`, target: '_blank' })); r.append(el('td', `${i + 1}. ${s.name}`), c); b.append(r) })
    t.append(b); out.push(el('h2', `${les.id}회차, ${les.title}`), t)
  }
  return out
}

function settings(all) {
  const link = location.origin + '/guest', msg = el('p', '', { role: 'status' }), f = el('form', undefined, { className: 'pin' }), i = el('input', undefined, { type: 'password', inputMode: 'numeric', maxLength: 8, autocomplete: 'off', id: 'newpin' })
  f.append(el('label', '새 PIN', { htmlFor: 'newpin' }), i, el('button', 'PIN 바꾸기'), msg)
  f.onsubmit = async e => { e.preventDefault(); try { await api('POST', 'pin', { pin: i.value }, head()); i.value = ''; msg.textContent = 'PIN을 바꿨어요.' } catch (x) { msg.textContent = x.message } }
  const copy = act('주소 복사하기', async b => { await navigator.clipboard.writeText(link); b.textContent = '복사했어요' })
  return [el('h1', '설정'),
    el('h2', '게스트 체험'), el('p', all.guest ? '열려 있어요. 아래 주소를 아는 사람은 비밀번호 없이 1회차를 해 볼 수 있어요.' : '닫혀 있어요. 주소를 열어도 체험할 수 없어요.'), el('p', link, { className: 'tip' }), el('p', '게스트의 목소리와 그림은 저장하지 않아요. 우리 아이들의 기록도 볼 수 없어요.', { className: 'muted' }),
    copy, ' ', act(all.guest ? '체험 닫기' : '체험 열기', async () => { await api('POST', 'guestmode', { on: !all.guest }, head()); show() }),
    el('h2', '부모 PIN'), el('p', '새 기기에서 가게를 처음 열 때와 부모 화면을 열 때 써요. 숫자 6~8자리로 정해 주세요.'), f]
}

function record(kid, s) {
  const all = Object.keys(s.days).map(Number).filter(x => L[x]).sort((a, b) => a - b), n = all.includes(seen[kid]) ? seen[kid] : all.at(-1) ?? 1
  const d = s.days[n], les = L[n], out = [], pet = PETS[kid], newest = n === (all.at(-1) ?? 1)
  const heard = s.heard.filter(x => (x.day || 1) === n && !x.again), more = s.heard.filter(x => (x.day || 1) === n && x.again), drawings = s.drawings.filter(x => x.day ? x.day === n : newest)
  const own = p => `${p}?kid=${kid}&p=${token}`
  const manage = () => {
    const pin = act('비밀번호 다시 정하기', async () => { if (confirm(`${pet.shop}의 비밀번호를 지울까요? 아이가 다음에 열 때 새로 정해요. 수업 기록은 그대로예요.`)) { await api('POST', 'kidpin', { kid }, head()); show() } })
    const wipe = act('처음부터 다시 시작하기', async () => { if (prompt(`${pet.shop}의 녹음, 그림, 진도, 코인을 모두 지웁니다. 되돌릴 수 없어요. 지우려면 "지우기"라고 써 주세요.`) === '지우기') { await api('POST', 'erase', { kid }, head()); show() } }, 'danger')
    return [el('h2', '관리'), el('p', s.hasPin ? '비밀번호를 정했어요.' : '아직 비밀번호가 없어요. 아이가 가게를 처음 열 때 스스로 정해요.'), el('p', '모든 기록은 집의 Mac mini에만 저장돼요.', { className: 'muted' }), ...(s.hasPin ? [pin, ' '] : []), ...(d || s.drawings.length ? [wipe] : [])]
  }
  if (!d) return [el('h1', '아직 첫 수업 전이에요'), el('p', `아이가 ${pet.shop}를 열면 여기에 기록이 쌓여요.`), ...manage()]
  const sec = Object.values(d.steps).reduce((a, x) => a + x.sec, 0)
  if (all.length > 1) {
    const nav = el('nav', undefined, { className: 'tabs' })
    for (const x of all) { const b = el('button', `${x}회차`); b.setAttribute('aria-pressed', x === n); b.onclick = () => { seen[kid] = x; show() }; nav.append(b) }
    out.push(nav)
  }
  out.push(el('h1', `${n}회차, ${les.title}`), el('p', `${d.done ? '끝까지 마쳤어요.' : `${les.steps.length}단계 중 ${d.step}단계까지 했어요.`} 걸린 시간은 약 ${Math.round(sec / 60)}분이에요.${d.mood ? ` 고른 기분: ${MOOD[d.mood] || d.mood}.` : ''}${d.again ? ` 마친 뒤에 스스로 ${d.again}번 더 했어요.` : ''}`), el('p', les.dinner, { className: 'tip' }))
  const first = heard.filter(x => x.keep).at(-1)
  if (first) out.push(el('h2', first.keep === 'firstday' ? '첫 목소리' : '앨범에 남긴 목소리'), el('audio', undefined, { controls: true, preload: 'none', src: own(`/recordings/${first.id}.wav`) }))
  if (d.stamps?.length) { const u = el('ul'); d.stamps.forEach(x => u.append(el('li', x))); out.push(el('h2', '스스로 찍은 도장'), u) }
  const words = Object.entries(s.words).map(([w, x]) => [w, metAt(x) > n && x.before && metAt(x.before) === n ? x.before : x]).filter(([, x]) => metAt(x) === n).sort((a, b) => b[1].level - a[1].level)
  if (words.length) { const t = el('table'); t.innerHTML = '<thead><tr><th>말</th><th>어떻게 답했나</th><th>다시 만날 때</th></tr></thead>'; const b = el('tbody'); words.forEach(([w, x]) => { const r = el('tr'); r.append(el('td', KO[w] || w), el('td', HOW[x.level]), el('td', `${dueAt(x)}회차`)); b.append(r) }); t.append(b); out.push(el('h2', `${n}회차에서 한 말`), t) }
  if (d.letters) { const hard = Object.entries(d.letters).filter(([, v]) => v).map(([k]) => k); out.push(el('h2', '글자 찾기'), el('p', hard.length ? `한 번에 찾지 못한 글자: ${hard.join(', ')}` : '여섯 글자를 모두 한 번에 찾았어요.')) }
  if (drawings.length) { const g = el('div', undefined, { className: 'pics' }); [...drawings].reverse().forEach(x => { const f = el('figure'); f.append(el('img', undefined, { src: own('/drawings/' + x.name), alt: KIND[x.kind] || '그림', loading: 'lazy' }), el('figcaption', KIND[x.kind] || '그림')); g.append(f) }); out.push(el('h2', '그림'), g) }
  const said = (title, rows, note) => {
    const w = el('div', undefined, { className: 'wrap' }), t = el('table'); t.innerHTML = '<thead><tr><th>물음</th><th>녹음</th><th>컴퓨터가 들은 말</th><th></th></tr></thead>'; const b = el('tbody')
    for (const x of [...rows].reverse()) {
      const r = el('tr'), a = el('td'), said = el('td', x.fixed ? `${x.fixed} (고침)` : [x.en, x.ko].filter(Boolean).join(' / ') || '알아듣지 못함'), fix = el('button', '고치기', { className: 'plain' }), c = el('td')
      a.append(el('audio', undefined, { controls: true, preload: 'none', src: own(`/recordings/${x.id}.wav`) }))
      fix.onclick = async () => { const v = prompt('실제로 뭐라고 했나요?', x.fixed || x.en); if (v !== null) { await api('POST', 'fix', { kid, id: x.id, heard: v }, head()); show() } }
      c.append(fix); r.append(el('td', x.ask || x.word), a, said, c); b.append(r)
    }
    t.append(b); w.append(t); out.push(el('h2', title), el('p', note, { className: 'muted' }), w)
  }
  if (heard.length) said('말한 기록', heard, '컴퓨터가 잘못 들을 때가 많아요. 아이의 실력으로 보지 말고, 녹음을 직접 들어 보세요.')
  if (more.length) said('다시 하면서 한 말', more, '처음 했을 때와 비교해서 들어 보세요.')
  return [...out, ...manage()]
}
login()
