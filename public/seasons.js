// Keep a composite of the last visible frame if the season changes mid-fade.
function scenery(width, height, paint) {
  const surface = document.createElement('canvas')
  surface.width = width
  surface.height = height
  const buffer = surface.getContext('2d')
  let key, target, previous, start
  return function layer(ctx, next) {
    const now = performance.now()
    if (next !== key) {
      previous = target && (previous ? surfaceCopy(surface) : target)
      target = surface.cloneNode()
      paint(target.getContext('2d'), next)
      start = now
      key = next
    }
    const progress = reduced.matches ? 1 : Math.min(1, (now - start) / 1650)
    if (progress === 1) previous = null
    if (!previous) {
      ctx.drawImage(target, 0, 0)
      return
    }
    const fade = progress * progress * (3 - 2 * progress)
    buffer.clearRect(0, 0, width, height)
    buffer.globalAlpha = 1 - fade
    buffer.drawImage(previous, 0, 0)
    buffer.globalCompositeOperation = 'lighter'
    buffer.globalAlpha = fade
    buffer.drawImage(target, 0, 0)
    buffer.globalCompositeOperation = 'source-over'
    ctx.drawImage(surface, 0, 0)
  }
}

function surfaceCopy(source) {
  const copy = source.cloneNode()
  copy.getContext('2d').drawImage(source, 0, 0)
  return copy
}

// Reserve room for the backpack and seated sprite on narrow phones.
function campX(w) {
  return Math.max(63, Math.round(w * 0.34))
}

