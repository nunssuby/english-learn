import {PETS,svgUrl,items,jar,ANIMALS} from '../art/art.js'
import {api,pending,drawingUrl,saveDrawing} from './api.js'
import {draw} from './draw.js'

export const goals={rainbow:'무지개 다리',rocket:'별빛 로켓',treasure:'보물섬'}
export const finishNote=j=>j.pages?.includes(40)
  ? '40회차 완성! 40번 돌의 ‘이야기’에서 햇살 그림책 다섯 장을 다시 볼 수 있어요.'
  : j.ending
  ? goals[j.ending.goal]+' 완성! 20번 돌에서 ‘전시회’를 누르면 내 그림책을 다시 볼 수 있어요.'
  : '다음 수업을 만들고 있어요. 노란 돌을 누르면 다시 할 수 있어요.'
export const icons={rainbow:'🌈',rocket:'🚀',treasure:'🏝️'}
const places=['🏠 그림 가게','🐾 동물 거리','🧺 소풍 숲','☁️ 구름 전시장','🚂 기차 여행','🦓 동물원','💌 보물 우체국','📖 햇살 도서관']
export const place=j=>places[j.world-1]
export const mark=k=>k==='unicorn'?'☀️ 해님':'🌙 달님'
export const badge=n=>n>=5?'🏅':n>=3?'😊':n?'👋':'🌱'

export function travel(state,back){
  const j=state.journey, pet=PETS[j.active], panel=document.createElement('section')
  panel.className='album journey'
  panel.setAttribute('aria-label','나의 여행 지도')
  document.body.append(panel)
  const add=(tag,text,root=panel)=>{
    const el=document.createElement(tag)
    if(text)el.textContent=text
    root.append(el)
    return el
  }
  const row=()=>add('div','',panel)
  let audio
  const close=()=>{audio?.pause();panel.remove()}
  let busy=false
  const button=(root,label,run)=>{
    const b=add('button',label,root)
    b.className='btn plain'
    b.onclick=async()=>{
      if(busy)return
      if(pending()){msg.textContent='저장하고 있어요. 잠시 뒤 다시 눌러 주세요.';return}
      busy=true
      try{await run()}catch(e){msg.textContent=e.message}finally{busy=false}
    }
    return b
  }
  const choose=(root,key,value,title,selected)=>{
    const b=button(root,title,async()=>{audio?.pause();await api('POST','journey',{[key]:value});close();await back()})
    b.dataset[key]=value
    if(selected)b.setAttribute('aria-pressed','true')
    return b
  }
  const head=row()
  add('h1','나의 여행 지도',head)
  button(head,'닫기',close)
  const msg=add('p','')
  msg.setAttribute('role','alert')
  add('h2','내 친구들')
  const pets=row()
  for(const p of Object.values(PETS)){
    const count=j.memories[p.id]?.length||0
    const b=choose(pets,'active',p.id,p.name+' '+badge(count)+' 추억 '+count+'장',j.active===p.id)
    const img=new Image()
    img.src=svgUrl(p.art)
    img.alt=''
    b.prepend(img)
  }
  const dress=row()
  for(const kind of ['pet','name']){
    const title=kind==='pet'?'친구 색칠하기':'이름표 그리기'
    button(dress,title,async()=>{
      panel.hidden=true
      try{
        const r=await draw({title,kind,colors:['#F0364B','#FFC400','#2EC46B','#4084FF','#B874F6','#292344'],draft:state.id+':'+pet.id+':closet:'+kind,ratio:kind==='pet'?440/460:2.4,base:kind==='pet'?svgUrl(pet.art):undefined,done:'완성'})
        if(!r.empty){await saveDrawing(r.blob,kind,0);r.forget()}
        close();await back()
      }finally{panel.hidden=false}
    })
  }
  for(const id of state.items.filter(x=>['glasses','ribbon','crown','wand','flower','bag'].includes(x))){
    const b=choose(dress,'wear',id,'',j.outfits[j.active].includes(id))
    b.innerHTML=items[id]
    b.setAttribute('aria-label',id)
  }
  add('h2','여행 레벨 '+j.level)
  const worlds=row()
  places.forEach((name,i)=>{
    const locked=i>=j.level
    const b=choose(worlds,'world',i+1,name+(locked?' · '+i*5+'회차 후':''),j.world===i+1)
    b.disabled=locked
  })
  const scene=outing(j.world),play=row(),choices=row(),note=add('p','')
  choices.className='outing'
  note.setAttribute('role','status')
  let target
  const listen=()=>{
    audio?.pause()
    audio=new Audio('/audio/day'+scene.day+'/'+target.sound+'.mp3')
    audio.play().catch(()=>{note.textContent='소리가 안 들려요. 다시 눌러 주세요.'})
  }
  const start=button(play,'🔊 '+scene.title,()=>{
    if(target){listen();return}
    target=scene.cards[Math.floor(Math.random()*3)]
    note.textContent=''
    start.textContent='🔊 한 번 더 듣기'
    for(const card of scene.cards){
      const b=button(choices,'',()=>{
        if(card!==target){note.textContent='한 번 더 들어 볼까?';listen();return}
        note.textContent='찾았다! '+card.label+' ✨'
        target=null
        choices.replaceChildren()
        start.textContent='🔊 다시 놀기'
      })
      b.setAttribute('aria-label',card.label)
      b.innerHTML=card.art
    }
    listen()
  })
  add('h2','나의 꿈')
  const dreams=row()
  for(const [key,name] of Object.entries(goals))choose(dreams,'goal',key,icons[key]+' '+name,j.goal===key)
  add('h2','여행책 · '+j.pages.length+'/8장')
  const book=row()
  for(const n of [5,10,15,20,25,30,35,40]){
    if(!j.pages.includes(n)){add('span',n+'회차 후',book);continue}
    const art=state.drawings.find(d=>d.name===j.picks[n])||state.drawings.filter(d=>d.day<=n&&d.day>n-5).at(-1)
    const b=button(book,places[n/5-1],()=>{
      const list=row()
      for(const d of state.drawings){
        const tile=button(list,'',async()=>{await api('POST','journey',{pick:{page:n,name:d.name}});close();await back()})
        const img=add('img','',tile);img.src=drawingUrl(d);img.alt='작품 고르기'
      }
      if(!state.drawings.length)add('p','그림을 그리면 여기 붙일 수 있어요.',list)
      list.scrollIntoView()
    })
    if(art){const img=add('img','',b);img.src=drawingUrl(art);img.alt='나의 작품'}
  }
  if(j.ending)add('h2',PETS[j.ending.friend].name+'와 함께 완성한 '+goals[j.ending.goal]+' '+icons[j.ending.goal])
  const days=Object.keys(state.days).map(Number).filter(n=>state.days[n].done&&!j.memories[j.active].includes(n))
  if(days.length){
    add('h2',pet.name+'에게 보여 주기')
    add('p','어떤 추억을 선물할까? 그림 한 장을 골라 봐.')
    const gifts=row()
    for(const n of days){
      const b=choose(gifts,'share',n,n+'회차')
      const art=state.drawings.find(d=>d.day===n)
      if(art){const img=add('img','',b);img.src=drawingUrl(art);img.alt='선물할 그림'}
      else b.prepend('💌 ')
    }
  }
}

