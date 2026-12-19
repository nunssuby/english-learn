// 무슨 말을 했는지만 본다. 발음을 평가하지 않는다.
// say: 영어 답, near: 인식기가 자주 잘못 적는 말, sound: 한글로 적힌 영어, ko: 한국어 뜻
export const WORDS = {
  rat: { say: ['rat'], near: [], sound: ['랫'], ko: ['쥐'], whole: true },
  log: { say: ['log'], near: [], sound: ['로그'], ko: ['통나무'], whole: true },
  kid: { say: ['kid'], near: [], sound: ['키드'], ko: ['아이'], whole: true },
  jam: { say: ['jam'], near: [], sound: [], ko: ['잼'], whole: true },
  van: { say: ['van'], near: [], sound: ['밴'], ko: ['승합차'], whole: true },
  vet: { say: ['vet'], near: [], sound: ['벳'], ko: ['수의사'], whole: true },
  web: { say: ['web'], near: [], sound: ['웹'], ko: ['거미줄'], whole: true },
  yam: { say: ['yam'], near: [], sound: [], ko: ['얌'], whole: true },
  zip: { say: ['zip'], near: [], sound: ['집'], ko: ['지퍼'], whole: true },
  lip: { say: ['lip'], near: [], sound: ['립'], ko: ['입술'], whole: true },
  fox: { say: ['fox'], near: [], sound: ['폭스'], ko: ['여우'], whole: true },
  box: { say: ['box'], near: [], sound: ['박스'], ko: ['상자'], whole: true },
  six: { say: ['six'], near: ['6'], sound: ['식스'], ko: ['여섯'], whole: true },
  quiz: { say: ['quiz'], near: [], sound: [], ko: ['퀴즈'], whole: true },
  leg: { say: ['leg'], near: [], sound: ['레그'], ko: ['다리'], whole: true },
  net: { say: ['net'], near: [], sound: ['넷'], ko: ['그물'], whole: true },
  queen: { say: ['queen'], near: [], sound: ['퀸'], ko: ['여왕'], whole: true },
  king: { say: ['king'], near: [], sound: ['킹'], ko: ['왕'], whole: true },
  zebra: { say: ['zebra'], near: [], sound: ['지브라'], ko: ['얼룩말'], whole: true },
  umbrella: { say: ['umbrella'], near: [], sound: ['엄브렐라'], ko: ['우산'], whole: true },
  sun: { say: ['sun'], near: [], sound: ['썬'], ko: ['해'], whole: true },
  bus: { say: ['bus'], near: [], sound: [], ko: ['버스'], whole: true },
  bed: { say: ['bed'], near: [], sound: ['베드'], ko: ['침대'], whole: true },
  hat: { say: ['hat'], near: [], sound: ['햇'], ko: ['모자'], whole: true },
  cup: { say: ['cup'], near: [], sound: [], ko: ['컵'], whole: true },
  bag: { say: ['bag'], near: [], sound: ['백'], ko: ['가방'], whole: true },
  dress: { say: ['dress'], near: [], sound: ['드레스'], ko: ['원피스'], whole: true },
  shirt: { say: ['shirt'], near: [], sound: [], ko: ['셔츠'], whole: true },
  shoes: { say: ['shoes'], near: [], sound: ['슈즈'], ko: ['신발'], whole: true },
  park: { say: ['park'], near: [], sound: ['파크'], ko: ['공원'], whole: true },
  house: { say: ['house'], near: [], sound: ['하우스'], ko: ['집'], whole: true },
  school: { say: ['school'], near: [], sound: ['스쿨'], ko: ['학교'], whole: true },
  apple: { say: ['apple'], near: [], sound: ['애플'], ko: ['사과'], whole: true },
  banana: { say: ['banana'], near: [], sound: ['버내너'], ko: ['바나나'], whole: true },
  milk: { say: ['milk'], near: [], sound: ['밀크'], ko: ['우유'], whole: true },
  juice: { say: ['juice'], near: [], sound: ['쥬스'], ko: ['주스'], whole: true },
  dad: { say: ['dad'], near: [], sound: ['대드'], ko: ['아빠'], whole: true },
  mom: { say: ['mom'], near: [], sound: ['맘'], ko: ['엄마'], whole: true },
  baby: { say: ['baby'], near: [], sound: ['베이비'], ko: ['아기'], whole: true },
  nose: { say: ['nose'], near: [], sound: ['노즈'], ko: ['코'], whole: true },
  head: { say: ['head'], near: [], sound: ['헤드'], ko: ['머리'], whole: true },
  ears: { say: ['ears'], near: [], sound: ['이어즈'], ko: ['귀'], whole: true },
  pot: { say: ['pot'], near: [], sound: ['팟'], ko: ['냄비'], whole: true },
  dot: { say: ['dot'], near: [], sound: ['닷'], ko: ['점'], whole: true },
  cap: { say: ['cap'], near: [], sound: ['캡'], ko: ['모자'], whole: true },
  pig: { say: ['pig'], near: [], sound: ['피그'], ko: ['돼지'], whole: true },

  fan: { say: ['fan'], near: [], sound: ['팬'], ko: ['부채'], whole: true },
  sit: { say: ['sit'], near: [], sound: ['싯'], ko: ['앉다'], whole: true },
  pat: { say: ['pat'], near: [], sound: ['팻'], ko: ['고양이'], whole: true },
  small: { say: ['small'], near: [], sound: ['스몰'], ko: ['작은'], whole: true },
  big: { say: ['big'], near: [], sound: ['빅'], ko: ['큰'], whole: true },
  five: { say: ['five'], near: ['5'], sound: ['파이브'], ko: ['다섯'], whole: true },
  four: { say: ['four'], near: ['4'], sound: ['포'], ko: ['넷'], whole: true },
  three: { say: ['three'], near: ['3'], sound: ['쓰리'], ko: ['셋'], whole: true },
  two: { say: ['two'], near: ['2'], sound: ['투'], ko: ['둘'], whole: true },
  one: { say: ['one'], near: ['1'], sound: ['원'], ko: ['하나'], whole: true },
  red: { say: ['red'], near: ['read', 'led', 'rad', 'wred', 'lady', 'ready', 'let', 'late', 'led it', 'roll'], sound: ['레드', '롤', '래드', '레디', '레티', '렛'], ko: ['빨강', '빨간', '빨갛'] },
  blue: { say: ['blue'], near: ['blew', 'bloo', 'brew', 'blu', 'clue', 'glue', 'flu', 'flew', 'bleu'], sound: ['블루', '불루', '클루', '글루', '플루'], ko: ['파랑', '파란', '파랗'] },
  yellow: { say: ['yellow'], near: ['yello', 'yelo', 'yell'], sound: ['옐로', '엘로우', '옐루'], ko: ['노랑', '노란', '노랗'] },
  hello: { say: ['hello', 'hi', 'hey'], near: ['halo', 'hallo', 'hullo', 'hell out', 'hell oh'], sound: ['헬', '할로', '하이'], ko: ['안녕'] },
  bye: { say: ['bye', 'goodbye', 'good bye', 'bye bye', 'see you'], near: ['by', 'buy', 'goodby'], sound: ['바이', '굿바이', '빠이'], ko: ['안녕', '잘 가', '잘가'] },
  yes: { say: ['yes', 'yeah', 'yep'], near: ['yas', 'yet', 'yess'], sound: ['예스', '옛스', '예쓰'], ko: ['네', '응', '맞아', '맞아요', '예'] },
  no: { say: ['no', 'nope'], near: ['know', 'noh', 'nah', 'now'], sound: ['노', '노우', '노노'], ko: ['아니', '아니요', '아니야', '아뇨'], whole: true },
  jump: { say: ['jump'], near: ['chump', 'jumped', 'john', 'jan', 'jumps', 'zump'], sound: ['점프', '쩜프'], ko: ['뛰어', '폴짝'] },
  clap: { say: ['clap'], near: ['crap', 'club', 'clip', 'crab', 'clamp', 'claps', 'flap', 'click', 'cleb', 'klaf', 'claf'], sound: ['클랩', '클램', '크랩', '클렙', '클릭'], ko: ['박수', '손뼉'] },
  point: { say: ['point'], near: ['pointed', 'points', 'coint', 'boint'], sound: ['포인트'], ko: ['가리켜', '가리키'] },
  run: { say: ['run'], near: ['ran', 'lun', 'running', 'run run'], sound: ['런', '뤈'], ko: ['달려', '뛰어가', '달리'] },
  stop: { say: ['stop'], near: ['stopped', 'stap', 'top', 'step', 'stab'], sound: ['스톱', '스탑', '스땁', '스텝', '스톡'], ko: ['멈춰', '그만', '멈추'] },
  name: { pattern: /\b(i'?m|i am|my name is|my name's|aim)\s+\S/i, koPattern: /(아임|아이엠|마이 ?네임)\s*\S/, anyKorean: true },
  green: { say: ['green'], near: ['grin', 'clean', 'grain', 'queen', 'glean', 'greene', 'greeen', 'gleen', 'krin'], sound: ['그린', '그륀', '구린', '클린', '글린'], ko: ['초록', '녹색'] },
  pink: { say: ['pink'], near: ['ping', 'pinky', 'pic', 'fink', 'pinks', 'pin'], sound: ['핑크', '핀크', '삥크'], ko: ['분홍'] },
  purple: { say: ['purple'], near: ['purpose', 'people', 'pupil', 'purpo', 'pebble', 'papal', 'perple', 'papa', 'papo', 'puffle', 'pople'], sound: ['퍼플', '퍼풀', '파플', '퍼퍼', '펄플', '버플', '퍼블'], ko: ['보라'] },
  cat: { say: ['cat', 'cats'], near: ['cut', 'kat', 'cad', 'ket', 'kit', 'catch', 'ked'], sound: ['캣', '켓', '캐트', '캐츠', '케트', '캩'], ko: ['고양이', '야옹'] },
  like: { pattern: /\b(i|i'm|eye|ai|and i)\s+(like|likes|liked|love|lie|lied|light|life|lake|lack|lay|right|ride|white)\s+\S/i, koPattern: /(아이|아일|알|나는|난)\s*(라이크|라잌|라익|라이|러브)\s*\S/, anyKorean: true, hint: ['I like cats', 'I like blue', 'I like milk'] },
  black: { say: ['black'], near: ['blank', 'block', 'bleck', 'plaque', 'back', 'lack', 'blackie', 'brack', 'flack'], sound: ['블랙', '블렉', '블락', '브랙', '플랙', '블럭'], ko: ['검정', '검은', '까만', '까망', '깜장'] },
  white: { say: ['white'], near: ['wight', 'wide', 'why', 'quite', 'while', 'wait', 'whites', 'wyatt'], sound: ['화이트', '와이트', '와잇', '화잇', '하이트'], ko: ['하양', '하얀', '하얗', '흰'] },
  orange: { say: ['orange'], near: ['oranges', 'arrange', 'orenji', 'origin', 'orinji'], sound: ['오렌지', '오린지', '어린지', '오랜지'], ko: ['주황'] },
  dog: { say: ['dog', 'dogs'], near: ['dock', 'doc', 'duck', 'doug', 'doggy', 'doggie', 'dug'], sound: ['도그', '독', '더그', '도기', '덕'], ko: ['강아지', '멍멍', '개'] },
  fish: { say: ['fish'], near: ['fishes', 'fist', 'fishy', 'dish', 'pish', 'phish', 'wish', 'fission'], sound: ['피시', '피쉬', '휘시', '휘쉬', '핏시'], ko: ['물고기', '생선'] },
  bird: { say: ['bird', 'birds'], near: ['bud', 'bad', 'board', 'burt', 'bert', 'birth', 'beard', 'burd', 'birdie', 'bored'], sound: ['버드', '벌드', '버어드', '보드'], ko: ['새', '새요', '새예요', '참새'], koWhole: true },
  here: { say: ['here you are', 'here you go', 'here it is'], near: ['here you', 'hear you', 'he you are', 'here we are', 'here', 'hear', 'hero', 'here your', 'he are you'], sound: ['히어', '히얼', '히유', '히 유', '이어 유', '희어'], ko: ['여기'] },
  thanks: { say: ['thank you', 'thanks'], near: ['sank you', 'tank you', 'thank', 'think you', 'sang you', 'thankyou', 'thank u', 'send you'], sound: ['땡큐', '생큐', '쌩큐', '탱큐', '땡 큐', '댕큐', '땡뀨', '쌩유'], ko: ['고마', '고맙', '감사'] },
  happy: { say: ['happy'], near: ['happier', 'heavy', 'happen', 'abby', 'hobby', 'harpy', 'hoppy', 'habit'], sound: ['해피', '헤피', '햅피', '하피'], ko: ['행복', '기분 좋', '좋아', '기뻐', '신나'] },
  sad: { say: ['sad'], near: ['said', 'set', 'sat', 'side', 'sed', 'sadder', 'sand', 'saad', 'sid'], sound: ['새드', '세드', '쌔드', '샛', '싸드'], ko: ['슬퍼', '슬프', '슬픔', '속상'] },
  angry: { say: ['angry'], near: ['hungry', 'anger', 'andrew', 'angrily', 'ankry', 'agree', 'angie', 'hungary'], sound: ['앵그리', '앙그리', '앵글이', '앵거리', '엥그리'], ko: ['화나', '화났', '화가', '짜증'] },
  brown: { say: ['brown'], near: ['brow', 'browned', 'brawn', 'braun', 'crown', 'round', 'bron', 'blown', 'browns'], sound: ['브라운', '브라온', '부라운', '블라운'], ko: ['갈색', '고동', '밤색'] },
  mat: { say: ['mat'], near: ['matt', 'met', 'mad', 'map', 'mate', 'math', 'mac', 'mats', 'max', 'man', 'mutt'], sound: ['매트', '맷', '메트', '맽', '멧', '맫'], ko: ['깔개', '돗자리'] },
  sat: { say: ['sat'], near: ['set', 'said', 'sad', 'sap', 'sats', 'sack', 'sacked', 'sant', 'sab', 'zat'], sound: ['샛', '새트', '셋', '세트', '쌧', '샡'], ko: ['앉'] },
  sam: { say: ['sam'], near: ['some', 'sum', 'psalm', 'same', 'sang', 'salmon', 'sham', 'samm', 'sams', 'son', 'sand', 'psalms', 'them'], sound: ['샘', '쌤', '셈', '쌈', '세앰', '새앰'], ko: ['곰'] },
  bear: { say: ['bear', 'bears'], near: ['bare', 'beer'], sound: ['베어', '베얼', '베아'], ko: ['곰', '곰이야', '곰이에요', '곰돌이'] },
  elephant: { say: ['elephant', 'elephants'], near: ['elefant', 'eleven t'], sound: ['엘리펀', '엘러펀', '엘레펀', '엘리판'], ko: ['코끼리'] },
  browndog: { all: ['brown', 'dog'], say: ['a brown dog'] },
  // 색깔과 동물을 둘 다 말하면 된다. 순서가 바뀌어도 알아듣고, 손님이 바른 말로 다시 들려준다.
  greenfish: { all: ['green', 'fish'], say: ['a green fish'] },
  order: { order: true, say: ['a red cat, please', 'a blue dog, please', 'a yellow fish, please', 'a black bird, please', 'a pink cat, please'] },
  any: { any: true },
}

const clean = s => (s || '').toLowerCase().normalize('NFC').replace(/[’`]/g, "'").replace(/[^0-9a-z가-힣' ]+/g, ' ').replace(/\s+/g, ' ').trim()
const has = (text, phrase) => (' ' + text + ' ').includes(' ' + phrase + ' ')

export function judge(spec, { en = '', ko = '' }) {
  const e = clean(en), k = clean(ko)
  if (!e && !k) return 'unclear'
  if (spec.order) { const o = readOrder({ en, ko }); return o.color && o.animal ? 'yes' : 'unclear' }
  if (spec.all) { const got = spec.all.map(w => judge(WORDS[w], { en, ko })); return got.every(x => x === 'yes') ? 'yes' : got.every(x => x !== 'unclear') ? 'korean' : 'unclear' }
  if (spec.any) return 'yes'
  if (spec.pattern) {
    if (spec.pattern.test(e) || spec.koPattern.test(k)) return 'yes'
    return /[가-힣]/.test(k) || e ? 'korean' : 'unclear'
  }
  if ([...spec.say, ...spec.near].some(w => has(e, w) || has(k, w))) return 'yes'
  const words = k.split(' ')
  if (spec.sound.some(w => spec.whole ? words.includes(w) : words.some(x => x.startsWith(w)))) return 'yes'
  if (spec.ko.some(w => w.length === 1 || spec.whole || spec.koWhole ? words.includes(w) : k.includes(w))) return 'korean'
  return 'unclear'
}

// 여러 말 중 무엇을 말했는지 찾는다. 유니콘에게 시킬 때 쓴다.
export const findWord = (keys, heard) => keys.find(w => judge(WORDS[w], heard) === 'yes') || null

// 주문에서 색깔과 동물을 찾는다. 하나만 들려도 그것은 알려 준다.
export const ORDER = { colors: ['red', 'blue', 'yellow', 'green', 'pink', 'purple', 'black', 'white', 'orange'], animals: ['cat', 'dog', 'fish', 'bird'] }
// 똑같이 말한 낱말을 먼저 찾고, 없을 때만 비슷한 말에서 찾는다.
const pick = (keys, heard) => keys.find(w => judge({ ...WORDS[w], near: [] }, heard) === 'yes') || findWord(keys, heard)
export const readOrder = heard => ({ color: pick(ORDER.colors, heard), animal: pick(ORDER.animals, heard) })
