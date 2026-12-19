// 질문 하나가 흘러가는 순서. 먼저 기다리고, 힌트는 조금씩 늘린다.
// level: 0 혼자 / 1 힌트 / 2 고르기 / 3 같이
const make = (act, rung, misses = 0, wrong = 0) => ({ act, rung, misses, wrong, level: rung })
export const start = ({ hand = false } = {}) => hand ? make('choose', 2) : make('wait', 0)

export function next(s, event) {
  if (s.act === 'done') return s
  if (event === 'yes' || event === 'right') return make('done', s.rung)
  if (s.rung === 3) return make('done', 3)
  if (s.rung === 2) {
    if (event === 'wrong' && !s.wrong) return make('listen', 2, s.misses, 1)
    return make('together', 3)
  }
  if (event === 'unclear') return s.misses ? make('choose', 2) : make('sorry', s.rung, 1)
  if (event === 'korean') return s.rung ? make('choose', 2) : make('korean', 1, s.misses)
  return s.rung ? make('choose', 2) : make('hint', 1, s.misses)
}
