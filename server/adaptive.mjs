import {probe} from '../web/engine/adaptive.js'

const blocks=[26,31,36]
const daysOf=first=>Array.from({length:5},(_,i)=>first+i)
const confirmed=row=>!row.exclude
const helped=row=>row.result==='도움 뒤'
const version=1
const validDate=value=>typeof value==='string' && Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString().slice(0,10)===value

// 한국 날짜의 첫 장면을 먼저 예약한다. 미확인 뒤 같은 날 성공해도 바꿔 끼우지 않는다.
function evidence(s,first){
  const seen=new Set()
  const rows=[]
  for(let day=21;day<first+5;day++){
    const plan=s.englishPlans?.[day],p=plan?.probe
    const {target,options,direction}=probe(day)
    const done=!!s.days[day]?.done
    let exclude=''
    if(!done)exclude='수업 전 또는 진행 중'
    else if(plan?.version!==version || !validDate(p?.date) || p.direction!==direction || p.options!==options || p.target!==target)
      exclude='같은 조건의 기록 없음'
    else if(seen.has(p.date))exclude='같은 날 연습'
    else if(!p.finished)exclude=p.reason || '미확인'
    else if(!['혼자','도움 뒤'].includes(p.result))exclude=p.reason || p.result || '미확인'
    if(p?.date)seen.add(p.date)
    if(day>=first)rows.push({day,target,options,date:p?.date,result:p?.result,exclude,done})
  }
  return rows
}

export function recommend(s,block){
  const rows=evidence(s,block-5),ready=rows.every(r=>r.done)
  const valid=rows.filter(confirmed),count=valid.length,solo=valid.filter(r=>!helped(r)).length
  let mode='base',reason='익숙한 세 장으로 연습해요.'
  if(!ready)reason=(block-1)+'회차를 마치면 추천해요.'
  else if(count<3)reason='서로 다른 날의 기록이 세 번보다 적어 더 지켜봐요.'
  else if(helped(valid.at(-1)) && valid.slice(-3).filter(helped).length>=2){
    mode='support';reason='최근 세 번 중 마지막을 포함해 두 번 이상 도움을 받았어요.'
  }else if(count===5 && solo>=4 && new Set(valid.map(r=>r.target)).size>=3){
    mode='challenge';reason='다섯 날 중 네 번 이상 혼자 찾아서 비슷한 글자를 한 번 섞어 볼 수 있어요.'
  }
  return {block,ready,rows,confirmed:count,solo,mode,reason}
}

export function report(s){
  return [...blocks,41].map(block=>{
    const r=recommend(s,block)
    const prior=block===26?[]:evidence(s,block-10).filter(confirmed)
    const comparisons=[]
    for(const row of r.rows.filter(confirmed)){
      const old=prior.find(x=>x.options===row.options && x.date!==row.date)
      if(old)comparisons.push({target:row.target,from:old,to:row})
    }
    if(block===41)return {block,rows:r.rows,confirmed:r.confirmed,solo:r.solo,comparisons,final:true}
    const next=daysOf(block).find(d=>!s.days[d]?.done && !s.days[d]?.step && !s.englishPlans?.[d])
    return {...r,comparisons,next,choice:s.englishChoices?.[block]||'base'}
  })
}

export function choose(s,block,choice){
  if(!blocks.includes(block)||!['base','auto','support','challenge'].includes(choice))return false
  const r=report(s).find(x=>x.block===block)
  if(!r.ready || !r.next)return false
  ;(s.englishChoices??={})[block]=choice
  return true
}

// 계획은 그 아이의 수업 시작 시 한 번만 고정한다. 화면을 다시 열어도 도전을 더 주지 않는다.
export function lock(s,day,date){
  const plans=s.englishPlans??={}
  if(plans[day])return plans[day]
  const block=21+Math.floor((day-21)/5)*5
  const r=block>=26?recommend(s,block):null
  const choice=s.englishChoices?.[block]||'base'
  let mode=choice==='auto'?r?.mode:choice
  const rested=Date.parse(date)-Date.parse(s.days[day-1]?.done)>=14*86400000
  if(!r?.ready || rested || s.days[day]?.step || !['support','challenge'].includes(mode) ||
    (mode==='challenge' && daysOf(block).some(n=>plans[n]?.mode==='challenge')))mode='base'
  return plans[day]={version,mode,date,choice,recommended:r?.mode,rested}
}

// 저장 대기열이 같은 요청을 재전송할 수 있다. 새 창에서는 이미 본 문제를 다시 채점하지 않는다.
export function recordPair(s,{day,key,index,action},date){
  const plan=s.englishPlans?.[day]
  if(plan?.version!==version || typeof key!=='string' || !/^[a-f0-9-]{36}$/.test(key) || !Number.isInteger(index))return false
  if(action==='begin' && index===0){
    if(!plan.probe){
      const spec=probe(day)
      const modeled=day===25 && !s.observations?.some(r=>r.day===21 && r.step==='pair' && r.target==='r')
      plan.probe={...spec,key,date,index,modeled,result:'미확인',reason:'끝까지 확인하지 못함'}
      ;(s.observations??=[]).push({day,step:'pair',area:'읽기',target:spec.target,date,result:'미확인',standard:true})
    }
    return true
  }
  const p=plan.probe
  if(!p)return false
  if(action==='base'||action===plan.mode){
    if(!plan.played)plan.played=action
    return true
  }
  if(p.key!==key || index<=p.index || p.finished)return true
  if(index!==p.index+1 || !(action==='help'||[...p.options].includes(action)))return false
  p.index=index
  p.first??=action
  if(action===p.target){
    p.finished=true
    p.reason=''
    if(p.modeled){p.result='연습';p.reason='처음 본 짝'}
    else if(p.first==='help')p.reason='고르기 전에 도움 요청'
    else if(p.hint==='answer'){p.result='연습';p.reason='정답 표시 뒤'}
    else p.result=index===1?'혼자':'도움 뒤'
    s.observations.find(r=>r.day===day && r.standard).result=p.result
  }else{
    p.hint=index===1?'reduce':'answer'
  }
  return true
}
