// 배운 말은 1, 3, 7회차 뒤에 다시 만난다. 하루에 몇 회차를 하든, 며칠을 쉬든 순서가 흐트러지지 않는다.
const GAPS = [1, 3, 7]
// 고르기나 같이 말하기까지 간 말은 처음으로 돌아간다.
export function schedule(old, level, n) {
  const box = level >= 2 ? 0 : Math.min((old?.box ?? -1) + 1, 2)
  return { box, level, n, due: n + GAPS[box] }
}
// 1회차만 있던 때의 기록에는 날짜가 적혀 있다. 2회차에 다시 만나면 된다.
export const dueAt = w => typeof w.due === 'number' ? w.due : 2
export const metAt = w => w.n ?? 1
export function pickReview(words, n, needed = [], max = 8) {
  return Object.entries(words).filter(([, w]) => dueAt(w) <= n)
    .sort(([a, x], [b, y]) => (y.level >= 2) - (x.level >= 2) || needed.includes(b) - needed.includes(a) || dueAt(x) - dueAt(y))
    .slice(0, max).map(([k]) => k)
}

// 손으로 답하거나 본보기를 따라 한 말은 연습일만 갱신한다.
export function nextReview(old,level,n,result) {
  if(n<21 || !['미확인','연습'].includes(result))return schedule(old,level,n)
  const box=old?.box??0
  return {box,level:old?.level,n,due:n+GAPS[box]}
}
