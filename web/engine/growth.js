// 날짜는 서버가 기록한 한국 날짜다. 같은 날의 반복은 며칠 뒤 회상에서 뺀다.
export function growth(rows,day) {
  const now=rows.filter(x=>x.day===day)
  const later=now.filter(x=>{
    if(x.step!=='recall' || x.area!=='말하기') return false
    const previous=rows.filter(y=>y.day<day && y.area===x.area && y.target===x.target && y.date<x.date).at(-1)
    if(previous?.result!=='혼자')return false
    const gap=(Date.parse(x.date)-Date.parse(previous.date))/86400000
    return gap>=3 && gap<=7
  })
  const changed=now.filter(x=>x.area==='듣기' && ((day===10 && x.step==='find' && ['blue_fish','black_bird'].includes(x.target)) || (day>=11 && day<=40 && x.step==='change')))
  return {later,changed}
}

export const areaOf=row=>row.step==='vowels' ? '짧은 모음 구별' : row.step==='pair' ? '글자 짝짓기' : row.step==='build' ? '낱말 조립' : row.day===20 && row.step==='sort' && row.area==='듣기' ? '첫소리와 글자' : row.area
