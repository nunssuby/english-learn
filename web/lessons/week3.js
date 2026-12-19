import { letterGuide, LETTERS } from '../engine/draw.js'
import { COLORS, shuffle, watch, mirror, repeat, sort, stamps, decorate, knock, leave, mine, show, sayMood } from './common.js'

const plans=[
  ['소풍 초대장','o','KJI-EByj7NY','octopus ox otter','pot pat','bear bird','apple banana milk','apple','간식 하나를 가리키며 What do you want? 하고 물어요. 아이가 고른 것을 건네 주세요.'],
  ['바구니가 뒤바뀌었어','d','32SgxlIgffg','dad dog dot','dot pot','apple milk','apple banana juice','banana','Do you like apples? 하고 물어보세요. 고개를 끄덕이거나 저어도 좋아요.'],
  ['곰 가족에게 배달해요','c','s9atXmndIkM','cat cap cup','cap cat','banana apple','dad mom baby','mom','인형을 가족으로 정하고 This is my dad. 하고 먼저 소개해 주세요.'],
  ['사라진 얼굴을 찾아라','g','CVRz5Mp_1Ng','gift goat gum','pig sit','mom dad','nose head ears','nose','Touch your nose. 하고 몸으로 답한 다음 아이가 명령할 차례를 주세요.'],
  ['소풍 사진관','g','CVRz5Mp_1Ng','goat gum gift','pig cap','nose ears','dad mom baby','dad','포스터에서 한 명을 고르게 하고 Who is this? 하고 기다려 주세요.']
]
const symbols={octopus:'🐙',ox:'🐂',otter:'🦦',banana:'🍌',pot:'🍲',dad:'👨',dot:'🔵',juice:'🧃',cap:'🧢',cup:'☕',mom:'👩',baby:'👶',goat:'🐐',gift:'🎁',gum:'🫧',head:'🙂',ears:'👂👂',nose:'👃',pig:'🐷',pat:'🐱',apple:'🍎',milk:'🥛',sit:'🪑',yes:'👍',no:'👎'}
const art=Object.fromEntries(Object.entries(symbols).map(([id,s])=>[id,'<span class="picnic-pic">'+s+'</span>']))
const cards=ids=>ids.map(id=>({id,pic:id}))
const split=s=>s.split(' ')
async function recall(k,[word,other],read=false){
  const model='e_'+word
  await k.ask({id:(read?'글자만 보고 읽기 · ':'그림 보고 떠올리기 · ')+word,word,model,right:word,
    aside:{html:read?word:k.pic[word],cls:read?'word3':''},say:[read?'t_after':'t_wait2'],hint:[model],
    choices:shuffle([word,other]).map(id=>({id,sound:'e_'+id}))})
  k.cards(cards([word]));await k.e(model)
}

