import { letterGuide, LETTERS } from '../engine/draw.js'
import { COLORS, shuffle, watch, mirror, repeat, sort, stamps, decorate, knock, leave, animal, mine, show, sayMood } from './common.js'
import day3 from './day3.js'

const numbers = ['one','two','three','four','five']
const orders = ['blue_fish','red_cat','black_bird']
const cards = ids => ids.map(id => ({id, pic:id}))
const tile = id => ({id, html:'<b class="tile">'+id+'</b>'})
const symbol = text => '<span class="tile">'+text+'</span>'
const pictures = (k, day) => {
  Object.assign(k.pic, {fan:symbol('🪭'), nose:symbol('👃'), net:symbol('🥅'), ink:symbol('🖋️'), in:symbol('📥'), pat:k.pic.cat})
  numbers.forEach((word,i)=>{
    const items = Array.from({length:i+1},()=>k.pic[day===7?'paw2':'bird'])
    k.pic[word] = '<span class="flock">'+items.join('')+'</span>'
  })
  for (const size of ['big','small']) k.pic[size]='<span class="size-'+size+'">'+k.pic.bear+'</span>'
  for (const id of orders) {
    const [color,kind]=id.split('_')
    k.pic[id]=animal(kind,color)
  }
}
async function ask(k,word,other,question,html=k.pic[word],read=false) {
  const model='e_'+word
  await k.ask({id:read?'이름표 읽기 · '+word:'그림 보고 떠올리기 · '+word,word,model,right:word,
    aside:{html,cls:read?'word3':''},say:[question],hint:[model],
    choices:shuffle([word,other]).map(id=>({id,sound:'e_'+id}))})
  k.clear(); k.cards([{html}]); await k.e(model)
}
export function week2({id,title,dinner,letter,sounds,video,read,other,targets,request}) {
  const line = w=>'s_pick'+targets.indexOf(w)
  const name = read==='pat'?'Pat':read
  const question = id===9?'s_size':'s_count'
  const groups = [
    ['가게 열기','happy',['hi','mood','recall']], ['비밀 봉투','cat',['read']],
    ['소리 탐정','mouthOpen',['hear','mouth','mirror','repeat']], ['소리 바구니','pink',['sort','write']],
    ['몸으로 놀기','clap',['move']], ['손님 귀 기울이기','bear',['listen','find','say']],
    ['그림 가게','bird',['order','draw']], ['오늘의 비밀','paw2',['remember']]]
  const steps = [
    { id: 'hi', name: '가게 열기', corner: 0, async run(k) {
      k.uniIn(); k.cards(cards(id===7?['paw2','paw2']:id===8?['bird','bird','bird']:id===9?['big','small']:orders)); await k.u('u_hello')
    } },
    { id: 'mood', name: '기분 전하기', corner: 0, async run(k) {
      const c=await k.pick(cards(['happy','sad','angry']),['t_my_mood'])
      k.note({mood:c.id}); await sayMood(k,c.id,['t_my_say']); await k.e('e_im_'+c.id); await k.u('u_mood')
    } },
    { id: 'recall', name: '어제의 그림', corner: 0, async run(k) {
      await k.t('t_wait2')
      if(id<9) await ask(k,id===7?'bear':'elephant','bird','s_what')
      else if(id===9) await ask(k,'four','three','s_count')
      else {
        await ask(k,'small','big','s_size')
        await ask(k,'three','four','s_count')
      }
    } },
    { id: 'read', name: id===9?'부채 이름 조립하기':id===8?'한 글자 바꾸기':'봉투 주인 찾기', corner: 0, coins: 3, async run(k) {
      if(id===7) k.cards([tile('P'),tile('p')])
      if(id===8) k.cards([tile('sat')])
      if(id===10) await k.think(shuffle([tile('Pat'),tile('Sam')]),'Pat',()=>['e_pat'],['e_pat'])
      await k.t('t_read2')
      if(id===9) {
        let made=''
        for(const ch of read) {
          await k.think(shuffle([...read].map(tile)),ch,()=>['t_tiles'],[], '<div class="card">'+symbol(made+'_')+k.pic.fan+'</div>')
          made+=ch
        }
      }
      await ask(k,read,other,'t_tiles',name,true)
      k.clear(); k.cards(cards([id===8?'sat':id===9?'fan':'cat']))
      if(id===8) await k.button('앉아 봤어요')
      if(id===10){k.clear(); k.cards([tile('Pat sat.')]); await k.button('읽어 봤어요'); await k.e('e_pat'); await k.e('e_sat'); k.clear(); k.cards(cards(['cat']))}
      await k.sleep(1300)
    } },
    { id: 'hear', name: '첫소리 찾기', corner: 1, async run(k) {
      await k.explore(cards(sounds),['t_detective'])
      await k.free({id:'같은 첫소리 찾기',skip:'잘 모르겠어요',say:['t_same']}); await k.t('t_guess_ok')
    } },
    { id: 'mouth', name: '사람의 입 살펴보기', corner: 1, async run(k) {
      await k.t('t_watch'); await watch(k,video); await k.t('t_mirror')
    } },
    { id: 'mirror', name: '내 얼굴 거울', corner: 1, run:k=>mirror(k,k.pic[sounds[0]],k.pic[sounds[0]]) },
    { id: 'repeat', name: '내 소리 비교하기', corner: 1, run:k=>repeat(k,sounds) },
    { id: 'sort', name: '첫소리 바구니', corner: 1, run:k=>sort(k,shuffle([...sounds,'sun','milk','bird']),w=>sounds.includes(w),sounds[0]) },
    { id: 'write', name: letter+' 따라 쓰기', corner: 1, coins: 3, async run(k) {
      k.tell(['t_write2']); await k.draw({title:letter+' 따라 쓰기',kind:'letter',letter,guide:letterGuide(LETTERS[letter]),colors:[COLORS.blue,COLORS.pink,COLORS.brown],ratio:2,done:'다 썼어요'})
    } },
    { id: 'move', name: '몸으로 표현하기', corner: 2, async run(k) {
      const words=id===9?targets:numbers.slice(0,id===7?3:5)
      if(id!==9) await k.t('t_count2')
      for(const w of words){k.clear(); k.cards(cards([w])); await k.e('e_'+w)}
      await k.t('t_move2')
      for(const w of [...shuffle(words),'stop']){
        k.clear(); k.tell(['e_'+w,850,'e_'+w]); await k.button('했어요!')
        k.clear(); k.cards(cards([w])); await k.e('e_'+w)
      }
      k.clear(); k.tell(['t_water']); await k.button('다녀왔어요')
    } },
    { id: 'listen', name: '손님의 그림 이야기', corner: 3, async run(k) {
      await knock(k,'sam','s_sam_hello')
      if(id===10) {
        await k.explore(cards(targets),['t_listen2'])
        return
      }
      for(const w of targets){k.clear(); k.cards(cards([w])); await k.s(line(w))}
      await k.explore(targets.map(w=>({id:w,pic:w,say:line(w)})),['t_listen2'])
    } },
    { id: 'find', name: '듣고 그림 고르기', corner: 3, visitor:'sam', async run(k) {
      for(const w of shuffle(targets)) await k.think(cards(shuffle(targets)),w,c=>[line(c.id),400,line(w)],[line(w)])
    } },
    { id: 'say', name: '손님에게 대답하기', corner: 3, visitor:'sam', coins:3, async run(k) {
      if(id===10){await k.t('t_order2'); return day3.steps.find(s=>s.id==='swap').run(k)}
      for(const w of targets.slice(0,2)) await ask(k,w,targets.find(x=>x!==w),question)
    } },
    { id: 'order', name: '오늘의 주문 받기', corner: 3, visitor:'sam', async run(k) {
      await k.think(cards(shuffle(targets)),request,()=>[line(request)],['t_listen2',line(request)])
    } },
    { id: 'draw', name: '주문 카드 그리기', corner: 3, visitor:'sam', coins:3, async run(k) {
      k.tell([line(request),'t_make2'])
      const r=await k.draw({title:['새 발자국 세 개','새 네 마리','큰 곰','파란 물고기'][id-7],kind:'gift',colors:Object.values(COLORS),ratio:4/3})
      await k.ask({id:'카드 건네기',aside:mine(r),word:'here',right:'here',model:'e_here',say:['t_give'],hint:['e_here'],choices:shuffle(['here','thanks']).map(id=>({id,sound:'e_'+id}))})
      show(k,r); await k.s('s_sam_wow',{show:true})
    } },
    { id: 'remember', name: '다른 카드 떠올리기', corner: 4, visitor:'sam', coins:3, async run(k) {
      k.samQuiet()
      if(id===10) await ask(k,'sam','pat','t_tiles','Sam',true)
      else if(id===7) await ask(k,'two','three',question)
      else await ask(k,targets.at(-1),targets[0],question)
      await k.s('s_bye',{show:true}); await leave(k)
    } },
    { id: 'stamps', name: '도장 찍기', corner: 4, run:k=>stamps(k,['어제 배운 말을 떠올렸어요','글자를 이어 읽었어요','손님 말을 듣고 찾았어요','그림을 건넸어요']) },
    { id: 'shop', name: '가게 꾸미기', corner: 4, run:k=>decorate(k,['wand','flower','bag','crown','glasses','ribbon','hotair','kite','mailbox','rainbow','balloons','shelf','lantern','plant','garland']) },
    { id: 'end', name: '가게 닫기', corner: 4, async run(k){await k.u('u_next2'); k.uniOut()} }
  ]
  // 다시 하기와 중간부터 시작하기에도 그림이 있어야 한다.
  return {id,title,dinner,parts:groups,steps:steps.map(s=>({...s,run(k){pictures(k,id);return s.run(k)}}))}
}
