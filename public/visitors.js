// Native lake pixels. The low island joins the silhouette of the far bank.
function drawVisitors(ctx, w, h, t, season, phase, count) {
  const winter = season === 'Winter'
  const dark = phase > 0.5
  const stage = Math.min(3, Math.floor(count / 2))
  const ink = '#201832'
  const base = Math.floor(h * 0.74) + 3
  const cx = Math.round(w * 0.5)
  const wood = dark ? '#573756' : '#975457'
  const light = dark ? '#ffe996' : '#ffca75'
  const cap = winter
    ? dark
      ? '#a8c3ec'
      : '#fff1dc'
    : dark
      ? '#775b88'
      : '#e8855c'
  function box(x, y, a, b, color) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), a, b)
  }
  ctx.save()
  ctx.translate(cx, base)
  for (let i = -26; i <= 26; i++) {
    const edge = Math.floor(4 * (i / 26) ** 2)
    box(i, edge - 3, 1, 5 - edge, ink)
    box(i, edge - 3, 1, 1, winter ? cap : '#73516a')
    if (i % 3) box(i, 3 + Math.round(Math.sin(i + t)), 1, 1, '#37204088')
  }
  for (const [x, size] of [
    [-17, 13],
    [-21, 8],
    [16, 10],
    [20, 6],
  ]) {
    box(x, -size - 2, 1, size, ink)
    for (let j = 2; j < size; j++) {
      const r = 1 + Math.floor(j / 4) - (j % 4 === 0 ? 1 : 0)
      box(x - r, j - size - 2, 2 * r + 1, 1, ink)
      if (winter && j % 4 === 3) box(x - r, j - size - 2, r, 1, cap)
    }
  }
  // Log walls, roof shingles and a lit doorway.
  box(-11, -11, 23, 9, ink)
  for (let j = -9; j < -3; j += 2) box(-10, j, 21, 1, wood)
  box(-7, -8, 4, 6, '#5f3742')
  box(-6, -7, 2, 3, light)
  box(-8, -2, 6, 1, wood)
  if (stage >= 2) {
    box(5, -19, 3, 6, ink)
    box(4, -20, 5, 2, wood)
    for (let i = 0; i < 5; i++) {
      const u = (t * 0.35 + i * 0.2) % 1
      ctx.globalAlpha = 0.55 * (1 - u)
      box(
        6 + 5 * u + Math.sin(8 * u),
        -21 - 12 * u,
        2 + Math.floor(3 * u),
        2,
        '#efe5ef',
      )
    }
    ctx.globalAlpha = 1
  }
  for (let j = 0; j < 8; j++) {
    box(-5 - j, -17 + j, 12 + 2 * j, 1, ink)
    box(-4 + j, -17 + j, 10, 1, j < 2 ? cap : dark ? '#493961' : '#ab5159')
    box(-5 - j, -17 + j, 2, 1, cap)
    box(-5 + j, -17 + j, 2, 1, cap)
    if (winter) box(5 + j, -17 + j, 2, 1, cap)
  }
  box(-6, -12, 2, 2, light)
  if (stage >= 1) {
    box(2, -9, 7, 5, ink)
    for (const x of [3, 6]) box(x, -8, 2, 3, light)
    for (let i = 0; i < 5; i++)
      box(4 + 2 * Math.sin(t * 2 + i), 3 + i * 2, 4 - (i % 3), 1, '#ffcd8377')
  }
  if (stage >= 3) {
    for (const x of [-14, 14]) {
      box(x, -8, 1, 7, ink)
      box(x - 1, -7, 3, 3, light)
      box(x - 1, -8, 3, 1, ink)
    }
    box(-14, -3, 29, 1, wood)
  }
  // The winter owl perches directly on the ridge.
  if (winter) {
    box(-4, -22, 6, 5, ink)
    box(-4, -23, 1, 2, ink)
    box(1, -23, 1, 2, ink)
    for (const x of [-3, 0])
      box(x, -21, 1, Math.sin(t * 2) > 0.97 ? 1 : 2, light)
    box(-2, -19, 2, 1, wood)
  }
  ctx.restore()
  if (winter) return
  ctx.save()
  ctx.translate(Math.round(w * 0.34) + 17, Math.round(h * 0.89))
  box(-6, 0, 12, 1, ink)
  if (season === 'Spring') {
    const hop = Math.max(0, Math.sin(t * 3) - 0.75) * 12
    ctx.translate(0, -Math.round(hop))
    box(-3, -6, 8, 6, ink)
    box(-3, -5, 7, 5, '#ffeddf')
    box(-5, -7, 5, 5, '#ffeddf')
    box(-4, -11, 1, 5, '#ffeddf')
    box(-2, -10, 2, 4, '#ffeddf')
    box(-4, -6, 1, 1, ink)
    box(4, -4, 2, 2, 'white')
  } else {
    const fur = season === 'Autumn' ? '#eb713a' : '#cd6844'
    box(-4, -5, 8, 4, fur)
    for (const x of [-4, 2]) box(x, -2, 2, 2, ink)
    box(-6, -7, 6, 5, fur)
    for (const x of [-6, -2]) box(x, -9, 2, 3, fur)
    box(-7, -4, 4, 2, '#fff1c9')
    box(-7, -4, 1, 1, ink)
    box(-5, -6, 1, 1, ink)
    const flick = Math.round(Math.sin(t * 2))
    box(3, -5 + flick, 4, 3, fur)
    box(6, -6 + flick, 2, 3, '#ffefd9')
  }
  ctx.restore()
}
