import day1 from './day1.js'
import day2 from './day2.js'
import day3 from './day3.js'
import day4 from './day4.js'
import day5 from './day5.js'
import day6 from './day6.js'
// 회차 번호 → 수업. 새 회차를 만들면 여기에 한 줄만 더한다.
import day7 from './day7.js'
import day8 from './day8.js'
import day9 from './day9.js'
import day10 from './day10.js'

import { picnic } from './week3.js'

import { exhibition } from './week4.js'

import { adventure } from './month2.js'
const month2 = Object.fromEntries(Array.from({length:20},(_,i)=>[21+i,adventure(21+i)]))
export default { ...month2, 16:exhibition(16),17:exhibition(17),18:exhibition(18),19:exhibition(19),20:exhibition(20), 11:picnic(11),12:picnic(12),13:picnic(13),14:picnic(14),15:picnic(15), 1: day1, 2: day2, 3: day3, 4: day4, 5: day5, 6: day6, 7: day7, 8: day8, 9: day9, 10: day10 }
