import {splitTiles} from './lessons/month2.js'
import {passkey} from './engine/passkeys.js'
import {mark,goals} from './engine/journey.js'
import { growth, areaOf } from './engine/growth.js'
import { api } from './engine/api.js'
import { PETS } from './art/art.js'
import L from './lessons/index.js'
import { dueAt, metAt } from './engine/review.js'
const main = document.querySelector('main')
const el = (tag, text, props = {}) => Object.assign(document.createElement(tag), text === undefined ? {} : { textContent: text }, props)
const KO = {
  rat: 'rat 쥐', log: 'log 통나무', kid: 'kid 아이', jam: 'jam 잼', van: 'van 승합차', vet: 'vet 수의사', web: 'web 거미줄', yam: 'yam 얌', zip: 'zip 지퍼', lip: 'lip 입술', fox: 'fox 여우', box: 'box 상자', six: 'six 여섯', quiz: 'quiz 퀴즈', leg: 'leg 다리', net: 'net 그물', queen: 'queen 여왕', king: 'king 왕', zebra: 'zebra 얼룩말', umbrella: 'umbrella 우산',
  sun: 'sun 해', bus: 'bus 버스', bed: 'bed 침대', hat: 'hat 모자', cup: 'cup 컵', bag: 'bag 가방', dress: 'dress 원피스', shirt: 'shirt 셔츠', shoes: 'shoes 신발', park: 'park 공원', house: 'house 집', school: 'school 학교',
  apple: 'apple 사과', banana: 'banana 바나나', milk: 'milk 우유', juice: 'juice 주스', dad: 'dad 아빠', mom: 'mom 엄마', baby: 'baby 아기', nose: 'nose 코', head: 'head 머리', ears: 'ears 귀', pot: 'pot 냄비', dot: 'dot 점', cap: 'cap 모자', pig: 'pig 돼지',
  one:'one 하나', two:'two 둘', three:'three 셋', four:'four 넷', five:'five 다섯', big:'big 큰', small:'small 작은', pat:'Pat 이름표', sit:'sit 앉다', fan:'fan 부채', bear: 'bear 곰', elephant: 'elephant 코끼리', red: 'red 빨강', blue: 'blue 파랑', yellow: 'yellow 노랑', hello: 'hello 인사', bye: 'goodbye 인사', yes: 'yes', no: 'no', name: "I'm ___. 이름 말하기", green: 'green 초록', pink: 'pink 분홍', purple: 'purple 보라', cat: 'cat 고양이', like: 'I like ___. 좋아하는 것 말하기', black: 'black 검정', white: 'white 하양', orange: 'orange 주황', dog: 'dog 강아지', fish: 'fish 물고기', bird: 'bird 새', here: 'Here you are. 건네주며 하는 말', thanks: 'Thank you! 고맙다는 말', happy: "I'm happy. 기분 좋아요", sad: "I'm sad. 슬퍼요", angry: "I'm angry. 화났어요", brown: 'brown 갈색', mat: 'mat 매트', sat: 'sat 앉았어요', sam: 'Sam 이름표', browndog: 'A brown dog. 색깔과 동물 함께 말하기', greenfish: 'A green fish. 색깔과 동물 함께 말하기' }
const HOW = ['혼자 말했어요', '힌트를 듣고 말했어요', '골라서 답했어요', '같이 말했어요']
const MOOD = { happy: '기분 좋음', sad: '슬픔', angry: '화남' }, KIND = { pet: '색칠한 친구', name: '이름표', sign: '간판', letter: '글자 쓰기', free: '자유 그림', cat: '고양이 그림', gift: '손님에게 준 그림', like: '내가 좋아하는 것', fish: '물고기 그림', bird: '새 그림', dog: '강아지 그림', feel: '마음 그림', mood: '오늘 내 기분', bear: '갈색 곰 동물 카드', picnic:'소풍 그림', poster:'가족 소개 포스터', exhibit:'구름 전시회 작품', journey:'여행 그림', story:'햇살 그림책' }
let session=await api("GET","session"), token, tab = 'unicorn', seen = {}
const head = () => ({ 'x-parent': token })

