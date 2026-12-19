import { letterGuide, LETTERS } from '../engine/draw.js'
import { COLORS, shuffle, watch, mirror, repeat, sort, stamps, decorate, knock, leave, mine, sayMood } from './common.js'

import { pickReview } from '../engine/review.js'
import { drawingUrl } from '../engine/api.js'

const plans=[
  ['구름 옷 가게','u','ySirl0J9HIY','up umbrella under','sun cup','apple banana','hat dress shirt','dress','옷 한 벌을 가리켜 What’s this? 하고 물어봐 주세요.'],
  ['사라진 물건을 찾아라','b','v9qSk-qU__E','bus bag bird','bus sun','nose ears','bag shoes hat','shoes','가방을 숨기고 Where is my bag? 하고 함께 찾아봐요.'],
  ['전시장 가는 길','e','UsF5wMlLpbc','egg elephant end','bed bus','hat shirt','park house school','school','아이 그림에서 학교를 가리키며 I’m at school. 하고 말해 보세요.'],
  ['그림 한 장에 얼마예요?','h','qHEsRykZhUo','hat head house','hat bed','bag shoes','two three five','five','종이 동전을 만들고 How much is it? 하고 물어요. 손가락으로 답해도 좋아요.'],
  ['우리 집 전시회','h','qHEsRykZhUo','head house hat','cat dog','park school','cat dog pig','dog','가족이 손님이 되어 A dog, please. 하고 그림을 부탁해 보세요. 놀이 동전 다섯 개로 그림을 사 보세요.']
]
const symbols={up:'⬆️',umbrella:'☂️',under:'⬇️',hat:'👒',dress:'👗',shirt:'👕',bag:'🎒',shoes:'👟',bus:'🚌',egg:'🥚',end:'🏁',park:'🏞️',house:'🏠',school:'🏫',head:'🙂',bed:'🛏️',two:'2',three:'3',five:'5',pig:'🐷',dot:'🔵',pot:'🍲',banana:'🍌',apple:'🍎',cup:'☕',nose:'👃',ears:'👂👂'}
const art=Object.fromEntries(Object.entries(symbols).map(([id,s])=>[id,'<span class="picnic-pic">'+s+'</span>']))
const cards=ids=>ids.map(id=>({id,pic:id}))
const split=s=>s.split(' ')

// 한 자리를 아이별 복습에 쓴다. 그림과 두 음성이 모두 준비된 짝만 사용한다.
const pairs=[['apple','banana'],['nose','ears'],['bear','bird'],['cat','dog'],['milk','apple'],['fish','bird'],['head','ears'],['pig','dog']]
function review(words={},day,fallback) {
  const options=[...pairs]
  if(day>16)options.push(['hat','shirt'],['dress','hat'])
  if(day>17)options.push(['bag','shoes'])
  if(day>18)options.push(['park','school'],['house','park'])
  const choices=new Map()
  for(const [a,b] of options){choices.set(a,b);choices.set(b,a)}
  const due=pickReview(Object.fromEntries(Object.entries(words).filter(([w,record])=>
    choices.has(w) && record.n!==day)),day,fallback,1)[0]
  return due?[due,choices.get(due)]:fallback
}
const examples={u:'up',b:'bus',e:'egg',h:'hat'}
const letters=Object.keys(examples)
const pair=ch=>ch.toUpperCase()+' '+ch
const tiles=chs=>chs.map(id=>({id,html:id,cls:'letter',label:id}))
async function mix(k){
  const cues={u:'under',b:'bag',e:'end',h:'head'}
  let first=true
  for(const ch of shuffle(letters)){
    const other=shuffle(letters.filter(x=>x!==ch)).slice(0,2)
    const cue='e_'+cues[ch]
    const tries=await k.think(tiles(shuffle([ch,...other])),ch,()=>['e_'+examples[ch],400,cue],first?['t_mix',cue]:[cue])
    k.observe('듣기',ch,tries?'도움 뒤':'혼자')
    first=false
  }
}
async function recall(k,[word,other],read=false){
  const model='e_'+word
  await k.ask({id:(read?'글자만 보고 읽기 · ':'그림 보고 떠올리기 · ')+word,word,model,right:word,
    aside:{html:read?word:k.pic[word],cls:read?'word3':''},say:[read?'t_after':'t_wait2'],hint:[model],
    choices:shuffle([word,other]).map(id=>({id,sound:'e_'+id}))})
  k.cards(cards([word]));await k.e(model)
}

