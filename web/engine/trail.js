export const SPOTS = [[15, 71], [32, 60], [48, 70], [64, 59], [80, 68]]
export const weekOf = n => Math.floor((n - 1) / SPOTS.length) + 1
export const firstOf = week => (week - 1) * SPOTS.length + 1
export const spotOf = n => SPOTS[n - firstOf(weekOf(n))]