function login() {
  if(session.private){
    const register=!session.registered, invite=el('input',undefined,{type:'password',placeholder:'처음 등록용 초대 코드',autocomplete:'off'})
    const msg=el('p','',{role:'alert'})
    const start=act(register?'부모 패스키 등록':'패스키로 열기',async()=>{
      try{
        await passkey(register,invite.value)
        invite.value=''
        session.registered=true
        await show()
      }catch(e){msg.textContent=e.name==='NotAllowedError'?'본인 확인을 마치지 못했어요. 다시 눌러 주세요.':e.message}
    })
    main.replaceChildren(el('h1','부모 화면'),el('p','부모님 개인 기기에서만 열어 주세요.'),...(register?[invite]:[]),start,msg)
    return
  }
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
  for (const [id, name] of [...Object.keys(all.kids).map(k => [k, mark(k)]), ['try', '미리 보기'], ['set', '설정']]) {
    const b = el('button', name); b.setAttribute('aria-pressed', tab === id); b.onclick = () => { tab = id; show() }; nav.append(b)
  }
  if(session.private)nav.append(act('로그아웃',async()=>{await api('POST','logout',{});location.reload()}))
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

function guestSettings(all) {
  const link = location.origin + '/guest'
  return [
    el('h2', '게스트 체험'),
    el('p', all.guest ? '공개 중 · 주소를 아는 누구나 1~3회차를 체험할 수 있어요.' : '닫힘 · 게스트 체험을 공개하지 않아요.'),
    el('p', '열면 1~3회차의 대본과 음성도 공개돼요. 마이크와 카메라를 쓰지 않고 그림은 서버에 저장하지 않아요. 외부 회원가입은 계속 닫혀 있어요.', {className:'muted'}),
    el('p',link,{className:'tip'}),
    act('주소 복사하기',async b=>{await navigator.clipboard.writeText(link); b.textContent='복사했어요'}),
    ' ', act(all.guest ? '체험 닫기' : '1~3회차 체험 공개하기',async b=>{
      b.disabled=true
      try { await api('POST','guestmode',{on:!all.guest},head()); await show() }
      finally { b.disabled=false }
    })
  ]
}

function settings(all) {
  if(session.private){
    const code=el('input',undefined,{inputMode:'numeric',maxLength:9,placeholder:'아이패드의 숫자 9개'})
    const kids=Object.keys(all.kids), checks=kids.map(()=>el('input',undefined,{type:'checkbox',checked:true}))
    const labels=kids.map((k,i)=>{const l=el('label');l.append(checks[i],mark(k));return l})
    const devices=el('div')
    api('GET','devices').then(rows=>rows.forEach(({id,kids,until},i)=>{
      const line=el('p','기기 '+(i+1)+' · '+kids.map(mark).join(' / ')+' · '+new Date(until).toLocaleDateString()+'까지 ')
      line.append(act('연결 해제',async()=>{if(confirm('이 기기를 잠글까요?')){await api('POST','revoke',{id});show()}}))
      devices.append(line)
    })).catch(()=>login())
    return [el('h1','우리 가족 설정'),el('h2','아이패드 연결'),el('p','지금 직접 보고 있는 아이패드의 번호만 입력하세요.'),code,...labels,
      act('연결 승인',async()=>{await api('POST','approve',{code:code.value,kids:kids.filter((_,i)=>checks[i].checked)});alert('아이패드에서 승인했어요를 눌러 주세요.');show()}),
      el('h2','연결된 기기'),devices,...guestSettings(all),el('h2','부모 인증'),act('예비 패스키 추가',async()=>{await passkey(false);await passkey(true);alert('등록했어요.')})]
  }
  const msg = el('p', '', { role: 'status' }), f = el('form', undefined, { className: 'pin' }), i = el('input', undefined, { type: 'password', inputMode: 'numeric', maxLength: 8, autocomplete: 'off', id: 'newpin' })
  f.append(el('label', '새 PIN', { htmlFor: 'newpin' }), i, el('button', 'PIN 바꾸기'), msg)
  f.onsubmit = async e => { e.preventDefault(); try { await api('POST', 'pin', { pin: i.value }, head()); i.value = ''; msg.textContent = 'PIN을 바꿨어요.' } catch (x) { msg.textContent = x.message } }
  return [el('h1', '설정'),...guestSettings(all),
    el('h2', '부모 PIN'), el('p', '새 기기에서 가게를 처음 열 때와 부모 화면을 열 때 써요. 숫자 6~8자리로 정해 주세요.'), f]
}

const modes={base:'평소대로 세 장',auto:'추천 적용',support:'두 장으로 함께',challenge:'도전 한 번'}
function englishCard(kid,s){
  const plans=s.englishPlans||{}
  const card=el('section',undefined,{className:'english'})
  if(!s.days[21]&&!plans[21]){
    card.append(el('strong','21회차부터 영어 글자 짝을 살펴봐요.'),
      el('p','다섯 회차를 마치면 여기에서 아이에게 맞는 연습을 고를 수 있어요.',{className:'muted'}))
    return card
  }
  const reports=s.englishReport
  const current=reports.find(r=>r.ready && !s.days[r.block+4]?.done) || reports.find(r=>!r.ready)
  const {block,choice,mode,reason,next,ready,final}=current
  card.dataset.english=block
  const title=final?'36~40회차를 마쳤어요':ready?block+'~'+(block+4)+'회차 연습':'21~25회차 관찰 중'
  card.append(el('span','영어  /  대소문자 짝짓기',{className:'badge'}),el('h2',title))
  const tally=r=>r.confirmed?'혼자 '+r.solo+'번 · 도움 뒤 '+(r.confirmed-r.solo)+'번':'아직 확인 전'
  const history=r=>{
    const detail=el('details')
    detail.append(el('summary',(r.block-5)+'~'+(r.block-1)+'회차 · '+tally(r)))
    for(const row of r.rows){
      if(!row.done&&!row.date)continue
      const p=plans[row.day]?.probe, line=el('div',undefined,{className:'case-row'})
      const hint=p?.hint==='answer'?'정답 표시':p?.hint==='reduce'?'한 장 덜기':''
      const first=p?.first==='help'?'도움 요청':p?.first?'첫 선택 '+p.first:''
      line.append(el('strong',row.day+'회차 · '+row.target.toUpperCase()+' → '+row.target),
        el('span',row.date||'—',{className:'muted'}),
        el('span',[first,hint,row.result,row.exclude && row.exclude!==row.result?'제외 ('+row.exclude+')':''].filter(Boolean).join(' · ')))
      detail.append(line)
      const plan=plans[row.day]
      if(row.day>=26 && plan)detail.append(el('small','부모 설정 '+modes[plan.choice]+' · 시작 '+modes[plan.mode]+(plan.played && plan.mode!=='base'?' · 아이 선택 '+modes[plan.played]:'')))
    }
    if(!r.rows.some(x=>x.done||x.date))detail.append(el('p','아직 첫 문제를 풀기 전이에요.'))
    for(const {target,from,to} of r.comparisons)
      detail.append(el('p',target.toUpperCase()+' 짝 · '+from.day+'회차 '+from.result+' → '+to.day+'회차 '+to.result))
    return detail
  }
  if(!final){
    if(ready)card.append(el('strong','추천  ·  '+modes[mode]),
      el('p',(block-5)+'~'+(block-1)+'회차 · '+tally(current)+' · 비교 제외 '+(5-current.confirmed)+'번',{className:'muted'}))
    card.append(el('p',reason))
    const active=Object.keys(plans).find(n=>!s.days[n]?.done)
    if(active){
      const p=plans[active]
      card.append(el('p',active+'회차 · '+modes[p.mode]+' (진행 중)'+(p.rested?' 오랜만이라 기본으로 시작해요.':'')+
        (p.played && p.played!==p.mode?' 아이 선택 · '+modes[p.played]:''),{className:'locked'}))
    }
    if(ready && next){
      const buttons=el('div',undefined,{className:'choices',role:'group'})
      buttons.setAttribute('aria-label','다음 수업의 글자 짝 연습')
      card.append(el('h3',next===block+4?next+'회차에 적용':next+'회차부터 '+(block+4)+'회차까지'),buttons)
      for(const [value,label] of Object.entries(modes)){
        const b=act(label,async()=>{
          for(const button of buttons.children)button.disabled=true
          try{
            await api('POST','english-choice',{kid,block,choice:value},head())
            if(tab===kid)await show()
          }finally{for(const button of buttons.children)button.disabled=false}
        })
        b.dataset.choice=value
        b.setAttribute('aria-pressed',choice===value)
        buttons.append(b)
      }
      const used=Object.entries(plans).some(([n,p])=>n>=block && n<=block+4 && p.mode==='challenge')
      const selected=choice==='auto'?mode:choice
      const note=selected==='challenge'?(used?'도전 기회를 이미 드렸어요. 남은 수업은 세 장으로 해요.':'비슷한 글자를 한 번만 섞어 볼지 아이에게 물어요.'):
        selected==='support'?'한 문제만 두 장으로 제안해요. 아이가 세 장을 골라도 돼요.':'익숙한 세 장을 보여 줘요. 언제든 함께 할 수 있어요.'
      card.append(el('p',note,{role:'status'}),el('small','선택하면 바로 저장돼요. '+(block+4)+'회차까지만 적용해요.'))
    }else if(ready)card.append(el('p','이미 시작한 수업은 그대로 진행해요.'))
    else card.append(el('p','26회차부터 부모가 추천을 적용하거나 직접 고를 수 있어요. 고르지 않으면 세 장으로 계속해요.'))
  }
  card.append(el('p','대문자를 보고 소문자 세 장에서 찾은 첫 반응만 봐요. 한국 날짜로 하루 한 번만 세고, 연습과 미확인은 빼요.',{className:'muted'}))
  for(const r of [...reports].reverse()){
    if(r===current || r.rows.some(x=>x.done || x.date))card.append(history(r))
  }
  return card
}

function record(kid, s) {
  const all = Object.keys(s.days).map(Number).filter(x => L[x]).sort((a, b) => a - b), n = all.includes(seen[kid]) ? seen[kid] : all.at(-1) ?? 1
  const d = s.days[n], les = L[n], out = [], pet = {...PETS[s.journey.active],shop:mark(kid)}, newest = n === (all.at(-1) ?? 1)
  const heard = s.heard.filter(x => (x.day || 1) === n && !x.again), more = s.heard.filter(x => (x.day || 1) === n && x.again), drawings = s.drawings.filter(x => x.day ? x.day === n : newest)
  out.push(el('p',mark(kid)+' · '+pet.name+' · '+goals[s.journey.goal]))
  if(s.englishReport)out.push(englishCard(kid,s))
  const own = p => p+'?kid='+kid+(session.private?'':'&p='+token)
  const manage = () => {
    if(session.private)return [el('h2','내 코드'),el('p',s.hasPin?'기존 네 자리 코드를 그대로 써요.':'처음 쓸 네 자리 코드를 정해 주세요.'),act('코드 정하기',async()=>{
      await passkey(false)
      const box=el('form',undefined,{className:'pin'})
      const input=()=>el('input',undefined,{type:'password',inputMode:'numeric',maxLength:4,autocomplete:'off'})
      const a=input(),b=input()
      box.append(el('label',mark(kid)+' · 두 번 입력'),a,b,el('button','저장'))
      box.onsubmit=async e=>{e.preventDefault();if(a.value!==b.value)return alert('두 번호가 달라요.')
        try{await api('POST','newcode',{kid,pin:a.value});show()}catch(x){alert(x.message)}}
      main.replaceChildren(box)
    })]
    const pin = act('비밀번호 다시 정하기', async () => { if (confirm(`${pet.shop}의 비밀번호를 지울까요? 아이가 다음에 열 때 새로 정해요. 수업 기록은 그대로예요.`)) { await api('POST', 'kidpin', { kid }, head()); show() } })
    const wipe = act('처음부터 다시 시작하기', async () => { if (prompt(`${pet.shop}의 녹음, 그림, 진도, 코인을 모두 지웁니다. 되돌릴 수 없어요. 지우려면 "지우기"라고 써 주세요.`) === '지우기') { await api('POST', 'erase', { kid }, head()); show() } }, 'danger')
    return [el('h2', '관리'), el('p', s.hasPin ? '비밀번호를 정했어요.' : '아직 비밀번호가 없어요. 아이가 가게를 처음 열 때 스스로 정해요.'), el('p', '모든 기록은 가족 전용 서버에 저장돼요.', { className: 'muted' }), ...(s.hasPin ? [pin, ' '] : []), ...(d || s.drawings.length ? [wipe] : [])]
  }
  for (const row of [...(s.issues || [])].reverse()) {
    const similar = s.issues.filter(x=>x.version===row.version && x.day===row.day && x.step===row.step && x.kind===row.kind)
    const name = L[row.day]?.steps.find(x=>x.id===row.step)?.name || row.step
    const update = async changes => { await api('POST','resolve',{kid,id:row.id,status:row.status,...changes},head()); show() }
    const actions = el('div',undefined,{className:'go'})
    for (const status of ['접수','확인 중','수정 시험 중','해결 확인']) actions.append(act(status,()=>update({status})))
    actions.append(act('설명 고치기',()=>{ const text=prompt('실제 설명',row.text); if(text!==null)return update({text}) }),
      act('삭제',()=>{if(confirm('이 요청을 지울까요?'))return update({status:'삭제'})},'danger'))
    out.push(el('h2','도움 요청 #'+row.id+' · '+row.status),
      el('p',new Date(row.at).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})+' · '+row.day+'회차 '+name+' · '+row.kind),
      el('p',row.text||'설명 없음',{className:'tip'}),el('p','직전 동작 '+row.events.join(' → ')+' · 음성 버전 '+row.version,{className:'muted'}),actions)
    if (similar.length>1) out.push(el('p','같은 버전과 장면의 비슷한 요청 '+similar.length+'건 · 재생 오류가 기록된 요청 '+similar.filter(x=>x.events.includes('audio-error')).length+'건'))
    out.push(el('p','서버 접수 '+new Date(row.received).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})+(row.again?' · 다시 하기':'')+(row.pending?' · 알림 대기 중':row.failures>=4?' · 알림 실패':''),{className:'muted'}))
    const i=L[row.day]?.steps.findIndex(x=>x.id===row.step)
    if(i>=0)out.push(el('a','현재 버전에서 이 장면 열기',{href:'/?preview='+kid+'&day='+row.day+'&step='+(i+1),target:'_blank'}))
  }
  out.push(el('h2', n + '회차 · 스스로 해 본 영어'),
    el('p','말하기와 읽기는 기계가 들은 결과예요. 손으로 답하거나 인식이 불확실하면 미확인으로 두고 비율에서 빼요. 다시 하기는 세지 않아요.'))
  const rows = s.observations || []
  for (const area of ['듣기','첫소리와 글자','글자 짝짓기','낱말 조립','짧은 모음 구별','말하기','읽기','쓰기 연습']) {
    const group = rows.filter(x=>x.day===n && areaOf(x)===area)
    if (!group.length) continue
    const count = r => group.filter(x=>x.result===r).length
    const solo = count('혼자'), helped = count('도움 뒤')
    const score = solo + helped ? '첫 시도 '+solo+'/'+(solo+helped)+' · 도움 뒤 '+helped : '판단 보류'
    if(area==='글자 짝짓기' && n>=21)out.push(el('h3',area))
    else out.push(el('h3',area+' · '+(area==='쓰기 연습'?group.length+'번 연습':score+' · 미확인 '+count('미확인')+(count('연습')?' · 연습 '+count('연습'):''))))
    for (const x of group) {
      if(x.step==='pair' && n>=21){
        out.push(el('p',x.target+' · '+(x.standard?'첫 문제':'연습 문제')+' · '+x.result))
        continue
      }
      const prev = rows.filter(y=>y.day<n && y.date<x.date && areaOf(y)===area && y.target===x.target && y.step===x.step).at(-1)
      out.push(el('p',x.target+' · '+(prev ? prev.day+'회차 '+prev.result+' → ' : '')+x.result+' ('+(L[n].steps.find(v=>v.id===x.step)?.name||x.step)+')'))
      if(x.slots)out.push(el('p',splitTiles(x.target).map((ch,i)=>ch+' '+x.slots[i]).join('  /  '),{className:'muted'}))
    }
  }
  const {later,changed}=growth(rows,n)
  for(const [title,items] of [['마지막 말하기 관찰 3~7일 뒤',later],[n>=11?'말투가 달라진 부탁 듣기':'Can I have …?로 바뀐 주문 듣기',changed]]){
    if(!items.length)continue
    const known=items.filter(x=>['혼자','도움 뒤'].includes(x.result))
    const score=known.length?'첫 시도 '+known.filter(x=>x.result==='혼자').length+'/'+known.length:'판단 보류'
    out.push(el('h3',title+' · '+score),el('p',items.map(x=>x.target.replaceAll('_',' ')+' '+x.result).join(' · ')))
  }
  if (!rows.some(x=>x.day===n)) out.push(el('p','아직 이 회차에 관찰한 반응이 없어요.'))
  for (const m of s.memos || []) if (m.day===n) out.push(el('p',m.date+' · '+m.kind+' · '+m.text))
  const notes = el('div',undefined,{className:'go'})
  for (const kind of ['먼저 사용','질문 뒤','함께 연습']) notes.append(act(kind,async()=>{
    const text=prompt('언제 어떤 말을 했나요? 예를 들어 저녁에 곰을 보고 먼저 bear라고 했어요.')
    if(text?.trim()){await api('POST','memo',{kid,day:n,kind,text},head());show()}
  }))
  out.push(el('h3','집에서 본 모습 남기기'),notes)
  if (!d) return [...out,el('h1', '아직 첫 수업 전이에요'), el('p', `아이가 ${pet.shop}를 열면 여기에 기록이 쌓여요.`), ...manage()]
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
  if (words.length) { const t = el('table'); t.innerHTML = '<thead><tr><th>말</th><th>어떻게 답했나</th><th>다시 만날 때</th></tr></thead>'; const b = el('tbody'); words.forEach(([w, x]) => { const r = el('tr'); r.append(el('td', KO[w] || w), el('td', x.result || HOW[x.level]), el('td', `${dueAt(x)}회차`)); b.append(r) }); t.append(b); out.push(el('h2', `${n}회차에서 한 말`), t) }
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
if(session.private&&session.parent)show()
else login()
if(session.private){
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
  setTimeout(()=>location.reload(),600000)
}