// 여행 지도에서 직접 고른 작품이 우선이다. 미리 보기와 빈 쪽은 스티커로 연다.
async function openBook(k){
  const {journey={},drawings=[]}=k.state
  const goal=journey.ending?.goal??journey.goal
  const finish={rainbow:'🌈',rocket:'🚀',treasure:'🏝️'}[goal]||'🌈'
  const captions=['My picture book.','This is my shop.','I like animals.','I like picnics.','Look at my picture!','We did it!']
  const stickers=['📖','🏠','🐾','🧺','🖼️',finish]
  for(const [i,text] of captions.entries()){
    const n=i*5
    const chosen=journey.picks?.[n]
    const art=i>0&&i<5&&(drawings.find(d=>chosen&&d.name===chosen)
      ||(n===20&&k.exhibit)
      ||drawings.filter(d=>d.day<=n&&d.day>n-5&&d.kind!=='letter').at(-1))
    const html=art?'<img alt="내 작품" src="'+drawingUrl(art).replaceAll('"','&quot;')+'">':'<span class="picnic-pic">'+stickers[i]+'</span>'
    k.clear()
    k.cards([{html,cls:'drawn book-page',cap:text}])
    k.tell([...(i?[]:['t_book_open']),'e_page'+i])
    await k.button(i===5?'전시회 마치기':(i+1)+' / 6 · 다음 쪽')
  }
}
export function exhibition(id){
  const [title,letter,video,soundSet,reading,prior,words,changed,dinner]=plans[id-16]
  const sounds=split(soundSet),read=split(reading),targets=split(words),past=split(prior)
  const visitor='sam', line=w=>'s_find'+targets.indexOf(w)
  const parts=[
    ['전시 준비','happy',['hi','mood','recall']],['소리 탐정','mouthOpen',id===20?['hear']:['hear','mouth','mirror','repeat']],
    ['소리 바구니','apple',['sort','write']],['숨은 낱말','cat',['read']],['몸으로 놀기','clap',['move']],
    ['친구의 부탁','bear',['listen','find','change']],['내가 고를래','bird',['choose','draw']],['전시회','bear',id===20?['book','remember']:['remember']]]
  const steps=[
    { id: 'hi', name: '구름 전시장으로', corner:0, async run(k){
      k.uniIn();k.cards([{html:'<span class="picnic-pic">🖼️</span>'}]);await k.u('u_hello')
    }},
    { id: 'mood', name: '내 기분', corner:0, async run(k){
      const c=await k.pick(cards(['happy','sad','angry']),['t_my_mood'])
      k.note({mood:c.id});await sayMood(k,c.id,['t_my_say']);await k.e('e_im_'+c.id)
    }},
    { id: 'recall', name: '그림만 보고 떠올리기', corner:0, run:k=>recall(k,review(k.state.words,id,past)) },
    { id: 'hear', name: id===20?'네 글자의 소리':'첫소리 탐정', corner:1, async run(k){
      if(id===20)return k.explore(letters.map(ch=>({id:ch,html:pair(ch),cls:'letter-pair',say:'e_'+examples[ch]})),['t_letters'])
      await k.explore(cards(sounds),['t_detective'])
      await k.free({id:'세 낱말의 첫소리',skip:'같이 해요',say:['t_same']});await k.t('t_guess_ok')
    }},
    { id: 'mouth', name: '입 모양 관찰', corner:1, async run(k){
      await k.t('t_watch');await watch(k,video);await k.t('t_glass')
    }},
    { id: 'mirror', name: '내 얼굴 거울', corner:1, run:k=>mirror(k,k.pic[sounds[0]],k.pic[sounds[0]]) },
    { id: 'repeat', name: '소리 따라 해 보기', corner:1, run:k=>repeat(k,sounds) },
    { id: 'sort', name: id===20?'첫소리로 글자 찾기':'첫소리 바구니', corner:1, run:k=>id===20?mix(k):sort(k,shuffle([...sounds,'fish','milk','sun']),w=>sounds.includes(w),sounds[0]) },
    { id: 'write', name: id===20?'내가 고른 글자':letter+' 따라 쓰기', corner:1, coins:3, async run(k){
      let chosen=letter
      if(id===20)chosen=(await k.pick(tiles(letters),['t_pick_letter'])).id
      else{
        k.cards([{html:pair(letter),cls:'word3'}])
        await k.t('t_letter')
      }
      k.clear();k.tell(['t_write2'])
      await k.draw({title:chosen+' 따라 쓰기',kind:'letter',letter:chosen,guide:letterGuide(LETTERS[chosen]),colors:[COLORS.blue,COLORS.pink,COLORS.brown],ratio:2,done:'다 썼어요'})
    }},
    { id: 'read', name: '가려진 그림 알아내기', corner:1, coins:3, async run(k){
      await recall(k,read,true)
      if(id===20)await recall(k,['dog','pig'],true)
    }},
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
    { id: 'listen', name: '손님의 이야기', corner:3, async run(k){
      await knock(k,visitor,'s_sam_hello')
      for(const w of targets){k.clear();k.cards(cards([w]));await k.e('e_'+w);await k.s(line(w))}
      await k.explore(targets.map(w=>({id:w,pic:w,say:line(w)})),['t_picnic'])
    }},
    { id: 'find', name: '듣고 찾아 주기', corner:3, visitor, async run(k){
      for(const w of shuffle(targets))await k.think(cards(shuffle(targets)),w,c=>[line(c.id),350,line(w)],[line(w)])
    }},
    { id: 'change', name: '다르게 말해도 찾아보기', corner:3, visitor, coins:3, async run(k){
      await k.think(cards(shuffle(targets)),changed,()=>[line(changed),450,'s_change'],['t_switch','s_change'])
    }},
    { id: 'choose', name: '내가 고를래', corner:3, visitor, async run(k){
      if(id===17){
        await k.think(cards(shuffle(targets)),'bag',()=>['e_bag','s_question'],['t_lost','s_question'])
        return
      }
      if(id===20){
        await k.ask({id:'그림값 말하기',word:'five',right:'five',model:'e_price',aside:{html:k.pic.five},
          say:['s_question'],hint:['e_price'],choices:shuffle(['five','two']).map(id=>({id,sound:'e_'+id}))})
        await k.e('e_price')
        return
      }
      const c=await k.pick(cards(targets),[id===19?'t_price':'t_own','s_question'])
      await k.s(line(c.id))
      await k.free({id:'내가 고른 그림 소개',aside:'<div class="card">'+k.pic[c.id]+'</div>',skip:'그림으로 보여 줄래요',say:['t_show']})
    }},
    { id: 'draw', name: '내 전시 작품', corner:3, visitor, coins:3, async run(k){
      k.tell(['t_poster'])
      const r=await k.draw({title:['옷이나 모자','나만의 가방','전시장 가는 길','가격표가 있는 그림','전시할 동물 한 마리'][id-16],kind:'exhibit',colors:Object.values(COLORS),ratio:4/3})
      if(id===20)k.exhibit={url:r.url}
      if(id===20)await k.free({id:'내 작품 소개',aside:'<div class="card drawn">'+mine(r).html+'</div>',say:['t_show'],skip:'그림으로 소개할래요'})
      await k.ask({id:'그림 건네기',word:'here',right:'here',aside:mine(r),model:'e_here',say:['t_give'],hint:['e_here'],choices:shuffle(['here','thanks']).map(id=>({id,sound:'e_'+id}))})
      k.clear();k.cards([mine(r)]);await k.sleep(900)
    }},
    { id: 'book', name: '여섯 쪽 그림책', corner:4, visitor, run:openBook },
    { id: 'remember', name: '마지막 한 장', corner:4, visitor, coins:3, async run(k){
      k.samQuiet();await recall(k,[targets[0],targets[1]]);await k.s('s_bye');await leave(k)
    }},
    { id: 'stamps', name: '도장 찍기', corner:4, run:k=>stamps(k,['그림만 보고 떠올렸어요','글자를 이어 읽었어요','다른 말투도 들었어요','내 그림을 보여 줬어요']) },
    { id: 'shop', name: '친구와 꾸미기', corner:4, run:k=>decorate(k,['bag','flower','wand','crown','glasses','ribbon','shelf','rainbow','garland','mailbox','plant','kite','balloons','hotair','lantern']) },
    { id: 'end', name: '다음 여행', corner:4, async run(k){await k.u('u_farewell');k.uniOut()} }
  ]
  return {id,title,dinner,parts,plan:{letter,sounds,targets,read,recall:past},steps:steps.filter(s=>id===20?!['mouth','mirror','repeat'].includes(s.id):s.id!=='book').map(s=>({...s,run(k){Object.assign(k.pic,art);return s.run(k)}}))}
}
