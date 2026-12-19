// 모두 이 가게를 위해 새로 그린 그림이다.
const INK = '#3B2A6B'
const svg = (w, h, body, cls = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${cls ? `class="${cls}"` : ''} aria-hidden="true">${body}</svg>`
const S = `stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`
const line = d => `<path d="${d}" fill="none" ${S}/>`

const W = `fill="#fff" ${S}`
export const unicorn = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 460" width="880" height="920">
<path d="M118 330C84 282 22 296 26 344C28 372 46 376 38 396C32 412 16 414 14 426C40 446 92 436 104 400C112 380 110 366 128 360Z" ${W}/>
<path d="M60 334C50 356 76 372 64 402M94 340C82 358 92 374 82 394" fill="none" ${S}/>
<path d="M136 366V426C136 440 142 446 156 446H166C178 446 184 440 184 428V366Z" ${W}/><path d="M256 366V426C256 440 262 446 274 446H284C296 446 302 440 302 428V366Z" ${W}/>
<path d="M116 338C116 288 164 270 218 272C276 272 312 294 312 340C312 386 270 404 214 404C158 404 116 388 116 338Z" ${W}/>
<path d="M170 380V432C170 446 176 452 190 452H200C212 452 218 446 218 434V392M222 392V434C222 446 228 452 240 452H250C262 452 268 446 268 434V380" ${W}/>
<path d="M170 432H218M222 432H268" fill="none" ${S}/>
<path d="M176 330C166 314 142 322 148 342C152 356 168 362 176 370C184 362 200 356 204 342C210 322 186 314 176 330Z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
<path d="M232 84C176 62 128 96 136 140C98 150 92 198 124 214C100 240 112 284 150 282C158 304 204 312 222 284C240 262 226 226 222 200Z" ${W}/>
<path d="M190 104C160 124 180 156 160 176M152 206C172 222 150 246 168 262M204 180C190 206 208 226 194 254" fill="none" ${S}/>
<path d="M276 78C284 50 300 26 322 6C326 34 324 60 318 86Z" ${W}/><path d="M285 60L321 54M296 38L324 33" fill="none" ${S}/>
<path d="M212 104C196 74 200 46 208 30C232 38 252 56 260 82Z" ${W}/><path d="M222 80C218 66 218 58 220 52" fill="none" ${S}/>
<path d="M176 182C172 112 226 76 288 78C352 80 392 118 394 170C424 180 432 226 402 246C380 262 344 264 314 260C244 272 180 250 176 182Z" ${W}/>
<path d="M286 76C252 66 214 90 214 124C214 148 232 158 226 178C254 172 264 152 262 136C280 138 300 124 300 102C300 90 296 80 286 76Z" ${W}/>
<path d="M276 92C256 94 242 108 240 130" fill="none" ${S}/>
<ellipse cx="310" cy="172" rx="20" ry="27" fill="${INK}"/><circle cx="318" cy="161" r="8.5" fill="#fff"/><circle cx="303" cy="183" r="4.5" fill="#fff"/>
<path d="M294 152L280 144M298 146L288 134" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
<ellipse cx="394" cy="202" rx="4.5" ry="7" fill="${INK}"/><path d="M350 226C360 240 380 240 390 228" fill="none" ${S}/>
<ellipse cx="322" cy="222" rx="17" ry="9" fill="#FFB3CE"/>
</svg>`

// 유니콘과 같은 자리, 같은 크기로 그려서 움직임과 색칠을 함께 쓴다.
export const dragon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 460" width="880" height="920">
<path d="M142 384C96 404 46 392 34 350C28 328 40 312 56 318C70 324 64 344 80 350C100 358 124 340 138 316Z" ${W}/>
<path d="M52 320C34 312 18 296 20 272C38 274 54 284 60 298C70 286 84 282 98 286C96 306 78 322 60 322Z" ${W}/>
<path d="M150 268C118 214 74 196 28 204C44 218 46 232 40 248C58 244 68 250 70 266C86 258 98 264 102 280C118 274 136 282 150 300Z" ${W}/>
<path d="M146 276C116 238 84 218 48 212M146 284C120 262 98 252 72 250" fill="none" ${S}/>
<path d="M138 336C138 280 176 252 226 254C282 256 314 292 314 344C314 396 280 424 226 424C170 424 138 394 138 336Z" ${W}/>
<path d="M214 292C250 280 298 300 300 346C302 392 270 410 236 408C208 406 194 380 194 350C194 322 200 300 214 292Z" ${W}/>
<path d="M200 326C232 334 266 334 296 324M195 356C230 366 268 366 300 354M204 386C232 394 262 394 286 384" fill="none" ${S}/>
<path d="M148 392C138 408 136 424 142 438C148 450 162 452 178 452H204C218 452 222 438 214 428C206 416 200 406 196 392" ${W}/>
<path d="M236 408C230 420 228 432 234 442C240 452 252 452 264 452H290C304 452 308 438 300 428C294 420 290 410 290 396" ${W}/>
<path d="M158 452V440M176 452V440M252 452V440M270 452V440" fill="none" ${S}/>
<path d="M204 306C190 320 190 340 206 346C218 350 230 342 236 328" ${W}/><path d="M290 300C308 306 322 320 318 334C314 346 300 344 290 334" ${W}/>
<path d="M160 142C136 136 122 120 120 98C140 98 158 106 168 120ZM142 190C116 190 98 178 90 158C110 152 130 156 146 168ZM152 238C128 244 108 236 96 220C112 208 132 208 150 216Z" ${W}/>
<path d="M196 98C176 78 170 48 182 18C204 32 222 56 230 84Z" ${W}/><path d="M268 80C264 52 274 26 296 8C308 32 308 60 298 86Z" ${W}/>
<path d="M179 50L202 42M274 44L304 40" fill="none" ${S}/>
<path d="M142 180C140 112 194 74 256 76C318 78 354 114 358 164C398 168 416 194 408 224C400 254 362 266 318 264C282 280 236 280 204 270C164 256 142 224 142 180Z" ${W}/>
<ellipse cx="276" cy="166" rx="21" ry="28" fill="${INK}"/><circle cx="285" cy="154" r="9" fill="#fff"/><circle cx="268" cy="178" r="4.8" fill="#fff"/>
<path d="M248 124C260 114 276 112 288 118" fill="none" ${S}/>
<path d="M372 182C378 178 384 180 386 186" fill="none" ${S}/>
<path d="M300 226C324 244 364 244 394 222" fill="none" ${S}/><path d="M330 238L338 254L348 240Z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
<ellipse cx="262" cy="216" rx="18" ry="10" fill="#FFB3CE"/>
</svg>`

export const sam = svg(320, 360, `
<circle cx="86" cy="70" r="34" fill="#A8714B" ${S}/><circle cx="234" cy="70" r="34" fill="#A8714B" ${S}/>
<path d="M40 360C40 270 90 236 160 236C230 236 280 270 280 360Z" fill="#A8714B" ${S}/>
<circle cx="160" cy="136" r="104" fill="#A8714B" ${S}/>
<ellipse cx="160" cy="172" rx="50" ry="38" fill="#F3D9BE"/><ellipse cx="160" cy="154" rx="17" ry="12" fill="${INK}"/>
<path class="lips" d="M136 180C148 196 172 196 184 180" fill="#fff" ${S}/>
<circle cx="116" cy="124" r="10" fill="${INK}"/><circle cx="204" cy="124" r="10" fill="${INK}"/>
<path d="M84 232C130 256 190 256 236 232L240 262C190 284 130 284 80 262Z" fill="#FF5D8F" ${S}/>
<rect x="112" y="296" width="96" height="46" rx="8" fill="#fff" ${S}/><text x="160" y="330" text-anchor="middle" font-family="Chalkboard SE, Comic Sans MS, sans-serif" font-weight="700" font-size="32" fill="${INK}">Sam</text>`)

export const pat = svg(320, 360, `
<path d="M252 318C300 306 306 250 284 236C276 232 270 242 276 250C286 268 270 286 244 288Z" fill="#FF9F45" ${S}/>
<path d="M48 360C48 280 94 246 160 246C226 246 272 280 272 360Z" fill="#FF9F45" ${S}/><path d="M110 360C110 316 130 296 160 296C190 296 210 316 210 360Z" fill="#FFF1DC"/>
<path d="M58 128L46 22C46 14 54 12 60 18L122 60Z" fill="#FF9F45" ${S}/><path d="M262 128L274 22C274 14 266 12 260 18L198 60Z" fill="#FF9F45" ${S}/>
<path d="M66 60L64 42L88 60ZM254 60L256 42L232 60Z" fill="#FFB3CE"/>
<ellipse cx="160" cy="146" rx="112" ry="98" fill="#FF9F45" ${S}/>
<path d="M160 52V84M132 56L138 82M188 56L182 82" fill="none" ${S}/>
<ellipse cx="160" cy="184" rx="54" ry="36" fill="#FFF1DC"/><path d="M148 162H172L160 176Z" fill="#E0457B" ${S}/>
<path class="lips" d="M134 188C142 206 178 206 186 188C176 196 168 194 160 184C152 194 144 196 134 188Z" fill="#fff" ${S}/>
<path d="M30 152L76 162M28 190L76 184M290 152L244 162M292 190L244 184" fill="none" ${S}/>
<ellipse cx="114" cy="134" rx="11" ry="15" fill="${INK}"/><ellipse cx="206" cy="134" rx="11" ry="15" fill="${INK}"/>
<path d="M160 256L118 236V280ZM160 256L202 236V280Z" fill="#2EC4A6" ${S}/><circle cx="160" cy="257" r="12" fill="#FFC933" ${S}/>`)

export const matt = svg(320, 360, `
<path d="M34 360C24 300 34 250 60 236C24 206 22 150 44 118C40 100 46 84 60 76C70 48 100 30 128 34C148 20 176 20 194 34C222 30 250 48 260 76C274 84 280 100 276 118C298 150 296 206 260 236C286 250 296 300 286 360Z" fill="#54C7B8" ${S}/>
<path d="M92 46C76 34 70 18 76 4C92 6 108 18 112 36ZM228 46C244 34 250 18 244 4C228 6 212 18 208 36Z" fill="#FFF1DC" ${S}/>
<circle cx="160" cy="112" r="46" fill="#fff" ${S}/><circle cx="164" cy="116" r="20" fill="${INK}"/><circle cx="171" cy="108" r="7" fill="#fff"/>
<path class="lips" d="M86 182C104 236 216 236 234 182Z" fill="#6A1E3C" ${S}/><path d="M104 183L116 204L130 183ZM190 183L204 204L216 183Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M66 144C72 150 80 150 86 144M234 144C240 150 248 150 254 144M96 276C102 284 112 284 118 276M202 276C208 284 218 284 224 276M148 304C154 312 166 312 172 304" fill="none" ${S}/>
<ellipse cx="70" cy="176" rx="15" ry="9" fill="#FF9EB8"/><ellipse cx="250" cy="176" rx="15" ry="9" fill="#FF9EB8"/>`)

export const nick = svg(320, 360, `
<path d="M112 62C104 40 92 28 74 24M208 62C216 40 228 28 246 24" fill="none" ${S}/><circle cx="68" cy="24" r="16" fill="#FF5D8F" ${S}/><circle cx="252" cy="24" r="16" fill="#FFC933" ${S}/>
<path d="M62 360C62 296 100 258 160 258C220 258 258 296 258 360Z" fill="#6E8BFF" ${S}/>
<path d="M160 50C250 50 292 104 280 158C268 218 214 262 160 262C106 262 52 218 40 158C28 104 70 50 160 50Z" fill="#B8E27A" ${S}/>
<path d="M62 136C66 108 112 108 132 148C140 178 124 192 106 186C80 178 60 162 62 136ZM258 136C254 108 208 108 188 148C180 178 196 192 214 186C240 178 260 162 258 136Z" fill="${INK}"/>
<ellipse cx="92" cy="138" rx="11" ry="14" fill="#fff"/><ellipse cx="210" cy="138" rx="11" ry="14" fill="#fff"/><circle cx="114" cy="166" r="6" fill="#fff"/><circle cx="228" cy="164" r="6" fill="#fff"/>
<path class="lips" d="M134 212C144 232 176 232 186 212Z" fill="#6A1E3C" ${S}/>
<ellipse cx="78" cy="196" rx="14" ry="8" fill="#FF9EB8"/><ellipse cx="242" cy="196" rx="14" ry="8" fill="#FF9EB8"/>
<circle cx="160" cy="316" r="26" fill="#fff" ${S}/><path d="M160 300L165 311L177 312L168 320L171 332L160 325L149 332L152 320L143 312L155 311Z" fill="#FFC933"/>`)

export const VISITORS = { sam, pat, matt, nick }
export const teacher = svg(120, 120, `
<circle cx="60" cy="60" r="60" fill="#FFC933"/>
<path d="M24 74C14 22 46 10 62 12C92 10 108 34 98 78C96 96 88 98 84 92L34 92C28 98 24 88 24 74Z" fill="#4A2F3F"/>
<path d="M14 120C18 96 40 90 60 90C80 90 102 96 106 120Z" fill="#6E8BFF"/>
<path d="M50 78h20v16c-6 7-14 7-20 0Z" fill="#F6CDB0"/><ellipse cx="60" cy="58" rx="27" ry="30" fill="#FBDCC4"/>
<path d="M33 52C38 30 54 28 66 30C80 32 88 42 87 54C76 50 68 44 64 36C58 46 46 50 33 52Z" fill="#4A2F3F"/>
<circle cx="50" cy="60" r="3.4" fill="#3B2A6B"/><circle cx="71" cy="60" r="3.4" fill="#3B2A6B"/>
<path d="M52 72C56 78 65 78 69 72" fill="#fff" stroke="#3B2A6B" stroke-width="2.6" stroke-linecap="round"/>`)

const face = (fill, inner) => svg(100, 100, `<circle cx="50" cy="50" r="42" fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${inner}`)
const eyes = `<circle cx="35" cy="44" r="5" fill="${INK}"/><circle cx="65" cy="44" r="5" fill="${INK}"/>`
const T = `stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"`
const unicornMini = `<path d="M30 78V58C22 40 34 26 52 26L60 8L66 30C78 36 80 52 74 58C68 62 60 60 56 58V78" fill="#fff" ${T}/><circle cx="60" cy="42" r="3.6" fill="${INK}"/>`
const dragonMini = `<path d="M30 78V60C18 44 28 26 48 26L46 10L58 22L70 8L70 28C80 34 82 50 74 57C68 62 60 60 56 58V78" fill="#fff" ${T}/><path d="M28 40L16 36L24 50L14 54L28 62" fill="#fff" ${T}/><circle cx="60" cy="42" r="3.6" fill="${INK}"/>`
const jump = m => svg(100, 100, `<g transform="translate(0 -8)">${m}</g><path d="M26 92H70M22 82L14 76M76 82L86 76" fill="none" ${T}/>`)
const run = m => svg(100, 100, `<g transform="rotate(12 50 50) translate(10 0)">${m}</g><path d="M4 36H20M2 54H18M6 72H22" ${T}/>`)
export const pic = {
  happy: face('#FFC933', `${eyes}<path d="M28 58C36 80 64 80 72 58Z" fill="#fff" ${T}/>`),
  sad: face('#8FB4FF', `${eyes}<path d="M32 74C40 60 60 60 68 74" fill="none" ${T}/><path d="M68 52C74 62 72 68 67 68C62 68 62 60 68 52Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`),
  angry: face('#FF7A66', `<path d="M24 32L42 41M76 32L58 41M34 72C42 62 58 62 66 72" fill="none" ${T}/><circle cx="37" cy="49" r="4.5" fill="${INK}"/><circle cx="63" cy="49" r="4.5" fill="${INK}"/>`),
  apple: svg(100, 100, `<path d="M50 34C34 20 10 30 14 58C17 82 36 96 50 88C64 96 83 82 86 58C90 30 66 20 50 34Z" fill="#FF5050" ${T}/><path d="M50 34C49 24 52 14 60 8" fill="none" ${T}/><path d="M58 22C68 10 80 14 82 18C76 28 66 28 58 22Z" fill="#3CC58F" ${T}/>`),
  animal: svg(100, 100, `<path d="M6 60L10 34L24 44H34L46 34L50 60C50 76 6 76 6 60Z" fill="#FFB347" ${T}/><circle cx="20" cy="57" r="3" fill="${INK}"/><circle cx="36" cy="57" r="3" fill="${INK}"/><path d="M56 40C52 20 60 10 66 28H76C82 10 92 20 86 40C92 56 50 56 56 40Z" fill="#fff" ${T}/><circle cx="66" cy="38" r="3" fill="${INK}"/><circle cx="78" cy="38" r="3" fill="${INK}"/><circle cx="72" cy="78" r="17" fill="#B48CFF" ${T}/><path d="M56 78H40M44 72V86" fill="none" ${T}/><circle cx="78" cy="75" r="3" fill="${INK}"/>`),
  milk: svg(100, 100, `<path d="M28 36L38 14H64L74 36V90H28Z" fill="#fff" ${T}/><path d="M28 36H74M28 56C40 48 60 66 74 54V78H28Z" fill="#8FD3FF" ${T}/>`),
  sun: svg(100, 100, `<g ${T}><path d="M50 6V18M50 82V94M6 50H18M82 50H94M19 19L27 27M73 73L81 81M81 19L73 27M27 73L19 81"/></g><circle cx="50" cy="50" r="24" fill="#FFC933" ${T}/>`),
  dog: svg(100, 100, `<path d="M24 30C28 14 72 14 76 30V62C76 92 24 92 24 62Z" fill="#E8B98A" ${T}/><path d="M26 24C8 18 6 50 18 58C26 56 28 40 26 24ZM74 24C92 18 94 50 82 58C74 56 72 40 74 24Z" fill="#8A5A3C" ${T}/><circle cx="39" cy="46" r="4.5" fill="${INK}"/><circle cx="61" cy="46" r="4.5" fill="${INK}"/><ellipse cx="50" cy="58" rx="7" ry="5" fill="${INK}"/><path d="M40 68C46 74 54 74 60 68" fill="none" ${T}/>`),
  cat: svg(100, 100, `<path d="M18 46L14 12C14 8 18 7 21 10L40 24ZM82 46L86 12C86 8 82 7 79 10L60 24Z" fill="#FF9F45" ${T}/><ellipse cx="50" cy="56" rx="38" ry="33" fill="#FF9F45" ${T}/><path d="M50 24V35M40 26L42 35M60 26L58 35" fill="none" ${T}/><circle cx="36" cy="52" r="4.5" fill="${INK}"/><circle cx="64" cy="52" r="4.5" fill="${INK}"/><path d="M46 62H54L50 67Z" fill="${INK}"/><path d="M40 70C44 76 49 74 50 68C51 74 56 76 60 70" fill="none" ${T}/><path d="M4 58L20 61M5 72L20 69M96 58L80 61M95 72L80 69" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`),
  monkey: svg(100, 100, `<circle cx="15" cy="50" r="12" fill="#E8B98A" ${T}/><circle cx="85" cy="50" r="12" fill="#E8B98A" ${T}/><circle cx="50" cy="50" r="36" fill="#8A5A3C" ${T}/><path d="M50 34C40 22 20 32 26 50C18 62 28 82 50 82C72 82 82 62 74 50C80 32 60 22 50 34Z" fill="#F3D9BE"/><path d="M44 12C48 4 56 6 54 14" fill="none" ${T}/><circle cx="39" cy="48" r="4.5" fill="${INK}"/><circle cx="61" cy="48" r="4.5" fill="${INK}"/><path d="M47 58V58.5M53 58V58.5" ${T}/><path d="M36 67C42 76 58 76 64 67" fill="none" ${T}/>`),
  monster: svg(100, 100, `<path d="M30 22C20 18 18 10 22 5C30 7 38 12 38 20ZM70 22C80 18 82 10 78 5C70 7 62 12 62 20Z" fill="#FFF1DC" ${T}/><path d="M14 92C8 56 14 18 50 18C86 18 92 56 86 92L74 82L62 92L50 82L38 92L26 82Z" fill="#B48CFF" ${T}/><circle cx="36" cy="44" r="10" fill="#fff" ${T}/><circle cx="64" cy="44" r="10" fill="#fff" ${T}/><circle cx="38" cy="46" r="4" fill="${INK}"/><circle cx="62" cy="46" r="4" fill="${INK}"/><path d="M30 62C38 76 62 76 70 62Z" fill="#6A1E3C" ${T}/><path d="M40 63L44 69L49 63Z" fill="#fff"/>`),
  wave: svg(100, 100, `<path d="M34 88C22 74 22 60 28 50L24 28C24 20 34 20 35 28L39 44L38 18C38 9 49 9 50 18L51 42L55 20C57 12 67 14 66 22L63 46L71 34C76 28 84 33 81 40L70 68C66 82 58 90 50 90Z" fill="#FBDCC4" ${T}/><path d="M84 12C90 16 93 22 93 28M10 14C6 18 5 24 6 30" fill="none" ${T}/>`),
  food: svg(100, 100, `<path d="M14 46H86C86 72 70 86 50 86C30 86 14 72 14 46Z" fill="#FF8FB3" ${T}/><path d="M36 34C30 26 40 22 35 14M52 34C46 26 56 22 51 14M68 34C62 26 72 22 67 14" fill="none" ${T}/>`),
  sleep: svg(100, 100, `<path d="M72 62C50 72 28 54 34 24C12 34 10 68 32 82C52 94 72 82 72 62Z" fill="#FFE08A" ${T}/><path d="M58 18H76L58 38H76M80 44H92L80 58H92" fill="none" ${T}/>`),
  tag: svg(100, 100, `<path d="M50 6V24" fill="none" ${T}/><rect x="10" y="26" width="80" height="56" rx="8" fill="#fff" ${T}/><path d="M10 42H90" ${T}/><path d="M28 64C34 52 40 74 46 62C52 52 58 72 72 60" fill="none" ${T}/>`),
  cake: svg(100, 100, `<path d="M14 52H86V86H14Z" fill="#FFB3CE" ${T}/><path d="M14 52C20 66 28 66 34 54C40 68 50 68 56 54C62 68 72 68 86 52" fill="#fff" ${T}/><path d="M50 50V28" ${T}/><path d="M50 10C58 20 54 26 50 26C46 26 42 20 50 10Z" fill="#FFC933" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`),
  clock: svg(100, 100, `<circle cx="50" cy="50" r="40" fill="#fff" ${T}/><path d="M50 26V50L66 60" fill="none" ${T}/>`),
  yes: svg(100, 100, `<circle cx="50" cy="50" r="33" fill="none" stroke="#14997B" stroke-width="14"/>`),
  no: svg(100, 100, `<path d="M24 24L76 76M76 24L24 76" stroke="#E0457B" stroke-width="15" stroke-linecap="round"/>`),
  mouthOpen: svg(100, 100, `<path d="M10 46C24 18 42 22 50 26C58 22 76 18 90 46C84 82 66 92 50 92C34 92 16 82 10 46Z" fill="#E8577F" ${T}/><path d="M22 46C36 36 64 36 78 46C74 70 62 80 50 80C38 80 26 70 22 46Z" fill="#6A1E3C"/><path d="M26 45C38 38 62 38 74 45L71 52H29Z" fill="#fff"/><ellipse cx="50" cy="72" rx="20" ry="8" fill="#FF8FA8"/>`),
  mouthShut: svg(100, 100, `<path d="M8 52C24 34 42 36 50 41C58 36 76 34 92 52C76 68 24 68 8 52Z" fill="#E8577F" ${T}/><path d="M12 52C34 56 66 56 88 52" fill="none" ${T}/>`),
  mouthRound: svg(100, 100, `<circle cx="50" cy="52" r="28" fill="#E8577F" ${T}/><circle cx="50" cy="52" r="11" fill="#6A1E3C"/>`),
  same: svg(100, 100, `<path d="M50 84C10 56 14 22 36 22C46 22 50 32 50 36C50 32 54 22 64 22C86 22 90 56 50 84Z" fill="#FF5D8F" ${T}/>`),
  again: svg(100, 100, `<path d="M80 50A30 30 0 1 1 68 26" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M60 8L76 28L52 36Z" fill="${INK}"/>`),
  jump: jump(unicornMini),
  clap: svg(100, 100, `<path d="M16 70L34 30C38 22 48 28 45 36L34 78Z" fill="#FBDCC4" ${T}/><path d="M84 70L66 30C62 22 52 28 55 36L66 78Z" fill="#FBDCC4" ${T}/><path d="M50 6V18M30 10L35 18M70 10L65 18" ${T}/>`),
  point: svg(100, 100, `<path d="M8 46H34L40 36H88C96 36 96 48 88 48H58C64 54 60 60 56 60C60 66 56 72 50 72C50 78 46 82 38 82H8Z" fill="#FBDCC4" ${T}/>`),
  run: run(unicornMini),
  stop: svg(100, 100, `<path d="M32 8H68L92 32V68L68 92H32L8 68V32Z" fill="#FF5050" ${T}/><path d="M36 74C28 62 30 52 34 48V34C34 28 41 28 41 34V30C41 24 49 24 49 30V30C49 24 57 24 57 32V36C57 30 64 32 64 38V60C64 72 58 78 50 78Z" fill="#fff"/>`),
}

// 손님이 주문하는 동물. 어떤 색으로도 칠할 수 있다. 눈은 흰자를 그려서 까만 동물도 잘 보인다.
const EYE = (x, y, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${x + 1}" cy="${y + 1}" r="${r * .5}" fill="${INK}"/>`
const light = c => c === '#2B2B33' ? '#fff' : INK
export const ANIMALS = {
  cat: c => svg(100, 100, `<path d="M18 46L14 12C14 8 18 7 21 10L40 24ZM82 46L86 12C86 8 82 7 79 10L60 24Z" fill="${c}" ${T}/><ellipse cx="50" cy="56" rx="38" ry="33" fill="${c}" ${T}/>${EYE(35, 50)}${EYE(65, 50)}<path d="M45 62H55L50 68Z" fill="#FF8FA8" stroke="${light(c)}" stroke-width="2.5" stroke-linejoin="round"/><path d="M39 71C43 78 49 76 50 69C51 76 57 78 61 71" fill="none" stroke="${light(c)}" stroke-width="4.5" stroke-linecap="round"/><path d="M1 56L14 59M2 72L15 69M99 56L86 59M98 72L85 69" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`),
  dog: c => svg(100, 100, `<path d="M24 30C28 14 72 14 76 30V62C76 92 24 92 24 62Z" fill="${c}" ${T}/><path d="M28 24C8 16 4 50 16 62C28 60 32 40 28 24ZM72 24C92 16 96 50 84 62C72 60 68 40 72 24Z" fill="${c}" ${T}/>${EYE(40, 45)}${EYE(60, 45)}<ellipse cx="50" cy="60" rx="8" ry="6" fill="${INK}" stroke="${light(c)}" stroke-width="2.5"/><path d="M44 73C44 86 56 86 56 73Z" fill="#FF8FA8" stroke="${light(c)}" stroke-width="3"/><path d="M38 71C44 76 56 76 62 71" fill="none" stroke="${light(c)}" stroke-width="4.5" stroke-linecap="round"/>`),
  fish: c => svg(100, 100, `<path d="M30 50L8 28C4 26 2 30 4 34L12 50L4 66C2 70 4 74 8 72Z" fill="${c}" ${T}/><path d="M44 30C48 16 62 12 70 16C70 24 68 30 64 34Z" fill="${c}" ${T}/><path d="M22 50C34 24 74 20 94 50C74 80 34 76 22 50Z" fill="${c}" ${T}/>${EYE(74, 45)}<path d="M54 36C60 44 60 56 54 64M40 44C44 48 44 52 40 56" fill="none" stroke="${light(c)}" stroke-width="4.5" stroke-linecap="round"/><path d="M80 60C83 61 86 60 88 58" fill="none" stroke="${light(c)}" stroke-width="4" stroke-linecap="round"/>`),
  bird: c => svg(100, 100, `<path d="M24 62L4 58C2 64 6 72 14 74L28 74Z" fill="${c}" ${T}/><path d="M42 84V96M58 84V96M36 96H46M52 96H62" fill="none" ${T}/><path d="M18 60C18 40 36 42 46 30C52 10 84 12 84 36C86 70 70 86 48 86C30 86 18 76 18 60Z" fill="${c}" ${T}/><path d="M83 30L98 38L82 44Z" fill="#FFC933" ${T}/>${EYE(68, 33)}<path d="M30 56C40 48 56 50 60 58C54 72 36 72 30 56Z" fill="${c}" stroke="${light(c)}" stroke-width="4.5" stroke-linejoin="round"/>`),
}
Object.assign(pic, {
  fish: ANIMALS.fish('#8FD3FF'), bird: ANIMALS.bird('#FFD9A0'),
  sock: svg(100, 100, `<path d="M34 10H68V52C68 60 62 64 54 70L36 86C26 96 8 86 14 72C18 64 34 60 34 48Z" fill="#FF8FB3" ${T}/><path d="M34 24H68" ${T}/><path d="M34 48C42 46 50 52 50 62M16 72C24 72 30 78 30 88" fill="none" ${T}/>`),
  turtle: svg(100, 100, `<path d="M70 56C74 36 96 38 94 54C93 64 82 66 72 66Z" fill="#B8E27A" ${T}/><path d="M22 66L18 80H32L34 68ZM56 68L58 80H72L68 66ZM12 62L4 66L14 68Z" fill="#B8E27A" ${T}/><path d="M10 66C10 12 74 12 76 66Z" fill="#3CC58F" ${T}/><path d="M34 28L30 46L42 56L56 46L52 28M30 46L14 52M56 46L73 52M42 56V66" fill="none" ${T}/>${EYE(85, 49, 5)}`),
  mouthTeeth: svg(100, 100, `<path d="M8 50C24 30 42 32 50 37C58 32 76 30 92 50C76 74 24 74 8 50Z" fill="#E8577F" ${T}/><path d="M20 50C34 42 66 42 80 50C68 60 32 60 20 50Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M22 51H78M36 46V56M50 45V58M64 46V56" stroke="${INK}" stroke-width="2.6"/>`),
  give: svg(100, 100, `<rect x="34" y="8" width="56" height="48" rx="6" fill="#fff" ${T}/><circle cx="62" cy="30" r="11" fill="#FFC933" ${T}/><path d="M4 56H24C34 56 40 62 48 64H66C74 64 74 76 66 76H48M66 70L86 60C94 58 98 66 92 70L66 88C50 94 34 90 24 86H4Z" fill="#FBDCC4" ${T}/>`),
})

// 옆에서 본 입 안. 턱이 내려가고 혀가 바닥에 납작하다.
export const mouthSide = svg(260, 240, `
<path d="M190 14C206 60 200 84 224 112C230 120 222 126 212 126C216 134 212 140 204 142L120 142C96 142 84 120 84 92V14Z" fill="#FBDCC4" ${T}/>
<path d="M204 142C190 130 130 122 104 136L100 196C130 206 170 208 190 198C212 190 206 176 200 170Z" fill="#6A1E3C"/>
<path d="M84 92V228H150C190 228 214 214 210 196C208 186 200 182 200 182" fill="#FBDCC4" ${T}/>
<path d="M100 150C92 176 104 200 134 198C160 196 178 196 190 190C196 184 188 178 176 180C150 184 122 178 116 150Z" fill="#FF8FA8" ${T}/>
<path d="M188 140L198 140L195 154L189 154Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M190 188L200 186L198 174L192 174Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M236 150V190M228 182L236 192L244 182" fill="none" stroke="#E0457B" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`)

// 입술을 붙이고 소리를 코로 내보내는 모습
export const mouthSideM = svg(260, 240, `
<path d="M190 14C206 56 200 78 224 102C231 110 222 116 211 116C222 122 222 132 208 136C221 141 219 153 204 156C210 172 206 190 190 197C168 205 150 208 150 230H84V14Z" fill="#FBDCC4" ${T}/>
<path d="M104 146C124 126 170 124 206 136C190 160 150 172 112 170Z" fill="#6A1E3C"/><path d="M106 152C130 138 168 136 194 142C176 160 144 168 112 166Z" fill="#FF8FA8" ${T}/>
<path d="M178 136H208" fill="none" ${T}/>
<path d="M112 190C96 150 104 96 150 92C178 90 196 96 208 108" fill="none" stroke="#E0457B" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 13"/>
<path d="M226 122L246 136M232 138L247 141L245 126" fill="none" stroke="#E0457B" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`)

// 윗니와 아랫니를 살짝 맞대고 그 사이로 바람을 내보내는 모습
export const mouthSideS = svg(260, 240, `
<path d="M190 14C206 58 200 80 224 106C231 114 222 120 211 121C218 126 214 134 204 136L204 152C214 153 218 161 210 167C214 180 206 194 190 200C168 208 150 211 150 230H84V14Z" fill="#FBDCC4" ${T}/>
<path d="M104 142C124 124 168 124 204 134V154C186 166 146 172 112 168Z" fill="#6A1E3C"/>
<path d="M106 164C112 142 148 148 182 139C187 146 180 156 168 160C146 168 124 170 106 164Z" fill="#FF8FA8" ${T}/>
<path d="M188 130L199 131L197 144L190 144ZM190 158L199 157L197 146L191 146Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M206 145H244M234 137L245 145L234 153" fill="none" stroke="#2F6BFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M212 133L228 128M212 157L228 162" fill="none" stroke="#2F6BFF" stroke-width="5" stroke-linecap="round"/>`)

// 혀끝을 윗니 뒤에 붙였다가 떼는 모습
export const mouthSideT = svg(260, 240, `
<path d="M190 14C206 58 200 80 224 106C231 114 222 120 211 121C218 126 214 132 206 134L203 158C214 160 218 168 210 174C214 186 206 198 190 203C168 210 150 213 150 230H84V14Z" fill="#FBDCC4" ${T}/>
<path d="M104 138C124 122 168 122 204 133V158C186 174 146 180 112 172Z" fill="#6A1E3C"/>
<path d="M106 170C108 148 136 158 158 150C168 146 174 136 184 133C192 134 190 148 182 156C166 172 126 178 106 170Z" fill="#FF8FA8" ${T}/>
<path d="M189 129L200 130L198 146L191 146Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M190 168L199 167L197 157L191 157Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M176 112V92M168 100L176 91L184 100" fill="none" stroke="#E0457B" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M212 150H244M235 142L245 150L235 158" fill="none" stroke="#2F6BFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`)
Object.assign(pic, {
  tiger: svg(100, 100, `<circle cx="22" cy="24" r="13" fill="#FF9F45" ${T}/><circle cx="78" cy="24" r="13" fill="#FF9F45" ${T}/><path d="M50 14C82 14 92 40 88 60C84 82 66 92 50 92C34 92 16 82 12 60C8 40 18 14 50 14Z" fill="#FF9F45" ${T}/><path d="M50 16V32M38 18L41 30M62 18L59 30M13 48L27 50M14 62L27 60M87 48L73 50M86 62L73 60" fill="none" ${T}/><ellipse cx="50" cy="70" rx="20" ry="14" fill="#FFF1DC"/>${EYE(35, 48)}${EYE(65, 48)}<path d="M43 60H57L50 68Z" fill="${INK}"/><path d="M39 72C43 80 49 77 50 70C51 77 57 80 61 72" fill="none" ${T}/>`),
  tail: svg(100, 100, `<path d="M4 60C4 40 24 34 40 42C52 48 52 74 40 92H4Z" fill="#E8B98A" ${T}/><path d="M42 54C62 62 84 50 72 34C64 22 76 8 90 16C100 24 94 34 88 36C98 62 72 82 44 72Z" fill="#8A5A3C" ${T}/><path d="M60 12L54 4M96 50L100 58M56 26L46 22" fill="none" stroke="#E0457B" stroke-width="5" stroke-linecap="round"/>`),
  table: svg(100, 100, `<path d="M20 46L14 90M80 46L86 90M34 46V78M66 46V78" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M20 46L14 90M80 46L86 90M34 46V78M66 46V78" fill="none" stroke="#E8B98A" stroke-width="5" stroke-linecap="round"/><path d="M14 26H86L96 46H4Z" fill="#E8B98A" ${T}/>`),
  mat: svg(100, 100, `<path d="M20 34H80L96 72H4Z" fill="#6E8BFF" ${T}/><path d="M28 44H72L80 62H20Z" fill="#FFC933" ${T}/><path d="M8 72V82M22 72V82M36 72V82M50 72V82M64 72V82M78 72V82M92 72V82" ${T}/>`),
  sat: svg(100, 100, `<path d="M30 54V92M72 54V92M30 8V54M30 68H72" fill="none" stroke="#8A5A3C" stroke-width="8" stroke-linecap="round"/><path d="M26 56H76" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><circle cx="52" cy="17" r="12" fill="#FBDCC4" ${T}/><path d="M42 32H62V54H84V80" fill="none" stroke="${INK}" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/><path d="M44 34H60V53H84V80" fill="none" stroke="#FF5D8F" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>`),
  mouthTip: svg(100, 100, `<path d="M8 50C24 28 42 30 50 35C58 30 76 28 92 50C78 80 22 80 8 50Z" fill="#E8577F" ${T}/><path d="M20 49C34 38 66 38 80 49C70 68 30 68 20 49Z" fill="#6A1E3C"/><path d="M34 62C34 46 66 46 66 62C58 67 42 67 34 62Z" fill="#FF8FA8"/><path d="M22 48C36 38 64 38 78 48L74 53H26Z" fill="#fff" stroke="${INK}" stroke-width="2.6"/><path d="M38 43V52M50 41V52M62 43V52" stroke="${INK}" stroke-width="2.4"/>`),
})

// 기분이 드러나는 얼굴
VISITORS.mattSad = matt.replace(/<path class="lips".*?<\/path>|<path class="lips"[^>]*\/><path d="M104 183[^>]*\/>/, `<path class="lips" d="M104 222C124 190 196 190 216 222" fill="none" ${S}/>`).replace('</svg>', `<path d="M112 152C100 172 104 184 114 184C124 184 126 170 112 152Z" fill="#8FD3FF" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M112 74C130 62 146 60 160 66" fill="none" ${S}/></svg>`)
VISITORS.nickAngry = nick.replace(/<path class="lips"[^>]*\/>/, `<path class="lips" d="M130 232C146 212 174 212 190 232" fill="none" ${S}/>`).replace(/#B8E27A/g, '#FF8A66').replace('</svg>', `<path d="M66 100L138 130M254 100L182 130" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/></svg>`)

export const jar = (fill, open) => svg(140, 170, `
<path d="M24 52H116V142C116 158 104 164 92 164H48C36 164 24 158 24 142Z" fill="#fff" ${S}/><path d="M28 84C50 72 88 98 112 82V142C112 154 102 160 92 160H48C38 160 28 154 28 142Z" fill="${fill}"/><path d="M24 52H116V142C116 158 104 164 92 164H48C36 164 24 158 24 142Z" fill="none" ${S}/>
${open ? `<path d="M20 26L112 8L118 32L26 50Z" fill="${INK}" transform="translate(14 -2) rotate(-12 70 30)"/>` : `<rect x="16" y="28" width="108" height="26" rx="8" fill="${INK}"/>`}`)

export const items = {
  lantern: svg(100, 130, `<path d="M50 0V26" ${T}/><path d="M28 28H72L86 62L72 104H28L14 62Z" fill="#FFC933" ${T}/><path d="M50 28V104M34 108H66" ${T} fill="none"/>`),
  plant: svg(120, 150, `<path d="M60 92C20 84 8 54 14 34C42 36 58 56 60 92C62 52 78 20 108 18C112 50 96 84 60 92Z" fill="#3CC58F" ${T}/><path d="M32 92H88L80 144H40Z" fill="#FF8FB3" ${T}/>`),
  garland: svg(600, 90, `<path d="M0 8C150 60 450 60 600 8" fill="none" ${T}/>` + [['60', 26, '#FF5D8F'], ['150', 40, '#FFC933'], ['245', 46, '#3CC58F'], ['340', 46, '#6E8BFF'], ['435', 39, '#FF5D8F'], ['525', 26, '#FFC933']].map(([x, y, c]) => `<path d="M${+x - 22} ${y}H${+x + 22}L${x} ${y + 40}Z" fill="${c}" ${T}/>`).join('')),
}
Object.assign(items, {
  rainbow: svg(200, 110, [['#FF5D8F', 88], ['#FFC933', 72], ['#3CC58F', 56], ['#6E8BFF', 40]].map(([c, r]) => `<path d="M${100 - r} 104A${r} ${r} 0 0 1 ${100 + r} 104" fill="none" stroke="${c}" stroke-width="17"/>`).join('') + `<path d="M4 104A96 96 0 0 1 196 104M68 104A32 32 0 0 1 132 104" fill="none" ${T}/><path d="M6 106H34M166 106H194" ${T}/>`),
  balloons: svg(110, 160, `<path d="M32 60C34 100 54 110 54 154M78 56C76 100 56 110 54 154M55 84V154" fill="none" ${T}/><ellipse cx="30" cy="36" rx="22" ry="27" fill="#FF8CC6" ${T}/><ellipse cx="80" cy="32" rx="22" ry="27" fill="#8B4DE8" ${T}/><ellipse cx="55" cy="60" rx="22" ry="27" fill="#2EB85C" ${T}/>`),
  shelf: svg(180, 120, `<path d="M6 92H174V106H6Z" fill="#E8B98A" ${T}/><path d="M26 106V116M154 106V116" ${T}/>` + [[18, '#F0364B'], [72, '#2F6BFF'], [126, '#FFC400']].map(([x, c]) => `<rect x="${x}" y="46" width="38" height="46" rx="6" fill="${c}" ${T}/><rect x="${x - 3}" y="34" width="44" height="13" rx="4" fill="${INK}"/>`).join('')),
})
Object.assign(items, {
  hotair: svg(100, 140, `<path d="M34 78L40 104M66 78L60 104" fill="none" ${T}/><path d="M50 6C20 6 8 28 10 46C12 64 30 74 36 82H64C70 74 88 64 90 46C92 28 80 6 50 6Z" fill="#FF8A1F" ${T}/><path d="M50 6C36 22 34 60 42 82H58C66 60 64 22 50 6Z" fill="#fff" ${T}/><path d="M36 104H64L60 130H40Z" fill="#E8B98A" ${T}/>`),
  kite: svg(100, 140, `<path d="M50 6L88 44L50 90L12 44Z" fill="#B8E27A" ${T}/><path d="M50 6V90M12 44H88" fill="none" ${T}/><path d="M50 90C64 102 36 112 50 124C54 128 54 132 52 136" fill="none" ${T}/><path d="M50 104L64 98V112ZM50 104L36 98V112Z" fill="#FF5D8F" ${T}/>`),
  mailbox: svg(100, 150, `<path d="M42 84H58V148H42Z" fill="#E8B98A" ${T}/><path d="M10 84V46C10 12 52 12 52 46V84Z" fill="#F0364B" ${T}/><path d="M31 21H68C82 21 92 32 92 46V84H52V46C52 32 44 21 31 21Z" fill="#F0364B" ${T}/><path d="M20 54H42" ${T}/><path d="M72 52V28H86V38H72" fill="#FFC933" ${T}/>`),
})
Object.assign(items, {
  glasses: svg(120, 90, `<path d="M8 40H26" ${T}/><path d="M66 6L80 28L106 30L88 50L94 78L66 66L38 78L44 50L26 30L52 28Z" fill="#FF8CC6" fill-opacity=".35" stroke="#FF5D8F" stroke-width="9" stroke-linejoin="round"/>`),
  ribbon: svg(120, 80, `<path d="M60 40L14 10C4 8 4 72 14 70ZM60 40L106 10C116 8 116 72 106 70Z" fill="#FFC933" ${T}/><circle cx="60" cy="40" r="15" fill="#FF8A1F" ${T}/>`),
  crown: svg(120, 90, `<path d="M12 80L6 24L36 48L60 10L84 48L114 24L108 80Z" fill="#FFC933" ${T}/><circle cx="60" cy="58" r="8" fill="#F0364B" ${T}/><circle cx="6" cy="20" r="6" fill="#2F6BFF" ${T}/><circle cx="114" cy="20" r="6" fill="#2F6BFF" ${T}/><circle cx="60" cy="8" r="6" fill="#2EB85C" ${T}/>`),
})
export const coin = svg(60, 60, `<circle cx="30" cy="30" r="25" fill="#FFC933" stroke="${INK}" stroke-width="5"/><path d="M30 15L34 25L45 26L37 33L39 44L30 38L21 44L23 33L15 26L26 25Z" fill="#fff"/>`)
export const icon = {
  mic: svg(60, 60, `<rect x="21" y="6" width="18" height="30" rx="9" fill="currentColor"/><path d="M13 28C13 50 47 50 47 28M30 45V54M20 54H40" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>`),
  ear: svg(60, 60, `<path d="M8 24H18L32 12V48L18 36H8Z" fill="currentColor"/><path d="M40 22C45 27 45 33 40 38M47 14C57 24 57 36 47 46" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>`),
  pause: svg(60, 60, `<rect x="14" y="10" width="11" height="40" rx="4" fill="currentColor"/><rect x="35" y="10" width="11" height="40" rx="4" fill="currentColor"/>`),
  undo: svg(60, 60, `<path d="M12 24H38C54 24 54 48 38 48H24M22 12L10 24L22 36" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`),
  trash: svg(60, 60, `<path d="M14 18H46M24 18V10H36V18M18 18L21 50H39L42 18M26 26V42M34 26V42" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
}
export const svgUrl = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)

// 가게에 오는 손님


// 무지개 징검다리
export const rider = svg(200, 270, `<g stroke="${INK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">
  <path d="M52 262C48 196 62 160 100 160C140 160 152 196 148 262Z" fill="#FFC933"/>
  <path d="M62 186C36 176 26 152 24 126" fill="none" stroke-width="30"/><path d="M62 186C36 176 26 152 24 126" fill="none" stroke="#FFC933" stroke-width="13"/>
  <path d="M24 118L12 60" stroke-width="13"/><path d="M12 60C0 42 8 26 4 12C24 22 30 40 18 58Z" fill="#FF5D8F"/><circle cx="24" cy="120" r="13" fill="#FBDCC4"/>
  <path d="M42 92C36 140 52 168 62 160L140 160C152 160 164 130 158 92Z" fill="#6B4A3A"/><path d="M56 84C50 138 72 164 100 164C130 164 150 138 144 84Z" fill="#FBDCC4"/>
  <path d="M38 78C34 30 74 14 104 16C146 18 172 44 162 80C122 66 80 66 38 78Z" fill="#FF5D8F"/><path d="M104 16L110 2"/></g>
  <circle cx="82" cy="110" r="7" fill="${INK}"/><circle cx="122" cy="110" r="7" fill="${INK}"/><path d="M86 132C94 144 110 144 118 132" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><ellipse cx="68" cy="126" rx="9" ry="6" fill="#FF9DB4"/><ellipse cx="136" cy="126" rx="9" ry="6" fill="#FF9DB4"/>`)
export const stone = fill => svg(220, 130, `<path d="M10 44V82C10 106 54 124 110 124S210 106 210 82V44Z" fill="${fill[1]}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><ellipse cx="110" cy="42" rx="100" ry="36" fill="${fill[0]}" stroke="${INK}" stroke-width="8"/>`)
export const flower = svg(60, 60, `<g fill="#FF8CC6" stroke="${INK}" stroke-width="4">${[0, 72, 144, 216, 288].map(a => `<circle cx="30" cy="15" r="11" transform="rotate(${a} 30 30)"/>`).join('')}</g><circle cx="30" cy="30" r="9" fill="#FFC933" stroke="${INK}" stroke-width="4"/>`)

// 가게마다 함께 사는 친구. name은 화면 글에, pic은 그 친구가 나오는 그림 카드에 쓴다.
const rabbitMini = `<path d="M31 80V54Q18 37 36 28Q22 2 35 3Q44 4 45 27H54Q55 0 66 4Q76 9 64 30Q82 43 63 58V80" fill="#fff" ${T}/><circle cx="57" cy="41" r="4" fill="${INK}"/>`
const rabbit = svg(440,460,`
<circle cx="89" cy="376" r="41" ${W}/>
<ellipse cx="218" cy="351" rx="104" ry="91" ${W}/>
<ellipse cx="156" cy="422" rx="55" ry="29" ${W}/><ellipse cx="285" cy="422" rx="55" ry="29" ${W}/>
<path d="M125 359Q116 308 159 311Q209 327 178 364Q150 389 125 359M313 359Q322 308 279 311Q229 327 260 364Q288 389 313 359" ${W}/>
<path d="M127 143C60 24 141 -75 192 118Q220 114 251 118C303 -70 385 15 315 146C415 230 365 326 221 326C60 326 36 213 127 143Z" ${W}/>
<path d="M147 115Q119 24 139 53L167 108M275 108Q319 8 302 75L291 115" fill="#FFB4CD" ${S}/>
<ellipse cx="162" cy="211" rx="13" ry="19" fill="${INK}"/><ellipse cx="282" cy="211" rx="13" ry="19" fill="${INK}"/>
<path d="M207 233Q220 227 233 233L220 244Z" fill="#FB7295" ${S}/>
${line('M220 245Q203 270 187 251M220 245Q234 270 251 251')}
<ellipse cx="130" cy="244" rx="23" ry="12" fill="#FFADBE"/><ellipse cx="311" cy="244" rx="23" ry="12" fill="#FFADBE"/>
<path d="M170 317L219 335L269 317V362L219 343L170 362Z" fill="#FFBB65" ${S}/>`)
export const PETS = {
  rabbit: { id:'rabbit', name:'토끼', shop:'토끼 그림 가게', art:rabbit, pic:{ jump:jump(rabbitMini), run:run(rabbitMini) } },
  unicorn: { id: 'unicorn', name: '유니콘', shop: '유니콘 그림 가게', art: unicorn, pic: {} },
  dragon: { id: 'dragon', name: '드래곤', shop: '드래곤 그림 가게', art: dragon, pic: { jump: jump(dragonMini), run: run(dragonMini) } },
}
Object.assign(items, {
  wand: svg(120, 120, `<path d="M16 108L66 56" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M16 108L66 56" fill="none" stroke="#B48CFF" stroke-width="6" stroke-linecap="round"/><path d="M78 8L88 32L114 34L94 52L100 78L78 64L56 78L62 52L42 34L68 32Z" fill="#FFC933" ${T}/>`),
  flower: svg(100, 100, `${[0, 72, 144, 216, 288].map(r => `<ellipse cx="50" cy="24" rx="17" ry="20" fill="#FF8CC6" ${T} transform="rotate(${r} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="14" fill="#FFC933" ${T}/>`),
  bag: svg(100, 110, `<path d="M28 46C28 4 72 4 72 46" fill="none" ${T}/><path d="M12 40H88L94 102H6Z" fill="#2EC4A6" ${T}/><path d="M50 88C26 70 32 54 42 54C48 54 50 60 50 62C50 60 52 54 58 54C68 54 74 70 50 88Z" fill="#fff" ${T}/>`),
})
const paw = (c, toes) => svg(100, 100, `<path d="M50 48C72 48 82 78 66 84C58 86 56 80 50 80C44 80 42 86 34 84C18 78 28 48 50 48Z" fill="${c}" ${T}/>${toes}`)
Object.assign(pic, {
  paw1: paw('#8A5A3C', [[20, 44, 9], [38, 24, 10], [62, 24, 10], [80, 44, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8A5A3C" ${T}/>`).join('')),
  paw2: svg(100, 100, `<path d="M50 90V44M50 56L18 22M50 56L82 22M50 44V12" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M50 90V44M50 56L18 22M50 56L82 22M50 44V12" fill="none" stroke="#FF8A1F" stroke-width="7" stroke-linecap="round"/>`),
  paw3: svg(100, 100, `<path d="M18 30C18 4 82 4 82 30V70C82 96 18 96 18 70Z" fill="#B9C2D6" ${T}/><path d="M28 78C28 70 40 70 40 80M44 82C44 74 56 74 56 82M60 80C60 70 72 70 72 78" fill="#fff" ${T}/>`),
})

// 발자국의 주인들. 카드와 주문서에서 같은 그림을 쓴다.
ANIMALS.bear = c => svg(100, 100, `
  <g fill="${c}" ${T}><circle cx="21" cy="25" r="15"/><circle cx="79" cy="25" r="15"/>
  <ellipse cx="50" cy="54" rx="40" ry="36"/></g>
  <ellipse cx="50" cy="66" rx="20" ry="15" fill="#FFE4BB"/>
  <g fill="${INK}"><circle cx="33" cy="47" r="4"/><circle cx="67" cy="47" r="4"/><ellipse cx="50" cy="59" rx="8" ry="5"/></g>
  <path d="M50 63V68M40 68Q45 75 50 68Q55 75 60 68" fill="none" ${T}/>`)
ANIMALS.elephant = c => svg(100, 100, `
  <g fill="${c}" ${T}><ellipse cx="22" cy="43" rx="18" ry="29"/><ellipse cx="78" cy="43" rx="18" ry="29"/>
  <path d="M40 70C12 65 15 10 50 10C86 10 86 65 59 70V75Q61 84 72 73L81 81Q49 112 40 77Z"/></g>
  <g fill="${INK}"><circle cx="37" cy="42" r="4"/><circle cx="63" cy="42" r="4"/></g>
  <path d="M42 57H52M42 66H49" fill="none" ${T}/>`)
Object.assign(pic, {
  bear: ANIMALS.bear('#C58A54'), elephant: ANIMALS.elephant('#AABCE4'),
  pink: jar('#FF8CC6', true), purple: jar('#8B4DE8', true),
})
