// 손가락을 대는 순간 눌린 모양과 소리를 내고, 떼는 순간 바로 실행한다.
// 아이패드는 손가락이 조금만 밀려도 click을 버리기 때문에 직접 처리한다.
import { sfx, wake } from './audio.js'
let held = null, fired = 0
const btn = t => t?.closest?.('button')
const drop = () => { held?.b.classList.remove('press'); held = null }
addEventListener('pointerdown', e => {
  const b = btn(e.target); if (!b || b.disabled) return
  drop(); held = { b, id: e.pointerId }; b.classList.add('press')
  wake().catch(() => {}); if (!b.classList.contains('mic')) sfx.tap()
}, true)
addEventListener('pointercancel', e => { if (held?.id === e.pointerId) drop() }, true)
addEventListener('pointerup', e => {
  if (held?.id !== e.pointerId) return
  const b = held.b; drop()
  if (e.pointerType === 'mouse' || !b.isConnected) return
  const r = b.getBoundingClientRect(), m = 24
  if (e.clientX < r.left - m || e.clientX > r.right + m || e.clientY < r.top - m || e.clientY > r.bottom + m) return
  fired = performance.now(); b.click()
}, true)
// 브라우저가 뒤늦게 보내는 같은 click은 버린다. 그 사이 새로 나온 단추가 대신 눌리는 것도 막는다.
addEventListener('click', e => { if (e.isTrusted && performance.now() - fired < 450) { e.stopImmediatePropagation(); e.preventDefault() } }, true)

// 휴대폰은 화면을 넓게 잡고 전체를 줄여서 보여 준다.
if (Math.min(screen.width, screen.height) < 600 && matchMedia('(pointer: coarse)').matches) document.querySelector('meta[name=viewport]').content = 'width=1200,viewport-fit=cover'