// 선택 연습은 기기에만 보인다. 정답·오답 또는 시간을 기록하지 않는다.
export function outing(world){
  const red='#F0364B',blue='#2F6BFF'
  const card=(sound,art,label)=>({sound,art,label})
  if(world===1)return {title:'물감 가게 · 들리는 색을 찾아 줘',day:1,cards:[
    card('e_red',jar(red,true),'빨강'),card('e_blue',jar(blue,true),'파랑'),card('e_yellow',jar('#FFC400',true),'노랑')]}
  if(world===2)return {title:'동물 거리 · 길 잃은 친구를 찾아 줘',day:3,cards:[
    card('e_blue_cat',ANIMALS.cat(blue),'파란 고양이'),card('e_red_cat',ANIMALS.cat(red),'빨간 고양이'),card('e_blue_dog',ANIMALS.dog(blue),'파란 개')]}
  if(world===3)return {title:'소풍 숲 · 새가 몇 마리 왔을까?',day:8,cards:[3,4,5].map(n=>
    card('s_pick'+(n-3),ANIMALS.bird(blue).repeat(n),n+'마리'))}
  const trips=[
    ['기차 여행 · 표 색깔을 찾아 줘',['s_pick_red','🔴','빨강'],['s_pick_blue','🔵','파랑'],['s_pick_green','🟢','초록']],
    ['동물원 · 누구의 발자국일까?',['e_zebra','🦓','얼룩말'],['e_rat','🐀','쥐'],['e_fox','🦊','여우']],
    ['보물 우체국 · 누구에게 무엇을 보낼까?',['e_queen','👸','여왕'],['e_king','🤴','왕'],['e_box','📦','상자']],
    ['햇살 도서관 · 들리는 낱말을 찾아 줘',['e_vet','vet','수의사'],['e_van','van','승합차'],['e_web','web','거미줄']]
  ]
  if(trips[world-5]){
    const [title,...choices]=trips[world-5]
    return {title,day:21,cards:choices.map(([sound,text,label])=>card(sound,
      `<svg viewBox="0 0 100 100"><text x="50" y="67" font-size="${world===8?40:65}" text-anchor="middle">${text}</text></svg>`,label))}
  }
  return {title:'구름 전시장 · 손님이 찾는 작품을 골라 줘',day:10,cards:[
    card('s_pick0',ANIMALS.fish(blue),'파란 물고기'),card('s_pick1',ANIMALS.cat(red),'빨간 고양이'),card('s_pick2',ANIMALS.bird('#282438'),'검은 새')]}
}
