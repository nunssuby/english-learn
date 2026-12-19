// 그림만 보고 뜻을 떠올릴 수 있도록 물건과 행동을 구분한다.
const picture=body=>`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" stroke="#392864" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
<ellipse cx="60" cy="107" rx="44" ry="7" fill="#e3dff3" stroke="none"/>${body}</svg>`
const wheel=x=>`<circle cx="${x}" cy="92" r="13" fill="#664894"/><circle cx="${x}" cy="92" r="5" fill="white"/>`
const train=color=>picture(`<path fill="${color}" d="M13 84V22H59V49H80V31H74V21H99V31H94V49Q108 50 108 67V84Z"/>
<rect x="7" y="14" width="58" height="10" rx="5" fill="#ffc34d"/>
<rect x="23" y="32" width="25" height="24" rx="4" fill="#ddf9ff"/>
<path d="M9 84H112" stroke-width="8"/>${wheel(29)}${wheel(63)}${wheel(93)}`)
const kite=color=>picture(`<path fill="none" d="M62 77Q70 112 100 102"/>
<path fill="${color}" d="M60 7L103 39L60 86L17 39Z"/>
<path fill="#fff" opacity=".42" stroke="none" d="M60 7V86L17 39Z"/>
<path fill="none" d="M17 39H103M60 7V86"/>
<path fill="#fa7794" d="M68 103L83 89L84 107L65 90Z"/>`)
const palette={red:'#ee425b',blue:'#3e80ff',green:'#30c878',yellow:'#ffda38',purple:'#9854e8',pink:'#ff8bbd'}
export const tripArt={
  jam:picture(`<rect x="25" y="25" width="70" height="80" rx="15" fill="#da275d"/>
  <rect x="20" y="14" width="80" height="16" rx="5" fill="#ffc951"/>
  <path stroke="#fff" d="M35 43V79" opacity=".6"/>
  <rect x="25" y="48" width="70" height="40" rx="4" fill="#fff5ce"/>
  <path d="M60 79C34 54 60 55 60 61C60 55 86 54 60 79" fill="#f74560" stroke-width="2"/>
  <path d="M60 61Q46 50 60 55Q75 50 60 61" fill="#44be84" stroke-width="2"/>`),
  jug:picture(`<path d="M78 36C125 20 114 83 79 76" stroke-width="12" fill="none"/>
  <path d="M10 18L79 18Q75 42 84 61Q105 103 69 105H40Q5 103 25 58Q38 32 10 18Z" fill="#c5f0ff"/>
  <path d="M29 61Q42 56 54 61T79 61Q97 100 69 100H40Q13 100 29 61Z" fill="#4eaff1" stroke="none"/>
  <path d="M43 39L34 79" stroke="white" stroke-width="7"/>`),
  zip:picture(`<path fill="#48c2ce" d="M4 18H25L57 53V106H4ZM116 18H95L63 53V106H116Z"/>
  <path d="M26 20L60 57L94 20M60 57V106" stroke-dasharray="1 7" stroke-width="10" fill="none"/>
  <rect x="46" y="44" width="28" height="21" rx="6" fill="#ffba45"/>
  <rect x="52" y="54" width="16" height="32" rx="6" fill="#ffe17e"/><path d="M59 78H61"/>`),
  vet:picture(`<path d="M23 106V86Q23 63 60 63T97 86V106Z" fill="#44c8ad"/>
  <circle cx="60" cy="44" r="26" fill="#ffd7ad"/><path d="M31 36V19Q59 -1 89 19V36Z" fill="white"/>
  <path d="M60 15V29M53 22H67" stroke="#e84766" stroke-width="6"/>
  <path d="M49 45V46M71 45V46M54 55Q60 61 66 55M43 71Q47 99 60 93Q73 97 77 71" fill="none"/>
  <circle cx="60" cy="94" r="6" fill="white"/><text x="75" y="100" font-size="34" stroke="none">🐶</text>`),
  mat:picture('<path fill="#e7778c" d="M25 33H95L113 88H7Z"/><path fill="#ffc458" d="M33 41H87L99 79H21Z"/><path d="M10 94H110" stroke-dasharray="2 7" stroke-width="9"/>')
}
export function orderArt(day){
  if(day!==21&&day!==23)return {}
  const draw=day===21?train:kite
  return Object.fromEntries(Object.entries(palette).map(([name,color])=>[name,draw(color)]))
}