function diaryTreeX(w) {
  return Math.max(13, Math.round(w * 0.045))
}
function drawShore(brush, season, dark) {
  const { width: w, height: h } = brush.canvas
  const x = campX(w),
    y = Math.round(h * 0.89)
  const right = Math.round(w * 0.86),
    bank = Math.round(h * 0.856)
  let seed = 204
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function box(a, b, width, height, color) {
    brush.fillStyle = color
    brush.fillRect(
      Math.round(a),
      Math.round(b),
      Math.round(width),
      Math.round(height),
    )
  }
  const winter = season === 'Winter'
  const [light, middle, shade, rim] = {
    Winter: dark
      ? ['#c1dff9', '#809bcc', '#495786', '#29345a']
      : ['#fff1e5', '#c6c4e8', '#8485bb', '#484873'],
    Spring: dark
      ? ['#ffadd4', '#ba6296', '#723f72', '#466166']
      : ['#ffe5d2', '#ff91af', '#b34472', '#75a973'],
    Autumn: dark
      ? ['#ffa751', '#c34b30', '#822238', '#763d3e']
      : ['#ffbc47', '#f55c1b', '#bb222f', '#97432c'],
    Summer: dark
      ? ['#5cbd99', '#367d6a', '#1c444e', '#224d52']
      : ['#b7d467', '#659949', '#2c644b', '#538142'],
  }[season]
  const ink = '#100e21'
  for (let i = 0; i < w; i++) {
    const left = i < x + 62
    if (!left && i < right - 32) continue
    const drop = left ? Math.max(0, i - x - 42) : Math.max(0, right - i - 8)
    const edge =
      (left ? y : bank) +
      Math.round(drop * 0.63 + drop * drop * 0.06 + Math.sin(i * 0.23) * 0.65)
    if (edge >= h) continue
    box(i, edge, 1, h - edge, ink)
    const depth = Math.round(
      (winter ? 12 : 5) +
        2 * Math.sin(i * 0.18) +
        1.6 * Math.cos(i * 0.44) +
        random() * 2,
    )
    box(i, edge, 1, depth, rim)
    if (winter) {
      box(i, edge - 1, 1, depth * 0.72, middle)
      box(i, edge - 1, 1, depth * 0.34, light)
      if (i % 6 === 0) box(i, edge + depth * 0.68, 1, 3, shade)
    } else {
      if (i % 2 === 0) box(i, edge - 1, 1, 3, rim)
      if (random() < 0.25)
        box(
          i,
          edge + random() * 4,
          2,
          1,
          season === 'Spring' ? '#b4cc71' : middle,
        )
    }
    if (
      drop ||
      (i > x - 10 && i < x + 42) ||
      Math.abs(i - x + 35) < 10 ||
      Math.abs(i - right) < 11
    )
      continue
    if (season === 'Spring' && random() < 0.32) {
      const top = edge - 3 - Math.round(random() * 5)
      box(i, top, 1, edge - top, '#83bb68')
      box(i - 1, top, 3, 1, random() < 0.5 ? light : middle)
      box(i, top - 1, 1, 3, '#ffce64')
    }
  }
  function tree(cx, base, size, variant) {
    const trunk = dark ? '#16152c' : '#311c37'
    const scale = size / 40
    const top = base - size
    box(cx - 1, top, 3, size + 1, trunk)
    if (winter) {
      for (let tier = 0; tier < 5; tier++) {
        const span = Math.round((6 + 2 * tier) * scale)
        for (let i = -span; i <= span; i++) {
          const row =
            top + tier * size * 0.145 + Math.abs(i) * 0.85 + random() * 1.5
          box(cx + i, row, 1, 6, shade)
          box(cx + i, row, 1, 3 + random() * 2, middle)
          box(cx + i, row, 1, 1 + random() * 2, light)
        }
      }
      return
    }
    for (const side of [-1, 1]) {
      for (let j = 0; j < size * 0.26; j++)
        box(cx + j * side, base - size * 0.35 - j, 2, 3, trunk)
    }
    for (const [ox, oy, radius] of [
      [0, 19, 12],
      [-10, 14, 9],
      [10, 15, 9],
      [-5, 7, 8],
      [6, 6, 8],
      [0, 0, 7],
    ]) {
      const radiusPx = Math.round(radius * scale)
      for (let j = -radiusPx; j <= radiusPx; j++) {
        const half = Math.sqrt(radiusPx ** 2 - j ** 2)
        const pos = top + oy * scale - half + random() * 2
        const px = cx + ox * scale + j
        box(px, pos, 1, half * 2 + 1, shade)
        box(px, pos, 1, half * (variant ? 0.9 : 1.45) + random() * 2, middle)
        if (random() > 0.18) box(px, pos, 1, random() * half * 0.7 + 1, light)
        if (random() > 0.65) box(px, pos + half, 2, 2, light)
      }
    }
  }
  // The hollow sits below the fork. Its lower rim hides the diary's spine.
  const tx = diaryTreeX(w)
  const bark = dark ? '#33223e' : '#58313c'
  const edge = dark ? '#694b62' : '#98534a'
  const grain = dark ? '#21172e' : '#382037'
  for (let i = 0; i < 17; i++) {
    box(tx + i, y - 36 - i, 5, 7, bark)
    box(tx + i + 4, y - 35 - i, 1, 4, edge)
    box(tx - i, y - 38 - i, 4, 7, grain)
  }
  tree(tx - 13, y - 45, 28, true)
  tree(tx + 16, y - 47, 26, true)
  tree(tx, y - 35, 49, false)
  for (let i = 0; i <= 44; i++) {
    const r =
      7 + Math.max(0, 7 - i) + Math.round(3 * Math.sin((i * Math.PI) / 44))
    box(tx - r, y - i, 2 * r, 1, grain)
    box(tx - r + 3, y - i, 2 * r - 4, 1, bark)
    box(tx + r - 3, y - i, 2, 1, edge)
    if (i % 17 < 13) box(tx - r + 4, y - i, 1, 1, grain)
  }
  for (const dx of [-6, 0, 5]) {
    box(tx + dx, y - 18, 1, 10 + dx, grain)
    box(tx + dx + 1, y - 17, 1, 6, edge)
  }
  for (let row = -10; row <= 10; row++) {
    const r = Math.round(8 * Math.sqrt(1 - (row / 10) ** 2))
    box(tx - r - 1, y - 28 + row, 2 * r + 2, 1, row > 0 ? grain : edge)
    box(tx - r, y - 28 + row, 2 * r, 1, row > 5 ? edge : grain)
    if (r > 1 && row < 7) box(tx - r + 1, y - 28 + row, 2 * r - 2, 1, '#110e1e')
  }
  if (x - tx > 110) tree(Math.round((tx + x - 54) / 2), y, 38, true)
  tree(Math.min(right + 34, w - 12), bank, w < 300 ? 34 : 52, true)
}
