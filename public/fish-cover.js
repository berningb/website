function paintFishCover(ctx, seconds, night, season) {
  const t = Number.isFinite(seconds) ? seconds : 0
  const dark = Math.max(0, Math.min(1, Number(night) || 0))
  const palettes = {
    Spring: {
      leaf: '#ec91bc',
      flower: '#ffd0e5',
      ripple: '#b8f1df',
      accent: '#ffefbc',
    },
    Summer: {
      leaf: '#72ae63',
      flower: '#fff0ba',
      ripple: '#9fe4de',
      accent: '#ffe099',
    },
    Autumn: {
      leaf: '#e27b48',
      flower: '#ffd093',
      ripple: '#a9ded1',
      accent: '#ffc77c',
    },
    Winter: {
      leaf: '#a7d8e5',
      flower: '#d9faff',
      ripple: '#bdeaff',
      accent: '#e5f6ff',
    },
  }
  const seasonInk = palettes[season] || palettes.Summer
  const mix = (a, b, u) => {
    const byte = (s, i) => parseInt(s.slice(i, i + 2), 16)
    return (
      '#' +
      [1, 3, 5]
        .map((i) =>
          Math.round(byte(a, i) * (1 - u) + byte(b, i) * u)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    )
  }
  const skyTop = mix('#667e9a', '#192347', dark)
  const skyHorizon = mix(
    season === 'Autumn'
      ? '#f5b181'
      : season === 'Winter'
        ? '#abcbdc'
        : '#f0c38f',
    '#443957',
    dark,
  )
  const water = mix(
    season === 'Winter' ? '#68a9b7' : '#318c96',
    '#203e60',
    dark,
  )
  const glint = mix(seasonInk.ripple, '#8fc6ef', dark)
  const pixel = (x, y, w, h, color, alpha = 1) => {
    ctx.globalAlpha = alpha
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h))
  }
  const fish = (x, y, s, body, belly, mark, flip = 1, phase = 0) => {
    ctx.save()
    ctx.translate(
      Math.round(x),
      Math.round(y + Math.sin(t * 1.9 + phase) * 1.7),
    )
    ctx.scale(flip * s, s)
    pixel(-20, -2, 9, 8, '#1a2035')
    pixel(-25, -6, 8, 5, mark)
    pixel(-25, 3, 8, 5, mark)
    pixel(-18, 0, 6, 4, '#ffddb2', 0.9)
    pixel(-16, 3, 3, 7, '#202139')
    pixel(-5, 8, 10, 5, '#20213a')
    pixel(-3, 8, 7, 3, mark)
    pixel(4, -8, 8, 5, '#20213a')
    pixel(5, -8, 6, 3, mark)
    pixel(-14, -5, 7, 12, '#202139')
    pixel(-11, -7, 17, 16, '#202139')
    pixel(-7, -9, 12, 20, '#202139')
    pixel(4, -7, 8, 16, '#202139')
    pixel(9, -5, 5, 12, '#202139')
    pixel(-12, -5, 19, 12, body)
    pixel(-8, -7, 13, 16, body)
    pixel(4, -5, 8, 12, body)
    pixel(-7, 3, 15, 4, belly, 0.9)
    pixel(-8, -3, 2, 2, mark, 0.95)
    pixel(-3, -5, 2, 2, mark, 0.88)
    pixel(2, -3, 2, 2, mark, 0.9)
    pixel(6, -2, 2, 2, mark, 0.82)
    pixel(-7, 1, 2, 2, '#fff0bf', 0.75)
    pixel(10, -3, 4, 4, '#171b2d')
    pixel(11, -3, 2, 2, '#fff8dd')
    pixel(12, -2, 1, 2, '#26304a')
    pixel(15, 3, 3, 1, '#472c3d')
    pixel(18, 0, 2, 1, belly)
    ctx.restore()
  }

  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, 240, 135)
  const sky = ctx.createLinearGradient(0, 0, 0, 84)
  sky.addColorStop(0, skyTop)
  sky.addColorStop(0.72, mix('#c88795', '#35446b', dark))
  sky.addColorStop(1, skyHorizon)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 240, 88)
  pixel(16, 20, 35, 2, '#f3d7b6', 0.12)
  pixel(25, 17, 17, 2, '#fff0dc', 0.3)
  pixel(194, 27, 31, 2, '#d8d5ee', 0.3)
  pixel(211, 23, 13, 2, '#fff1d4', 0.28)
  const orbX = 178 + Math.round(Math.sin(t * 0.11) * 2)
  const orbY = 30 + Math.round(Math.sin(t * 0.16) * 1)
  pixel(orbX - 10, orbY - 8, 20, 16, dark > 0.5 ? '#d8e8eb' : '#ffe5aa')
  pixel(orbX - 7, orbY - 10, 14, 20, dark > 0.5 ? '#d8e8eb' : '#ffe5aa')
  if (dark > 0.5) {
    pixel(orbX + 2, orbY - 5, 3, 3, '#91a6c0')
    pixel(orbX - 3, orbY + 2, 2, 2, '#91a6c0')
  } else pixel(orbX - 16, orbY + 9, 30, 1, '#ffe6bb', 0.38)

  const ridge = (base, peaks, color, highlight) => {
    for (let x = 0; x < 240; x += 2) {
      let y = base
      for (const [cx, top, width] of peaks)
        y = Math.min(y, top + Math.abs(x - cx) * width)
      pixel(x, y, 2, base - y, color)
    }
    for (const [cx, top, width] of peaks)
      for (let i = 2; i < 17; i += 4) {
        pixel(cx + i, Math.round(top + i * width), 2, 1, highlight, 0.7)
      }
  }
  ridge(
    82,
    [
      [8, 53, 0.38],
      [44, 61, 0.33],
      [83, 49, 0.42],
      [124, 59, 0.37],
      [162, 51, 0.35],
      [216, 56, 0.4],
    ],
    dark > 0.5 ? '#38415e' : '#77506f',
    seasonInk.leaf,
  )
  ridge(
    91,
    [
      [22, 67, 0.37],
      [67, 57, 0.44],
      [109, 70, 0.34],
      [153, 62, 0.42],
      [197, 65, 0.39],
      [232, 72, 0.4],
    ],
    dark > 0.5 ? '#292d4b' : '#45324d',
    season === 'Winter' ? '#b9d8e1' : seasonInk.leaf,
  )
  pixel(0, 84, 240, 4, dark > 0.5 ? '#59657a' : '#d5ac88')
  pixel(0, 88, 240, 47, water)
  pixel(0, 88, 240, 1, season === 'Winter' ? '#c7e9e5' : '#8bc7bd')
  for (let i = 0; i < 29; i++) {
    const yy = 93 + i * 1.38
    const spread = 6 + Math.abs(yy - 92) * 0.55
    const center = orbX + Math.sin(t * 0.8 + i * 0.42) * spread * 0.48
    const len = 2 + (i % 5) * 2
    pixel(
      center - len / 2,
      yy,
      len,
      1,
      i % 3 === 0 ? seasonInk.accent : glint,
      0.32 + 0.2 * ((i * 7) % 5),
    )
  }
  pixel(0, 88, 240, 2, '#332641')
  pixel(0, 90, 240, 1, '#e8bd96', 0.75)
  for (let x = 4; x < 240; x += 18)
    pixel(x, 89 + (x % 3), 4, 1, seasonInk.accent, 0.45)

  for (const [x, y, h] of [
    [17, 88, 17],
    [25, 89, 13],
    [213, 89, 18],
    [222, 88, 15],
    [34, 90, 9],
    [200, 90, 9],
  ]) {
    const sway = Math.round(Math.sin(t * 1.2 + x) * 2)
    pixel(x + sway, y - h, 1, h, dark > 0.5 ? '#81b2a8' : '#377b70')
    pixel(x + sway - 2, y - h + 2, 3, 2, seasonInk.leaf)
    pixel(x + sway + 1, y - h + 5, 2, 2, seasonInk.leaf)
    pixel(x + sway - 1, y - h + 9, 3, 1, seasonInk.leaf, 0.85)
  }
  for (const [x, y, s] of [
    [35, 105, 1],
    [83, 120, 0.8],
    [150, 104, 1.05],
    [205, 119, 0.82],
    [229, 100, 0.6],
  ]) {
    const xx = x + Math.round(Math.sin(t * 1.05 + x) * 0.4)
    pixel(xx - 6 * s, y, 11 * s, 3 * s, '#1b2636')
    pixel(
      xx - 5 * s,
      y,
      9 * s,
      2 * s,
      season === 'Winter' ? '#8cc6cf' : dark > 0.5 ? '#335c66' : '#3e827b',
    )
    pixel(xx - 4 * s, y - 1, 5 * s, 1, '#91c3a1', 0.8)
    pixel(xx + 2 * s, y, 3 * s, 1, '#19233a')
    pixel(xx + 1 * s, y - 1, 1, 1, '#ffdc9d')
  }
  fish(
    92,
    101 + Math.sin(t * 0.7) * 2,
    1.35,
    '#e35e66',
    '#ffd2a0',
    '#ffdf94',
    1,
    0.1,
  )
  fish(
    132,
    111 + Math.sin(t * 0.9 + 2) * 2,
    0.95,
    '#53a9ad',
    '#d8efd0',
    '#a7e9d8',
    -1,
    1.1,
  )
  fish(
    173,
    104 + Math.sin(t * 0.7 + 3) * 2,
    0.83,
    '#e4a655',
    '#fff0bd',
    '#f6d080',
    1,
    2.2,
  )
  for (let i = 0; i < 8; i++) {
    const x = 84 + i * 15 + Math.sin(t + i) * 3
    const y = 100 + (i % 2) * 12 + Math.cos(t * 0.9 + i) * 2
    pixel(x, y, 4 + (i % 3) * 2, 1, '#fff1cf', 0.2)
  }
  for (let i = 0; i < 5; i++) {
    const x = (22 + i * 43 + Math.sin(t * 0.7 + i * 4) * 4 + 240) % 240
    const y = 75 + (i % 3) * 10 + Math.cos(t + i) * 2
    pixel(x, y, 2, 2, dark > 0.5 ? '#d1eea1' : '#fff1bc', 0.6)
  }
  if (season === 'Winter') {
    pixel(0, 128, 240, 7, '#bedfe5')
    for (let i = 0; i < 50; i++)
      pixel(i * 7, 126 + (i % 3), 3, 1, '#eefaff', 0.6)
  } else if (season === 'Autumn') {
    for (let i = 0; i < 9; i++)
      pixel(
        8 + i * 27,
        128 + (i % 2) * 2,
        4,
        2,
        i % 2 ? '#d9603f' : '#e7a453',
        0.8,
      )
  } else if (season === 'Spring') {
    for (let i = 0; i < 7; i++) {
      const x = 8 + i * 36
      pixel(x, 126, 3, 2, '#4c8765')
      pixel(x - 1, 124, 2, 2, seasonInk.flower)
      pixel(x + 2, 124, 2, 2, seasonInk.flower)
      pixel(x + 1, 123, 1, 3, '#fff0b4')
    }
  }
  ctx.globalAlpha = 1
  ctx.restore()
}
