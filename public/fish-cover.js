// Lily Lane, viewed from above. Map coordinates are the campaign's five
// nests and the bends between them, projected into the 240 x 135 card.
const paintFishCover = (() => {
  const nests = [
    [34, 87, 20],
    [77, 98, 5],
    [120, 63, 8],
    [163, 28, 5],
    [206, 39, 10],
  ]
  const channel = [
    [32, 89],
    [58, 94],
    [74, 93],
    [91, 85],
    [120, 67],
    [150, 47],
    [167, 40],
    [183, 37],
    [208, 40],
  ]
  const orange = ['#83362f', '#df5026', '#ff883b', '#ffcf78']
  const purple = ['#43256e', '#7143ad', '#a269e0', '#e2adff']
  const cream = ['#815642', '#be8d69', '#eed3a2', '#fff6d6']
  function tools(c) {
    const rect = (x, y, w, h, color) => {
      c.fillStyle = color
      c.fillRect(Math.round(x), Math.round(y), w, h)
    }
    function oval(x, y, rx, ry, color) {
      for (let j = -ry; j <= ry; j++) {
        const span = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.25)) ** 2))
        rect(x - span, y + j, span * 2 + 1, 1, color)
      }
    }
    return { rect, oval }
  }

  const ground = scenery(240, 135, (c, season) => {
    const { rect, oval } = tools(c)
    let seed = 645
    const random = () =>
      (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
    const snow = season === 'Winter'
    const fall = season === 'Autumn'
    const land = snow
      ? ['#94b4cb', '#b0d3df', '#d6e8e8', '#edf3e5']
      : fall
        ? ['#997044', '#b48639', '#cf9f44', '#e7bb58']
        : ['#508843', '#78a53e', '#93bc46', '#b3ce53']
    const petals = snow
      ? ['#526f99', '#88aacd', '#cae6ef', '#fff9ee']
      : fall
        ? ['#8d3944', '#c45036', '#ff8237', '#ffce67']
        : ['#a34e69', '#de7378', '#ff9995', '#ffd2af']
    // Rounded banks with a shallow shelf and a deeper center channel.
    const depth = new Float32Array(240 * 135)
    for (let y = 0; y < 135; y++)
      for (let x = 0; x < 240; x++) {
        let d = 1000
        for (let k = 1; k < channel.length; k++) {
          const [a, b] = channel[k - 1],
            dx = channel[k][0] - a,
            dy = channel[k][1] - b
          const u = Math.max(
            0,
            Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy)),
          )
          const X = x - a - u * dx,
            Y = y - b - u * dy
          d = Math.min(d, X * X + Y * Y)
        }
        const noise =
          Math.sin(x * 0.16 + y * 0.07) + Math.sin(y * 0.23 - x * 0.08) * 0.65
        const v =
          Math.max(
            21 - Math.sqrt(d),
            28 - Math.hypot(x - 120, (y - 67) * 1.2),
          ) + noise
        depth[y * 240 + x] = v
        const l = Math.sin(x * 0.1) + Math.cos(y * 0.14) + noise * 0.5
        const grass = land[l < -1.7 ? 0 : l < -0.5 ? 1 : l < 1.6 ? 2 : 3]
        const water = v + random() * 0.9
        rect(
          x,
          y,
          1,
          1,
          v < -6
            ? grass
            : v < -5
              ? '#5b8643'
              : v < -2
                ? '#edbd83'
                : v < 0
                  ? '#ffedbc'
                  : water < 1.8
                    ? '#e3f6d8'
                    : water < 4
                      ? '#9ce8cd'
                      : water < 8
                        ? '#65d5c5'
                        : water < 13
                          ? '#42bfc4'
                          : water < 17
                            ? '#2baab9'
                            : '#2397ad',
        )
      }
    for (let n = 0; n < 1400; n++) {
      const x = Math.floor(random() * 240),
        y = Math.floor(random() * 135),
        v = depth[y * 240 + x]
      if (v < -7) {
        rect(x, y, 2, 1, land[n % 4])
        if (n % 7 === 0) {
          rect(x + 1, y - 2, 1, 2, land[0])
          rect(x + 2, y - 1, 1, 1, land[3])
        }
        if (n % 17 === 0) {
          rect(x, y, 3, 1, '#fff7bb')
          rect(x + 1, y - 1, 1, 3, n % 2 ? '#ffaf8e' : '#fff7bb')
        }
      } else if (v < -1 && v > -5) {
        oval(x, y, 2, 1, '#b88670')
        rect(x - 1, y - 1, 3, 1, '#fff1cb')
      } else if (v > 4 && n % 4 === 0) rect(x, y, 3, 1, '#9efce460')
    }
    for (const [x, y] of [
      [5, 45],
      [23, 25],
      [51, 43],
      [67, 14],
      [95, 21],
      [116, 3],
      [144, 123],
      [166, 100],
      [185, 128],
      [205, 96],
      [229, 84],
      [237, 120],
      [224, 9],
      [14, 129],
      [4, 7],
    ]) {
      oval(x + 4, y + 1, 12, 5, '#345e535e')
      rect(x - 2, y - 10, 4, 13, '#763f3e')
      rect(x - 1, y - 7, 1, 9, '#efa76d')
      for (const [a, b, r] of [
        [-6, -7, 6],
        [5, -8, 7],
        [0, -6, 6],
        [-2, -14, 7],
        [5, -13, 5],
      ]) {
        oval(x + a, y + b, r, r - 1, petals[0])
        oval(x + a, y + b - 1, r, r - 2, petals[1])
        oval(x + a - 1, y + b - 3, r - 1, r - 3, petals[2])
        rect(x + a - 3, y + b - 5, 4, 2, petals[3])
      }
    }
    for (const [x, y] of [
      [12, 75],
      [52, 118],
      [80, 69],
      [101, 56],
      [142, 86],
      [190, 13],
      [225, 61],
      [191, 66],
      [148, 20],
    ]) {
      for (let k = 0; k < 4; k++) {
        const a = x + k * 2,
          b = y - Math.floor(random() * 6)
        rect(a, b - 6, 1, y - b + 7, '#416c43')
        rect(a, b - 8, 1, 4, '#a25432')
        rect(a + 1, b - 8, 1, 2, '#f5ad59')
      }
    }
    for (const [x, y] of [
      [17, 93],
      [52, 81],
      [89, 100],
      [94, 74],
      [108, 83],
      [133, 50],
      [148, 64],
      [173, 50],
      [193, 33],
      [222, 43],
      [122, 44],
    ]) {
      oval(x, y + 2, 5, 2, '#137e91')
      oval(x, y, 5, 3, '#83bd45')
      rect(x + 1, y, 5, 1, '#39aaa0')
      rect(x - 3, y - 2, 4, 1, '#daf485')
      rect(x - 2, y - 4, 5, 2, '#ff9cab')
      rect(x - 1, y - 5, 3, 3, '#fff0e1')
      rect(x, y - 3, 1, 1, '#ffae36')
    }
  })

  const numbers = {
    0: ['111', '101', '101', '101', '111'],
    1: ['010', '110', '010', '010', '111'],
    2: ['111', '001', '111', '100', '111'],
    5: ['111', '100', '111', '001', '111'],
    8: ['111', '101', '111', '101', '111'],
  }

  return (c, t, night, season) => {
    c.save()
    ground(c, season)
    const { rect, oval } = tools(c)
    for (let i = 0; i < 25; i++) {
      const [x, y] = channel[i % channel.length]
      const off = Math.sin(i * 8 + t * 2)
      rect(
        x + Math.cos(i * 5) * 17 + off * 2,
        y + Math.sin(i * 7) * 13,
        3 + Math.round(off),
        1,
        '#bafff69c',
      )
    }
    // Two little squadrons swimming between home pools and the central nest.
    for (const side of [1, -1]) {
      const palette = side === 1 ? orange : purple
      const path = side === 1 ? channel : channel.slice().reverse()
      for (let i = 0; i < 6; i++) {
        const u = 0.23 + ((t * 0.48 + i * 0.56) % 3.35)
        const k = Math.floor(u),
          v = u - k
        const a = path[k],
          b = path[k + 1]
        const x = Math.round(a[0] + (b[0] - a[0]) * v)
        const y = Math.round(
          a[1] +
            (b[1] - a[1]) * v +
            Math.sin(t * 3 + i * 4) * 3 +
            (i % 2 ? 6 : -6),
        )
        rect(x - 7 * side, y + 1, 2, 1, '#e3ffeb')
        rect(
          x - 4 * side - 1,
          y + Math.round(Math.sin(t * 10 + i)) - 1,
          2,
          3,
          palette[2],
        )
        oval(x, y + 1, 3, 2, '#12678e91')
        oval(x, y, 3, 1, palette[0])
        rect(x - 2, y - 1, 5, 2, palette[2])
        rect(x - 1, y - 1, 2, 2, '#ffeed2')
        rect(x + 2 * side, y, 1, 1, '#321f3d')
      }
    }
    nests.forEach(([x, y, count], i) => {
      const team = i === 0 || i === 4
      const palette = i === 0 ? orange : i === 4 ? purple : cream
      const r = team ? 14 : 10
      const wave = Math.floor((t * 3 + i) % 4)
      for (const side of [-1, 1]) {
        rect(x - 5, y + side * (r + wave), 11, 1, '#dbfff6ad')
        for (let j = -4; j <= 4; j++)
          rect(
            x + side * (r + 4 + wave - Math.floor((j * j) / 5)),
            y + j * 2,
            1,
            2,
            '#dbfff698',
          )
      }
      oval(x, y + 3, r + 1, r - 4, '#196581')
      oval(x, y + 1, r + 1, r - 4, '#547533')
      oval(x, y, r + 1, r - 4, '#b3d94f')
      oval(x, y - 1, r - 2, r - 6, '#91bf3e')
      rect(x + 4, y + 3, r - 3, 2, '#4cb9ad')
      for (const offset of [-1, 1]) {
        rect(x + offset * (r - 2) - 1, y, 3, 2, '#fff4cf')
        rect(x + offset * (r - 2), y - 1, 1, 4, '#ffc1a9')
      }
      // Round shingled nest with a little door, stone step and team pennant.
      const roof = team ? 10 : 7
      oval(x + 1, y + 2, roof, 4, '#688231')
      rect(x - roof + 2, y - 4, roof * 2 - 3, 8, palette[0])
      rect(x - roof + 3, y - 3, roof * 2 - 5, 6, palette[1])
      rect(x - 2, y, 5, 5, '#54243b')
      rect(x - 3, y + 5, 7, 2, '#ffdf9d')
      const top = y - roof - 5
      if (team) {
        rect(x - 1, top - 6, 2, 8, '#623642')
        const flag = Math.round(Math.sin(t * 5 + i))
        rect(x + 1, top - 6, 8, 5, palette[0])
        rect(x + 1, top - 6, 6, 4, palette[2])
        rect(x + 6, top - 6 + flag, 4, 3, palette[2])
        rect(x + 2, top - 5, 2, 2, '#fff1c3')
      }
      for (let j = 0; j <= roof + 3; j++) {
        const span = Math.floor(
          roof * Math.sqrt(1 - (1 - Math.min(j / roof, 1)) ** 2),
        )
        rect(x - span - 1, top + j, span * 2 + 3, 2, palette[0])
        rect(x - span, top + j, span * 2 + 1, 1, palette[j % 4 === 3 ? 1 : 2])
        for (let k = -span + 1; k < span; k += 4)
          if (j % 4 === 1) rect(x + k, top + j, 2, 1, palette[k < 1 ? 3 : 1])
        if (span > 4) rect(x + span - 2, top + j, 3, 1, palette[1])
      }
      rect(x - 3, top, 6, 2, palette[3])
      const n = String(count),
        by = y + r + 3,
        w = n.length === 2 ? 8 : 6
      rect(x - w + 1, by - 5, w * 2 - 2, 12, '#25344698')
      rect(x - w, by - 4, w * 2, 9, team ? palette[0] : '#fff8dd')
      rect(x - w + 2, by - 5, w * 2 - 4, 11, team ? palette[0] : '#fff8dd')
      for (let k = 0; k < n.length; k++)
        numbers[n[k]].forEach((row, j) => {
          for (let q = 0; q < 3; q++)
            if (row[q] === '1')
              rect(
                x - n.length * 2 + k * 4 + q,
                by - 2 + j,
                1,
                1,
                team ? '#fffee3' : '#4a3550',
              )
        })
    })
    if (night > 0) {
      c.globalAlpha = night * 0.46
      rect(0, 0, 240, 135, '#15134f')
      c.globalAlpha = night
      for (const [x, y] of nests) rect(x - 1, y + 1, 3, 3, '#ffe684')
      for (let i = 0; i < 21; i++)
        rect(
          (i * 53 + Math.sin(t + i) * 3) % 240,
          (i * 17 + Math.cos(t + i) * 2) % 135,
          1,
          1,
          '#fff39c',
        )
    }
    c.restore()
  }
})()
