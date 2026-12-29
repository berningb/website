// The first homestead, between the pine woods and a bend in the river.
const paintColonyCover = (() => {
  const ink = '#302039'
  const brush = (c) => (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  const river = (y) => 49 + 18 * Math.sin(y / 22)
  const farm = scenery(240, 135, (c, season) => {
    const p = brush(c)
    const snow = season === 'Winter',
      fall = season === 'Autumn'
    const [land, shade, leaf, tip] = snow
      ? ['#cedbe5', '#879abe', '#355779', '#fff2dc']
      : fall
        ? ['#e29a54', '#aa5650', '#a84438', '#ffb332']
        : ['#91b765', '#547766', '#2b685e', '#abce55']
    let seed = 89
    const rand = (n) => (seed = (seed * 16807) % 2147483647) % n
    p(0, 0, 240, 135, land)
    for (let i = 0; i < 580; i++)
      p(rand(240), rand(135), rand(5) + 1, 1, shade + '77')
    for (let y = 0; y < 135; y++) {
      const x = river(y)
      p(x - 18, y, 36, 1, shade)
      p(x - 15, y, 31, 1, '#395484')
      p(x - 14, y, 27, 1, '#408bb3')
      p(x - 11 + rand(3), y, 19, 1, '#59c1cc')
      if (y % 3 === 0) p(x - 13 + rand(22), y, 5, 1, '#a0ebe1')
      p(129 + Math.sin(y / 16) * 5, y, 16 + rand(4), 1, '#d39a69')
    }
    function tree(x, y, h) {
      p(x - 6, y - 1, 15, 3, shade)
      p(x - 2, y - h, 5, h, ink)
      p(x, y - 7, 2, 7, '#ab5a3b')
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < h * 0.43; j++) {
          const r = Math.floor(j * 0.55 + k * 1.5)
          const v = y - h + Math.floor(k * h * 0.22) + j
          p(x - r - 1, v, r * 2 + 3, 1, ink)
          if (j < h * 0.36) p(x - r, v, r * 2 + 1, 1, leaf)
          if (j < h * 0.26) p(x - r, v, r + 1, 1, tip)
        }
      }
    }
    for (let y = 0; y < 46; y += 14)
      for (let x = 0; x < 252; x += 13) {
        if (Math.abs(x - river(y)) > 15) tree(x, y + rand(9), 23 + rand(20))
      }
    for (let y = 47; y < 140; y += 17) {
      tree(224 + rand(16), y, 28 + rand(20))
      tree(rand(12), y, 18 + rand(15))
    }
    for (let x = 0; x < 230; x++)
      p(x, 86 + Math.sin(x / 16) * 3, 1, 12 + rand(4), '#e2ac74')
    p(4, 79, 65, 21, ink)
    for (let x = 5; x < 68; x += 5) {
      p(x, 80, 4, 18, '#a65442')
      p(x, 81, 3, 15, '#eea65c')
    }
    for (const y of [78, 94]) {
      p(3, y, 68, 4, ink)
      p(3, y, 68, 1, '#ffd286')
      for (let x = 3; x <= 68; x += 16) {
        p(x, y - 4, 5, 10, ink)
        p(x + 1, y - 3, 3, 2, '#ffd892')
      }
    }
    // Planted rows and split-rail fence.
    p(158, 48, 55, 35, '#704043')
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 7; i++) {
        const x = 162 + i * 7,
          y = 52 + j * 8
        p(x - 2, y + 2, 7, 3, '#a45d44')
        p(x - 1, y, 4, 4, snow ? '#abb5ce' : '#ee7035')
        p(x - 2, y - 2, 6, 3, snow ? '#fff3e1' : '#669733')
        p(x, y - 4, 2, 4, snow ? '#e7ecff' : '#e4df47')
      }
    for (const y of [46, 82]) {
      p(155, y, 61, 4, ink)
      p(155, y, 61, 1, '#ffbf6d')
      for (let x = 155; x < 218; x += 12) {
        p(x, y - 4, 4, 10, ink)
        p(x, y - 4, 3, 8, '#bd754f')
        p(x, y - 4, 3, 2, '#ffdf99')
      }
    }
    p(83, 74, 70, 7, shade)
    p(80, 41, 69, 37, ink)
    for (let y = 45; y < 75; y += 5) {
      p(82, y, 65, 4, '#b5573a')
      p(82, y, 65, 1, '#ed9151')
    }
    for (const x of [82, 110, 130, 144]) p(x, 51, 3, 26, '#603342')
    p(113, 58, 17, 20, ink)
    p(115, 60, 13, 17, '#70333a')
    p(124, 68, 2, 2, '#ffcb5e')
    for (let j = 0; j < 26; j++) {
      const x = 88 - Math.floor(j / 2),
        y = 27 + j
      p(x - 2, y, 57 + 2 * Math.floor(j / 2), 4, ink)
      p(
        x,
        y,
        53 + 2 * Math.floor(j / 2),
        1,
        snow && j < 17
          ? '#fdf0df'
          : ['#9f3839', '#df5740', '#f9834c', '#cb4237'][j % 4],
      )
      if (j % 4 === 1)
        for (let u = x + (j % 8); u < 141 + j / 2; u += 9)
          p(u, y, 1, 2, snow && j < 17 ? '#d2c8da' : '#983446')
    }
    p(96, 17, 11, 20, ink)
    p(98, 18, 7, 17, '#925457')
    p(95, 17, 13, 4, ink)
    p(96, 17, 11, 2, '#ffbd83')
    for (let x = 64; x < 243; x += 17) tree(x, 137 + rand(12), 26 + rand(22))
  })
  return (c, t, night, season) => {
    farm(c, season)
    const p = brush(c)
    for (let i = 0; i < 7; i++) {
      const a = (i + t * 3) % 7
      p(99 + a * 1.8, 15 - a * 3, 4 + Math.floor(a), 3, '#fff3dcaa')
    }
    for (let i = 0; i < 12; i++) {
      const y = (i * 13 + t * 9) % 135
      if (y < 76 || y > 102)
        p(river(y) + Math.sin(i * 5) * 9, y, 4, 1, '#c8fff7')
    }
    for (const [x, coat, phase] of [
      [77, '#39688b', 0],
      [160, '#c04a46', 2],
    ]) {
      const u = x + Math.round(19 * Math.sin(t + phase)),
        v = 94 + Math.round(Math.sin(u / 16) * 3)
      const step = Math.round(Math.sin(t * 9 + phase))
      c.save()
      if (Math.cos(t + phase) < 0) {
        c.translate(2 * u, 0)
        c.scale(-1, 1)
      }
      p(u - 5, v, 13, 2, '#75404d88')
      p(u - 3 + step, v - 3, 3, 4, ink)
      p(u + 2 - step, v - 3, 3, 4, ink)
      p(u - 4, v - 10, 9, 8, ink)
      p(u - 3, v - 9, 7, 6, coat)
      p(u - 4, v - 15, 9, 7, ink)
      p(u - 2, v - 13, 6, 4, '#ffcb89')
      p(u + 2, v - 12, 1, 2, ink)
      p(u - 5, v - 16, 10, 4, '#713d37')
      p(u + 3, v - 7, 7, 5, '#8a4838')
      p(u + 3, v - 7, 7, 1, '#ffce71')
      c.restore()
    }
    c.globalAlpha = night * 0.55
    p(0, 0, 240, 135, '#101441')
    c.globalAlpha = 1
    for (const x of [91, 132]) {
      p(x, 59, 11, 12, ink)
      for (const dx of [1, 6])
        for (const dy of [1, 6])
          p(x + dx, 59 + dy, 4, 4, dy === 1 ? '#fff0ac' : '#ffab46')
    }
  }
})()
