// 기존 폴더는 아이의 고정 자리다. 친구를 바꿔도 옮기지 않는다.
export function attach(store, first) {
  const s = store.s
  if (s.journey) {
    if (s.journey.first!==first) throw Error('아이와 기존 기록의 연결을 확인해 주세요.')
    return
  }
  const past = Object.keys(s.days).filter(n => s.days[n].done).map(Number)
  s.journey = { first, active:first, goal:'rainbow', memories:{ [first]:past }, outfits:{[first]:[...s.items]}, picks:{} }
  for (const d of s.drawings) d.friend ??= first
}

export function view(s) {
  let end=0
  while (s.days[end+1]?.done) end++
  const pages=[5,10,15,20,25,30,35,40].filter(n=>n<=end)
  const level=Math.min(8,pages.length+1)
  return {...s.journey,level,pages,world:s.journey.world ?? level}
}

export function remember(s,n) {
  const j=s.journey, list=j.memories[j.active]
  if (!list.includes(n)) list.push(n)
  if (view(s).pages.length>=4) j.ending ??= {goal:j.goal,friend:j.active,picks:{...j.picks}}
}

export function change(s,b) {
  const j=s.journey
  if (!b || Object.keys(b).length!==1) return false
  if (['unicorn','dragon','rabbit'].includes(b.active)) {
    j.active=b.active
    j.memories[j.active] ??= []
    j.outfits[j.active] ??= []
  } else if (['rainbow','rocket','treasure'].includes(b.goal)) j.goal=b.goal
  else if (Number.isInteger(b.world) && b.world>=1 && b.world<=view(s).level) j.world=b.world
  else if (Number.isInteger(b.share) && s.days[b.share]?.done) remember(s,b.share)
  else if (s.items.includes(b.wear)) {
    const items=j.outfits[j.active]
    j.outfits[j.active]=items.includes(b.wear)?items.filter(x=>x!==b.wear):[...items,b.wear]
  } else if (view(s).pages.includes(b.pick?.page) && s.drawings.some(d=>d.name===b.pick.name)) j.picks[b.pick.page]=b.pick.name
  else return false
  return true
}
