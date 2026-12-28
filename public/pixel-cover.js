// Blue keep overlooking the road to the red kingdom.
const paintPixelCover = (() => {
  const ink = '#302442'
  const brush = (c) => (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  const road = (y) => 135 + 45 * Math.cos((y - 60) / 13)
  const valley = scenery(240, 135, (c, season) => {
    const p = brush(c)
    const snow = season === 'Winter'
    const fall = season === 'Autumn'
    const [shade, grass, light, needles, tips] = snow
      ? ['#7085b1', '#b1cde3', '#fff1d9', '#356387', '#e1f3ec']
      : fall
        ? ['#964759', '#de7942', '#ffbf55', '#a23839', '#ff9e32']
        : ['#395e58', '#78a451', '#ced862', '#236257', '#75ad52']
    let seed = 37
    const rand = (n) => (seed = (seed * 16807) % 2147483647) % n
    ;['#7765af', '#a96bb2', '#e17ca1', '#ff987c', '#ffc06d', '#ffde91'].forEach(
      (color, i) => p(0, i * 8, 240, 9, color),
    )
    for (let i = 0; i < 45; i++)
      p(rand(240), rand(38), rand(28) + 4, 1 + rand(2), '#ffd7ab66')
    for (let y = -13; y <= 13; y++) {
      const r = Math.round(Math.sqrt(169 - y * y))
      p(149 - r, 26 + y, 2 * r + 1, 1, '#fff6bb')
    }
    for (let x = 0; x < 240; x += 2) {
      const y = 34 + Math.abs(((x + 7) % 54) - 27) * 0.74 + rand(3)
      p(x, y, 2, 36, '#ad6686')
      if (y < 41) p(x, y, 2, 2 + rand(3), '#ffd5b3')
      p(x, 48 + 7 * Math.sin(x / 17) + rand(4), 2, 28, '#684d7e')
    }
    function pine(x, y, h) {
      p(x - 1, y - h, 3, h, ink)
      for (let k = 0; k < 4; k++) {
        for (let j = 0; j < h * 0.34; j++) {
          const w = Math.round(j * 0.55 + k * h * 0.023)
          const top = y - h + Math.floor(k * h * 0.2) + j
          p(x - w, top, w * 2 + 1, 1, ink)
          if (j < h * 0.28) p(x - w, top, w * 2, 1, needles)
          if (j < h * 0.18) p(x, top, w + 1, 1, tips)
        }
      }
    }
    for (let x = 0; x < 245; x += 4) pine(x, 66, 6 + rand(12))
    for (let y = 61; y < 135; y++) {
      p(0, y, 240, 1, grass)
      for (let j = 0; j < 12; j++)
        p(rand(240), y, rand(7) + 1, 1, j % 2 ? shade : light)
      const w = (y - 60) * 0.19 + 2
      p(road(y) - w, y, 2 * w + rand(4), 1, '#ba7659')
      p(road(y) - w + 2, y, 2 * w - 2, 1, '#ffce85')
      p(road(y) + rand(6) - 3, y, 3, 1, '#e9a368')
    }
    for (let i = 0; i < 16; i++)
      pine(218 + rand(25), 65 + rand(34), 15 + rand(23))
    for (let i = 0; i < 9; i++) pine(rand(30), 81 + rand(23), 28 + rand(29))
    function tower(x, y, w, h, red = false) {
      const left = x - Math.floor(w / 2),
        top = y - h
      p(left - 1, top, w + 2, h + 1, ink)
      p(left, top, w, h, '#8e7292')
      p(left + Math.floor(w * 0.32), top, Math.ceil(w * 0.68), h, '#ffd4a1')
      for (let j = 0; j < h; j += 4)
        p(left + rand(w - 3), top + j, 3, 1, '#bb8782')
      p(left - 2, top, w + 4, 4, ink)
      p(left - 1, top, w + 2, 2, '#ffbd72')
      for (let j = 0; j < w; j++) {
        const r = Math.floor(j * 0.62)
        p(x - r - 1, top - w + j, 2 * r + 3, 1, ink)
        p(x - r + 1, top - w + j, 2 * r, 1, red ? '#a32a48' : '#284284')
        p(x, top - w + j, r, 1, red ? '#f55944' : '#468ae4')
        if (j % 4 === 2) p(x + r - 2, top - w + j, 2, 1, '#ffe497')
      }
      for (let j = 6; j < h - 3; j += 10) p(x, top + j, 2, 5, ink)
    }
    tower(199, 63, 10, 17, true)
    tower(190, 65, 7, 11, true)
    tower(208, 65, 7, 11, true)
    p(23, 93, 77, 8, shade)
    tower(57, 86, 26, 39)
    tower(38, 88, 16, 31)
    tower(76, 88, 16, 31)
    p(29, 73, 58, 23, ink)
    p(29, 76, 58, 17, '#bf8790')
    for (let i = 0; i < 7; i++) p(30 + i * 8, 70, 5, 8, '#ffcd94')
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 6; i++)
        p(31 + i * 9 + (j % 2) * 3, 79 + j * 4, 7, 3, '#e3aa8f')
    tower(29, 97, 17, 27)
    tower(87, 97, 17, 27)
    p(48, 75, 19, 20, ink)
    p(51, 72, 13, 5, ink)
    for (let i = 0; i < 4; i++) p(52 + i * 3, 76, 1, 6, '#bb7750')
    for (let j = 0; j < 12; j++) p(49 - j, 95 + j, 23 + j * 5, 1, '#ffce85')
    for (let i = 0; i < 14; i++) {
      const x = rand(240)
      if (x < 40 || x > 195) pine(x, 146, 28 + rand(35))
    }
    pine(5, 140, 66)
    pine(224, 144, 53)
    pine(202, 149, 39)
  })
  return (c, t, night, season) => {
    valley(c, season)
    const p = brush(c)
    for (const [x, y, w] of [
      [57, 21, 18],
      [29, 53, 12],
      [87, 53, 12],
      [199, 36, 10],
    ]) {
      p(x, y - 10, 1, 11, ink)
      p(x - 1, y - 11, 3, 2, '#ffd66a')
      for (let j = 1; j < w; j++) {
        const top = y - 9 + Math.sin(j * 0.45 - t * 5)
        p(x + j, top, 1, 6, x === 199 ? '#db2947' : '#2245a2')
        p(x + j, top, 1, 2, x === 199 ? '#ff8054' : '#68c5ff')
        if (j === 5 || j === 6) p(x + j, top + 2, 1, 2, '#fff594')
      }
    }
    // Follow the bend, disappearing into the distance near the rival keep.
    for (let i = 6; i >= 0; i--) {
      const d = (i * 20 + t * 9) % 140
      const y = d < 38 ? 97 + d * 0.22 : 105 - (d - 38) * 0.4
      const x = d < 38 ? 57 + d : road(y)
      const size = Math.min(1, d / 9, (140 - d) / 28)
      c.save()
      c.translate(Math.round(x), Math.round(y))
      c.scale(size, size)
      c.translate(-Math.round(x), -Math.round(y))
      const step = Math.round(Math.sin(t * 10 + i * 3))
      p(x - 5, y, 10, 2, '#51385699')
      p(x - 2 + step, y - 3, 2, 4, ink)
      p(x + 1 - step, y - 3, 2, 4, ink)
      p(x - 4, y - 12, 8, 10, ink)
      p(x - 3, y - 13, 6, 3, '#aac5e1')
      p(x, y - 13, 4, 2, '#fff5cf')
      p(x + 1, y - 9, 3, 2, '#ffb77e')
      p(x - 5, y - 7, 7, 5, '#2551ab')
      p(x - 4, y - 6, 5, 1, '#77def3')
      p(x + 5, y - 14 + step, 1, 13, ink)
      p(x + 4, y - 16 + step, 3, 3, '#fff8cd')
      c.restore()
    }
    c.globalAlpha = night * 0.58
    p(0, 0, 240, 135, '#10134e')
    c.globalAlpha = 1
    for (const [x, y] of [
      [57, 54],
      [38, 64],
      [76, 64],
      [29, 77],
      [87, 77],
      [199, 53],
    ]) {
      p(x, y, 2, 3, '#ffe68a')
    }
  }
})()
