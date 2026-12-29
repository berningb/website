// The morning intake bus passes the outer wall.
const paintPrisonCover = (() => {
  const ink = '#201c36'
  const brush = (c) => (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  const grounds = scenery(240, 135, (c, season) => {
    const p = brush(c)
    const winter = season === 'Winter'
    const trim = winter ? '#e6edff' : '#bc8790'
    const grass = winter
      ? '#a9bbdb'
      : season === 'Autumn'
        ? '#bd653d'
        : '#638471'
    let seed = 103
    const rand = (n) => (seed = (seed * 16807) % 2147483647) % n
    ;['#675aab', '#9363ad', '#c86ea0', '#ee8591', '#ffa476', '#ffcc86'].forEach(
      (color, i) => p(0, 9 * i, 240, 10, color),
    )
    for (let i = 0; i < 42; i++)
      p(rand(240), rand(44), 5 + rand(22), 1 + rand(2), '#ffd79955')
    for (let y = -15; y <= 15; y++) {
      const r = Math.round(Math.sqrt(225 - y * y))
      p(155 - r, 26 + y, 2 * r + 1, 1, '#fff1af')
    }
    for (let x = 0; x < 240; x += 2) {
      const y = 31 + Math.sin(x / 19) * 7 + Math.sin(x / 8) * 3 + rand(3)
      p(x, y, 2, 40, '#895384')
      p(x, 42 + Math.sin(x / 14) * 5 + rand(4), 2, 35, '#544771')
    }
    p(0, 74, 240, 61, grass)
    for (let i = 0; i < 200; i++)
      p(rand(240), 83 + rand(52), 1 + rand(5), 1, '#34345144')
    // Cell block and lit barred windows.
    p(59, 37, 120, 44, ink)
    p(61, 40, 116, 40, '#864b55')
    for (let y = 42; y < 78; y += 4)
      for (let x = 62; x < 172; x += 9)
        p(x + (y % 8), y, 8, 3, rand(2) ? '#a85c55' : '#b76756')
    for (let x = 65; x < 173; x += 14) {
      for (let y of [44, 59]) {
        p(x, y, 10, 11, ink)
        for (let k = 1; k < 9; k += 3)
          p(x + k, y + 2, 2, 7, rand(3) ? '#ffb65d' : '#7a788f')
        p(x - 1, y + 10, 12, 1, '#d98668')
      }
    }
    p(56, 35, 126, 5, ink)
    p(56, 35, 126, 2, trim)
    for (const x of [71, 89, 161]) {
      p(x, 28, 10, 7, ink)
      p(x, 29, 8, 4, '#625577')
      p(x - 1, 27, 12, 2, trim)
    }
    p(0, 68, 240, 22, ink)
    for (let x = 0; x < 240; x += 16) {
      p(x, 70, 15, 17, '#665d7d')
      p(x, 70, 2, 17, '#817791')
      p(x, 83, 15, 4, '#4a4666')
      p(x, 58, 2, 11, ink)
      for (let j = 0; j < 16; j++)
        p(x + j, 61 + Math.sin(j * 0.8) * 2, 1, 2, ink)
    }
    p(0, 67, 240, 2, trim)
    for (const x of [31, 209]) {
      p(x - 10, 34, 21, 58, ink)
      p(x - 8, 40, 17, 49, '#595478')
      p(x - 8, 41, 7, 46, '#897894')
      for (let j = 0; j < 4; j++) p(x - 6, 48 + j * 10, 4, 6, ink)
      p(x - 15, 20, 31, 20, ink)
      p(x - 12, 23, 25, 11, '#ffc66c')
      p(x - 11, 24, 23, 4, '#fff5bb')
      for (let j = -7; j < 10; j += 8) p(x + j, 22, 2, 13, ink)
      p(x - 18, 36, 37, 5, ink)
      p(x - 17, 37, 35, 2, trim)
      p(x - 17, 17, 35, 5, ink)
      p(x - 15, 16, 31, 2, trim)
      p(x, 6, 1, 10, ink)
      p(x - 1, 5, 3, 3, '#ff5e57')
    }
    p(91, 60, 58, 31, ink)
    p(94, 62, 52, 6, '#aa8385')
    for (let x = 100; x < 144; x += 4) p(x, 69, 2, 21, '#79738a')
    p(119, 69, 3, 22, '#b0acb8')
    p(99, 78, 42, 2, '#544d68')
    for (let y = 0; y < 16; y++) p(99 - y, 90 + y, 42 + y * 2, 1, '#897886')
    p(0, 103, 240, 24, '#36334e')
    p(0, 104, 240, 2, trim)
    for (let x = 0; x < 240; x += 21) p(x, 117, 12, 2, '#dfb779')
    p(0, 125, 240, 2, trim)
  })
  return (c, t, night, season) => {
    grounds(c, season)
    const p = brush(c)
    c.globalAlpha = night * 0.55
    p(0, 0, 240, 135, '#091143')
    c.globalAlpha = 1
    for (const sign of [-1, 1]) {
      const x = 120 + 89 * sign
      const target = 120 + sign * (28 + 30 * Math.sin(t * 0.86 + sign))
      for (let y = 0; y < 59; y++) {
        const r = 1 + Math.floor(y * 0.27)
        p(x + ((target - x) * y) / 59 - r, 36 + y, r * 2, 1, '#fff4af40')
      }
      p(target - 16, 94, 32, 2, '#fff2bb88')
      p(x - 2, 35, 5, 3, '#fffbd0')
      p(x - 1, 5, 3, 2, Math.sin(t * 4) > 0 ? '#fff598' : '#ff424d')
      p(114 + sign * 23, 64, 12, 2, '#ffbd59')
    }
    const x = Math.floor((t * 24 + 94) % 312) - 67
    p(x - 2, 115, 67, 5, '#17152a')
    p(x, 91, 56, 24, ink)
    p(x + 1, 93, 54, 20, '#ffa62d')
    p(x + 3, 91, 49, 2, '#fff097')
    p(x + 54, 101, 10, 14, ink)
    p(x + 54, 102, 9, 10, '#e97a26')
    p(x + 1, 105, 61, 2, ink)
    for (let j = 0; j < 6; j++) {
      p(x + 3 + j * 7, 95, 6, 8, ink)
      p(x + 4 + j * 7, 96, 4, 5, '#495077')
      p(x + 4 + j * 7, 96, 4, 1, '#9bcbdb')
    }
    p(x + 46, 95, 9, 18, ink)
    p(x + 47, 96, 6, 6, '#6d9bbb')
    p(x + 62, 108, 3, 3, '#fff5a1')
    for (const wheel of [12, 51]) {
      p(x + wheel - 5, 111, 10, 7, ink)
      p(x + wheel - 3, 109, 6, 11, ink)
      p(x + wheel - 2, 112, 4, 5, '#9891a3')
      p(x + wheel, 113, 1, 2, ink)
    }
  }
})()