export function picnic(id){
  const [title,letter,video,soundSet,reading,prior,words,changed,dinner]=plans[id-11]
  const sounds=split(soundSet),read=split(reading),targets=split(words),past=split(prior)
  const visitor=id===15?'pat':'sam', line=w=>'s_find'+targets.indexOf(w)
  const parts=[
    ['소풍 준비','happy',['hi','mood','recall']],['소리 탐정','mouthOpen',['hear','mouth','mirror','repeat']],
    ['소리 바구니','apple',['sort','write']],['숨은 낱말','cat',['read']],['몸으로 놀기','clap',['move']],
    ['친구의 부탁','bear',['listen','find','change']],['내가 고를래','bird',['choose','draw']],['사진 한 장','bear',['remember']]]
  const steps=[
    { id: 'hi', name: '소풍 숲으로', corner:0, async run(k){
      k.uniIn();k.cards([{html:'<span class="picnic-pic">🧺</span>'}]);await k.u('u_hello')
      if(id===11){const c=await k.pick(cards(['bear','bird']),['t_invite']);k.clear();k.cards(cards([c.id]));await k.e("e_"+c.id)}
    }},
    { id: 'mood', name: '내 기분', corner:0, async run(k){
      const c=await k.pick(cards(['happy','sad','angry']),['t_my_mood'])
      k.note({mood:c.id});await sayMood(k,c.id,['t_my_say']);await k.e('e_im_'+c.id)
    }},
    { id: 'recall', name: '그림만 보고 떠올리기', corner:0, run:k=>recall(k,past) },
    { id: 'hear', name: '첫소리 탐정', corner:1, async run(k){
      await k.explore(cards(sounds),['t_detective'])
      await k.free({id:'세 낱말의 첫소리',skip:'같이 해요',say:['t_same']});await k.t('t_guess_ok')
    }},
    { id: 'mouth', name: '입 모양 관찰', corner:1, async run(k){
      await k.t('t_watch');await watch(k,video);await k.t('t_glass')
    }},
    { id: 'mirror', name: '내 얼굴 거울', corner:1, run:k=>mirror(k,k.pic[sounds[0]],k.pic[sounds[0]]) },
    { id: 'repeat', name: '소리 따라 해 보기', corner:1, run:k=>repeat(k,sounds) },
    { id: 'sort', name: '첫소리 바구니', corner:1, run:k=>sort(k,shuffle([...sounds,'bird','milk','sun']),w=>sounds.includes(w),sounds[0]) },
    { id: 'write', name: letter+' 따라 쓰기', corner:1, coins:3, async run(k){
      k.tell(['t_write2'])
      await k.draw({title:letter+' 따라 쓰기',kind:'letter',letter,guide:letterGuide(LETTERS[letter]),colors:[COLORS.blue,COLORS.pink,COLORS.brown],ratio:2,done:'다 썼어요'})
    }},
    { id: 'read', name: '가려진 그림 알아내기', corner:1, coins:3, async run(k){
      await recall(k,read,true)
      if(id===15)await recall(k,['dot','pot'],true)
    }},
    { id: 'move', name: '듣고 몸으로 답하기', corner:2, async run(k){
      const acts=id<14?['clap','jump','stop']:['nose','head','ears']
      const sound=w=>'e_act'+(acts.indexOf(w)+(id<14?0:3))
      await k.t('t_action')
      for(const w of acts){k.clear();k.cards(cards([w]));await k.e(sound(w))}
      for(const w of shuffle(acts)){
        k.clear();k.tell([sound(w),900,sound(w)]);await k.button('했어요!')
        k.clear();k.cards(cards([w]));await k.e(sound(w))
      }
      k.clear();k.tell(['t_water']);await k.button('다녀왔어요')
    }},
    { id: 'listen', name: '손님의 이야기', corner:3, async run(k){
      await knock(k,visitor,id===15?'s_photo':'s_sam_hello')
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
      if(id===12){
        k.clear();k.cards(cards(['apple']));await k.s('s_question')
        const c=await k.pick(cards(['yes','no']),['t_own','s_question'])
        await k.e(c.id==='yes'?'e_love':'e_nope')
        return
      }
      const c=await k.pick(cards(targets),['t_own','s_question'])
      if(id===15||id===13)await k.s(line(c.id))
      else await k.e('e_'+c.id)
      await k.free({id:'내가 고른 그림 소개',aside:'<div class="card">'+k.pic[c.id]+'</div>',skip:'그림으로 보여 줄래요',say:['t_show']})
    }},
    { id: 'draw', name: id===15?'가족 소개 포스터':'소풍 그림 그리기', corner:3, visitor, coins:3, async run(k){
      k.tell(['t_poster'])
      const r=await k.draw({title:['초대장에 간식 하나','내 간식 바구니','선물할 모자나 컵','재미있는 얼굴','가족 소개 포스터'][id-11],kind:id===15?'poster':'picnic',colors:Object.values(COLORS),ratio:4/3})
      if(id===15){show(k,r);await k.s('s_question');await k.free({id:'내 포스터 소개',aside:'<div class="card drawn">'+mine(r).html+'</div>',say:['t_show'],skip:'그림으로 소개할래요'})}
      await k.ask({id:'그림 건네기',word:'here',right:'here',aside:mine(r),model:'e_here',say:['t_give'],hint:['e_here'],choices:shuffle(['here','thanks']).map(id=>({id,sound:'e_'+id}))})
      show(k,r);await k.sleep(900)
    }},
    { id: 'remember', name: '마지막 한 장', corner:4, visitor, coins:3, async run(k){
      k.samQuiet();await recall(k,[targets[0],targets[1]]);await k.s('s_bye');await leave(k)
    }},
    { id: 'stamps', name: '도장 찍기', corner:4, run:k=>stamps(k,['그림만 보고 떠올렸어요','글자를 이어 읽었어요','다른 말투도 들었어요','내 그림을 보여 줬어요']) },
    { id: 'shop', name: '친구와 꾸미기', corner:4, run:k=>decorate(k,['bag','flower','wand','crown','glasses','ribbon','shelf','rainbow','garland','mailbox','plant','kite','balloons','hotair','lantern']) },
    { id: 'end', name: '다음 여행', corner:4, async run(k){await k.u('u_farewell');k.uniOut()} }
  ]
  return {id,title,dinner,parts,plan:{letter,sounds,targets,read,recall:past},steps:steps.map(s=>({...s,run(k){Object.assign(k.pic,art);return s.run(k)}}))}
}
