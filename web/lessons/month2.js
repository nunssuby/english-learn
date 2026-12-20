import {rounds} from '../engine/adaptive.js'
import {tripArt, orderArt} from '../art/trip.js'
import {plans} from './monthPlans.js'
import {letterGuide, LETTERS} from '../engine/draw.js'
import {pickReview} from '../engine/review.js'
import {drawingUrl} from '../engine/api.js'
import {COLORS, shuffle, watch, mirror, repeat, stamps, decorate, knock, leave, mine, sayMood} from './common.js'

const videos={r:'BnXPFg91asw',l:'ctWcLgqXgO0',k:'s9atXmndIkM',j:'JwG8A-nXtoA',v:'xhSeugHZXQ0',w:'oZxmic4uZ8U',y:'HGVXtVuusy8',z:'yBgtXf4B8FA'}
const sets=['arm','slt','pkf','ijn','rlkj','odv','acw','uby','pez','hvwy','okx','guq','asx','bpdq','rjxz','abd','epq','ilm','orv','uwy']
const lines=['A cat on a mat.','A red bed.','A pig can sit.','A dog on a log.','Run in the sun.']
const symbols={
  rat:'🐀',leg:'🦵',lip:'👄',log:'🪵',kid:'🧒',kite:'🪁',king:'🤴',jam:'🍓🫙',jet:'✈️',jug:'🫗',
  van:'🚐',vet:'🩺',vest:'🦺',wet:'💦',web:'🕸️',wig:'👩‍🦱',yam:'🍠',zip:'🤐',zoo:'🦒🐘',zebra:'🦓',
  fox:'🦊',box:'📦',six:'6',queen:'👸',quick:'💨',quiz:'❓',yes:'👍',two:'2',three:'3',apple:'🍎',milk:'🥛',
  banana:'🍌',juice:'🧃',hat:'👒',cap:'🧢',umbrella:'☂️',shoes:'👟',bag:'🎒',bed:'🛏️',pig:'🐷',bus:'🚌',
  head:'🙂',ears:'👂👂',nose:'👃',cup:'☕',net:'🥅',mat:'🟫',sit:'🪑',fan:'🪭',tiger:'🐯',elephant:'🐘',
  red:'🔴',blue:'🔵',green:'🟢',yellow:'🟡',pink:'🩷',purple:'🟣'
}
const icon=s=>'<span class="picnic-pic">'+s+'</span>'
const art=Object.fromEntries(Object.entries(symbols).map(([key,s])=>[key,icon(s)]))
const cards=ids=>ids.map(id=>({id,pic:id}))
const tiles=letters=>letters.map(id=>({id,html:id,cls:'letter',label:id}))
const pair=ch=>ch.toUpperCase()+' '+ch
export const splitTiles=word=>word.match(/qu|[a-z]/g)
const pool=['rat','cat','log','dog','kid','pig','jam','mat','van','fan','web','bed','zip','lip','fox','box','six','sit','quiz','sun','bus','hat','cup','leg','vet','net','apple','bag','bird','fish','milk']
export function reviewWords(day,words={},available=()=>true){
  const fallback=plans[day-21][4].split(' ')
  const candidates=Object.fromEntries(Object.entries(words).filter(([w,r])=>pool.includes(w)&&available(w)&&r.n<day&&w!==plans[day-21][3].split(' ')[0]))
  const [first]=pickReview(candidates,day,fallback,1)
  return first?[first,fallback.find(w=>w!==first)]:fallback
}
export function practiceLetters(day,observations=[]){
  const base=[...sets[day-21]]
  if(day<36)return base
  const seen=new Map()
  for(const r of observations)if(r.step==='pair'&&r.day<day&&/^[a-z]$/.test(r.target))seen.set(r.target,r)
  const extra=[...seen.values()].filter(r=>r.result==='도움 뒤'&&!base.includes(r.target)).sort((a,b)=>a.day-b.day)[0]
  return extra?[base[0],extra.target,base[2]]:base
}
async function recall(k,[word,other],read=false){
  const model='e_'+word
  await k.ask({id:(read?'글자 읽기 · ':'그림 떠올리기 · ')+word,word,model,right:word,
    aside:{html:read?word:k.pic[word],cls:read?'word3':''},say:[read?'t_after':'t_wait2'],hint:[model],
    choices:shuffle([word,other]).map(id=>({id,sound:'e_'+id}))})
  k.clear();k.cards(cards([word]));await k.e(model)
}
async function matchCases(k,day){
  const letters=practiceLetters(day,k.state.observations)
  const plan=k.english || {mode:'base'}
  const list=rounds(day,letters)
  k.pairEvent?.('begin')
  for(let i=0;i<list.length;i++){
    if(i===1){
      let mode=plan.played||'base'
      if(!plan.played && ['support','challenge'].includes(plan.mode)){
        k.clear()
        mode=await k.buttons([[plan.mode,plan.mode==='support'?'두 장으로 같이 할래요':'도전할래요'],['base','평소대로 세 장','plain']])
      }
      k.pairEvent?.(mode)
      list[i]=rounds(day,letters,mode)[i]
    }
    const round=list[i]
    let options=round.options
    let show=i===0 && day===25 && !k.state.observations?.some(r=>r.day===21 && r.step==='pair' && r.target==='r')
    let result=show?'연습':'혼자'
    for(let turn=0;;turn++){
      const action=await k.pairPick({...round,options,show},turn?'t_help':round.answer===letters[i]?'t_pair':'t_switchcase')
      if(i===0)k.pairEvent?.(action)
      if(action===round.answer)break
      if(turn || show || options.length===2){
        show=true
        result='연습'
      }else{
        result=action==='help'?'미확인':'도움 뒤'
        const remove=action==='help'?[...options].find(x=>x!==round.answer):action
        options=options.replace(remove,'')
      }
    }
    if(i>0)k.observe('읽기',letters[i],result)
  }
}
async function assemble(k,word){
  const letters=splitTiles(word), sound='e_'+word
  const results=[]
  for(const [i,ch] of letters.entries()){
    const slots=letters.map((x,j)=>j<i?x:'＿').join(' ')
    const count=await k.think(tiles(shuffle([...letters])),ch,()=>['t_help',sound],
      i?[sound]:['t_build',sound],'<div class="case-cue">'+slots+'</div>')
    results.push(count>1?'연습':count?'도움 뒤':'혼자')
  }
  k.observe('읽기',word,results.includes('연습')?'연습':results.includes('도움 뒤')?'도움 뒤':'혼자',{slots:results})
  k.clear();k.cards([{pic:word,cap:word}]);await k.e(sound)
}
const contrasts=[['cap','cup'],['leg','log'],['sit','sat'],['pot','pat'],['cup','cap']]
async function vowels(k,day){
  const [target,other]=contrasts[day-36]
  const tries=await k.think(shuffle([target,other]).map(id=>({id,html:id,cls:'word3'})),target,
    ()=>['e_'+other,550,'e_'+target],['t_vowels','e_'+target])
  k.observe('듣기',target,tries>1?'연습':tries?'도움 뒤':'혼자')
}
async function story(k,day){
  if(day===40){
    k.clear()
    k.cards([{html:icon('☀️🦆'),cls:'book-page',cap:'My picture book.'}])
    await k.e('e_page0')
    await k.button('햇살 그림책 펼치기')
  }
  const start=day===40?36:day
  for(let page=start;page<=day;page++){
    const d=page===day?k.page:k.state.drawings?.findLast(x=>x.kind==='story'&&x.day===page)
    const html=d?'<img alt="내 그림" src="'+drawingUrl(d).replaceAll('"','&quot;')+'">':icon(['🐈','🛏️','🐷','🐕','☀️'][page-36])
    const card={html,cls:'drawn book-page',cap:lines[page-36]}
    k.clear();k.cards([card])
    if(page===day){await k.t('t_story');await k.button('같이 읽어 보기')}
    await k.e('e_line'+page);await k.button(page===day?'책 덮기':'다음 쪽')
  }
}
export function adventure(id){
  const [title,letter,examples,reading,prior,items,changed,phrase,topic]=plans[id-21]
  const [sounds,read,targets]=[examples,reading,items].map(s=>s.split(' '))
  const video=id<=29&&id%5!==0?videos[letter]:null
  const fresh=!!video||id===31||id===32
  const stage=Math.floor((id-21)/5), visitor='sam', line=w=>'s_pick_'+w
  const dinner='“'+phrase+'” 그림이나 집에 있는 물건으로 부탁을 들어 봐요. 다음엔 아이가 손님이 되어 봐요.'
  const parts=[
    ['여행 시작','happy',['hi','mood','recall']],['소리 탐정','mouthOpen',video?['hear','mouth','mirror','repeat']:['hear']],
    ['글자 짝','apple',['pair','write']],['낱말 공방','cat',id>=36?['read','build','vowels']:['read','build']],['몸으로 놀기','clap',['move']],
    ['손님의 부탁','bear',['listen','find','change']],['내 그림','bird',['choose','draw']],['이야기','bear',id>=36?['book','remember']:['remember']]]
  const orders=orderArt(id)
  const steps=[
    {id:'hi',name:title,corner:0,async run(k){
      k.uniIn();k.cards([{html:icon(['🚂','🦒','💌','📖'][stage]),cap:title}]);await k.u('u_start')
    }},
    {id:'mood',name:'오늘의 기분',corner:0,async run(k){
      const c=await k.pick(cards(['happy','sad','angry']),['t_my_mood'])
      k.note({mood:c.id});await sayMood(k,c.id,['t_my_say']);await k.e('e_im_'+c.id)
    }},
    {id:'recall',name:'먼저 떠올리기',corner:0,run:k=>recall(k,reviewWords(id,k.state.words,w=>k.pic[w] && (!k.lines || k.lines['e_'+w])))},
    {id:'hear',name:'낱말 속 소리 찾기',corner:1,async run(k){
      const cue=letter==='q'?'t_q':letter==='x'?'t_x':fresh?'t_detective':'t_review'
      if(fresh){k.cards([{html:pair(letter),cls:'word3'}]);await k.t('t_letter')}
      await k.explore(sounds.map(w=>({id:w,pic:w,cap:video?undefined:w})),[cue])
      if(video)await k.free({id:'앞소리 찾기',skip:'같이 해요',say:['t_same']})
    }},
    {id:'mouth',name:'입 모양 보기',corner:1,async run(k){
      await k.t('t_watch');await watch(k,video);await k.t('t_glass')
    }},
    {id:'mirror',name:'내 얼굴 거울',corner:1,run:k=>mirror(k,k.pic[sounds[0]],k.pic[sounds[0]])},
    {id:'repeat',name:'소리 따라 하기',corner:1,run:k=>repeat(k,sounds)},
    {id:'pair',name:'대소문자 짝짓기',corner:1,run:k=>matchCases(k,id)},
    {id:'write',name:'손으로 글자 그리기',corner:1,coins:3,async run(k){
      const ch=fresh?letter:(await k.pick(tiles(practiceLetters(id,k.state.observations)),['t_pick_letter'])).id
      k.clear();k.tell(['t_write2'])
      await k.draw({title:pair(ch)+' 따라 쓰기',kind:'letter',letter:ch,guide:letterGuide(LETTERS[ch]),colors:[COLORS.blue,COLORS.pink,COLORS.brown],ratio:2,done:'다 썼어요'})
    }},
    {id:'read',name:'그림 없이 읽기',corner:1,run:k=>recall(k,read,true)},
    {id:'build',name:'듣고 조립하기',corner:1,coins:3,run:k=>assemble(k,read[0])},
    {id:'vowels',name:'가운데 모음 듣기',corner:1,run:k=>vowels(k,id)},
    { id: 'move', name: '듣고 몸으로 답하기', corner:2, async run(k){
      const acts=id%2?['clap','jump','stop']:['nose','head','ears']
      const sound=w=>'e_act'+(acts.indexOf(w)+(id%2?0:3))
      await k.t('t_action')
      for(const w of acts){k.clear();k.cards(cards([w]));await k.e(sound(w))}
      for(const w of shuffle(acts)){
        k.clear();k.tell([sound(w),900,sound(w)]);await k.button('했어요!')
        k.clear();k.cards(cards([w]));await k.e(sound(w))
      }
      k.clear();k.tell(['t_water']);await k.button('다녀왔어요')
    }},
    {id:'listen',name:'그림을 보며 듣기',corner:3,async run(k){
      await knock(k,visitor,'s_sam_hello')
      for(const w of targets){k.clear();k.cards(cards([w]));await k.e('e_'+w);await k.s(line(w))}
      await k.explore(targets.map(w=>({id:w,pic:w,say:line(w)})),['t_listen'])
    }},
    {id:'find',name:'듣고 건네기',corner:3,visitor,async run(k){
      for(const w of shuffle(targets))await k.think(cards(shuffle(targets)),w,c=>[line(c.id),350,line(w)],[line(w)])
    }},
    {id:'change',name:'새로운 말투 듣기',corner:3,visitor,coins:3,async run(k){
      await k.think(cards(shuffle(targets)),changed,()=>[line(changed),450,'s_change'],['t_switch','s_change'])
    }},
    {id:'choose',name:'내가 손님이야',corner:3,visitor,async run(k){
      const c=await k.pick(cards(targets),['t_own'])
      await k.free({id:'주문해 보기',aside:'<div class="card">'+k.pic[c.id]+'</div>',skip:'그림으로 주문할래요',say:['t_show']})
      await k.s(line(c.id))
    }},
    {id:'draw',name:topic+' 그리기',corner:3,visitor,coins:3,async run(k){
      k.tell(['t_paint'])
      const r=await k.draw({title:topic,kind:id<36?'journey':'story',colors:Object.values(COLORS),ratio:4/3})
      k.page={url:r.url}
      await k.ask({id:'그림 건네기',word:'here',right:'here',aside:mine(r),model:'e_here',say:['t_give'],hint:['e_here'],choices:shuffle(['here','thanks']).map(id=>({id,sound:'e_'+id}))})
      k.clear();k.cards([mine(r)]);await k.sleep(900)
    }},
    {id:'book',name:'내가 읽는 햇살 그림책',corner:4,visitor,run:k=>story(k,id)},
    {id:'remember',name:'마지막 한 장',corner:4,visitor,coins:3,async run(k){
      k.samQuiet();await recall(k,[targets[0],targets[1]]);await k.s('s_bye');await leave(k)
    }},
    {id:'stamps',name:'도장 찍기',corner:4,run:k=>stamps(k,['글자 짝을 찾았어요','낱말을 만들었어요','부탁을 들어줬어요','내 그림을 보여 줬어요'])},
    {id:'shop',name:'친구와 꾸미기',corner:4,run:k=>decorate(k,['bag','flower','wand','crown','glasses','ribbon','shelf','rainbow','garland','mailbox','plant','kite','balloons','hotair','lantern'])},
    {id:'end',name:'여행을 마치며',corner:4,async run(k){await k.u('u_done');k.uniOut()}}
  ]
  const active=steps.filter(s=>(video||!['mouth','mirror','repeat'].includes(s.id))&&(id>=36||!['book','vowels'].includes(s.id)))
  return {id,title,dinner,parts,plan:{letter,sounds,targets,read,recall:prior.split(' ')},
    steps:active.map(s=>({...s,run(k){Object.assign(k.pic,art,tripArt,orders);return s.run(k)}}))}
}
