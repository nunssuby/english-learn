import {plans} from '../lessons/monthPlans.js'

// 첫 글자가 정답이다. 같은 글자를 다시 만날 때는 보기 구성도 유지한다.
const anchors = [
  'amt','sta','pfm','int','rlk',
  'oma','amt','unt','pfm','hsa',
  'oma','gta','amt','bmt','rlk',
  'amt','eft','int','oma','unt'
]
export function probe(day) {
  const options = anchors[day-21]
  return {target:options[0], options, direction:'upper-to-lower'}
}

// 관찰, 조절 가능한 연습 한 자리, 필수 연습 순서. 답의 실제 위치는 화면에서 섞는다.
const similar = {a:'o',b:'d',c:'e',d:'b',e:'c',f:'t',g:'q',h:'n',i:'l',j:'i',k:'h',l:'i',m:'n',
  n:'m',o:'a',p:'q',q:'p',r:'n',s:'z',t:'f',u:'v',v:'u',w:'v',x:'y',y:'v',z:'s'}
export function rounds(day,letters,mode='base') {
  const anchor=probe(day)
  return letters.map((target,i)=>{
    const upper=i>0 && day%2===0 && !(i===1 && day>=26)
    const change=i===1 && day>=26
    const near=similar[target]
    const [a,b]=[...'oatms'].filter(x=>x!==target && x!==near)
    let options=i===0 ? anchor.options : a+target+b
    if(change && mode==='support') options=a+target
    if(change && mode==='challenge') options=a+target+near
    return {cue:upper?target:target.toUpperCase(),answer:upper?target.toUpperCase():target,
      options:upper?options.toUpperCase():options}
  })
}

export function readingResult(day,step,word,spoken) {
  const read=step==='read'||(day<21 && ['sam','sat','mat','sit','pat','fan'].includes(word))
  const modeled=read && plans[day-21]?.[2].split(' ').includes(word)
  return [read?'읽기':'말하기',modeled && spoken!=='미확인'?'연습':spoken]
}
