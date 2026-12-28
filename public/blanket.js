// Low-resolution overhead campsite, drawn once per layout.
function drawGround(canvas, dark) {
  const scale = Math.max(2, Math.round(innerWidth / 445))
  const w = (canvas.width = Math.round(canvas.clientWidth / scale))
  const h = (canvas.height = Math.round(canvas.clientHeight / scale))
  const ctx = canvas.getContext('2d')
  let seed = 453
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function box(x, y, a, b, c) {
    ctx.fillStyle = c
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b))
  }
  const greens = dark
    ? ['#0e1627', '#1a2935', '#233745', '#324657', '#49616c']
    : ['#17202a', '#233535', '#354a39', '#53653e', '#7b854b']
  box(0, 0, w, h, greens[1])
  for (let i = 0; i < (w * h) / 17; i++) {
    const x = rand() * w,
      y = rand() * h
    box(x, y, 1 + rand() * 5, 1 + rand() * 3, greens[Math.floor(rand() * 3)])
    if (rand() < 0.2) {
      box(x, y, 1, 3, greens[3])
      box(x + 1, y + 2, 1, 2, greens[2])
    }
  }
  for (let i = 0; i < 110; i++) {
    const x = rand() * w,
      y = rand() * h
    if (x > w * 0.115 && x < w * 0.89 && y > h * 0.12 && y < h * 0.88) continue
    const leaf = dark ? ['#61759a', '#7d5376'] : ['#d28341', '#ae5540']
    const c = leaf[i % 2]
    box(x, y, 3, 2, c)
    box(x + 2, y - 1, 2, 2, c)
    box(x + 3, y - 2, 2, 2, c)
    box(x, y + 1, 2, 1, '#673348')
  }
  // Pine boughs frame the corners.
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      ctx.save()
      ctx.translate(sx < 0 ? w : 0, sy < 0 ? h : 0)
      ctx.scale(sx, sy)
      for (let k = 0; k < 4; k++) {
        const len = Math.min(55, w * 0.135) * (1 - k * 0.12)
        for (let i = 0; i < len; i++) {
          const x = i * (0.25 + k * 0.24),
            y = i * (1 - k * 0.26)
          box(x, y, 2, 2, greens[0])
          for (const side of [-1, 1]) {
            const n = rand() * 8 * (1 - i / len) + 2
            for (let j = 0; j < n; j++)
              box(
                x + j * side + j * 0.6,
                y - j * side + j * 0.6,
                1,
                2,
                greens[j > n - 2 ? 4 : (k % 2) + 2],
              )
          }
        }
      }
      ctx.restore()
    }
}

// Draw the weave separately so the ground stays still as the cloth opens.
function drawBlanket(canvas, dark) {
  drawGround(field('ground'), dark)
  const scale = Math.max(2, Math.round(innerWidth / 445))
  const w = (canvas.width = Math.ceil(canvas.clientWidth / scale))
  const h = (canvas.height = Math.ceil(canvas.clientHeight / scale))
  const ctx = canvas.getContext('2d')
  function box(x, y, a, b, c) {
    ctx.fillStyle = c
    ctx.fillRect(Math.round(x), Math.round(y), a, b)
  }
  const mat = dark
    ? ['#111629', '#172239', '#24314a', '#354767', '#658090']
    : ['#142330', '#1c3640', '#254850', '#345b5d', '#759489']
  const mx = 0,
    my = 0
  // Stitched bindings, faded checks and brass corner eyelets.
  for (let y = 0; y < h; y++) {
    const tilt = 0
    const left = mx + tilt,
      right = w - mx + tilt
    for (let x = left; x < right; x++) {
      const top = my
      const d = Math.min(
        x - left,
        right - 1 - x,
        y - top,
        h - 1 - 2 * my - (y - top),
      )
      if (d < 0) continue
      const plaid = x % 36 < 3 || y % 36 < 3
      const weave = (x * 3 + y) % 7 === 0
      const color =
        d < 1
          ? 0
          : d < 3
            ? 3
            : d === 4 && (x + y) % 5 < 3
              ? 4
              : d < 6
                ? 1
                : plaid
                  ? 1
                  : weave
                    ? 3
                    : 2
      box(x, y, 1, 1, mat[color])
    }
  }
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      const x = w / 2 + sx * (w / 2 - mx - 10)
      const y = h / 2 + sy * (h / 2 - my - 10)
      box(x - 3, y - 2, 7, 6, '#15202b')
      box(x - 2, y - 3, 5, 6, '#cf8b51')
      box(x - 3, y - 2, 7, 4, '#dbab6e')
      box(x - 1, y - 1, 3, 3, '#1a2532')
    }
}
