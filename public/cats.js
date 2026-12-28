// Each lap passes behind the logs and then across the near edge of the bank.
function campCats(t, fishingAge) {
  const time = reduced.matches ? 0 : t
  const cycle = time % 15
  const travel = Math.max(0, Math.min(1, (cycle - 3) / 6))
  const angle = 4 * Math.PI * travel * travel * (3 - 2 * travel)
  const running = travel > 0 && travel < 1
  return [0, 1].map((index) => {
    const a = angle + index * Math.PI
    const depth = Math.sin(a)
    const stride = running ? Math.sin(a * 9) : 0
    const fishing =
      reduced.matches && fishingAge >= 0
        ? 1
        : Math.max(
            0,
            Math.min(1, (Math.min(fishingAge, 10 - fishingAge) - 1.25) * 2),
          )
    const x = 2 + Math.round(15 * Math.cos(a))
    const y = Math.round(
      3 + 6 * depth + index * 3 + fishing * Math.max(0, x - 8) * 0.65,
    )
    return {
      index,
      x,
      y,
      front: depth >= -0.05,
      facing: running ? (depth > 0 ? -1 : 1) : index ? 1 : -1,
      stride,
      running,
      time: time + index * 1.6,
    }
  })
}

function drawCats(ctx, x, y, cats, front) {
  for (const cat of cats) {
    if (cat.front !== front) continue
    const { index, stride, running, time, facing } = cat
    const ink = '#23182a'
    const fur = index ? '#ba8152' : '#a09389'
    const stripe = index ? '#694133' : '#544959'
    const bib = index ? '#e6b782' : '#fff5e3'
    const eye = index ? '#c5e98a' : '#99e8ff'
    ctx.save()
    ctx.translate(x + cat.x, y + cat.y)
    ctx.scale(facing, 1)
    function rect(a, b, w, h, c) {
      ctx.fillStyle = c
      ctx.fillRect(Math.round(a), Math.round(b), w, h)
    }
    const bounce = running ? Math.round(Math.abs(stride) * 2) : 0
    const back = (running ? -6 : -7) - bounce
    // Ringed tail, held higher when chasing.
    for (let i = 0; i < 7; i++) {
      const tx = -3 - i + (running ? 0 : Math.max(0, i - 5))
      const ty =
        back +
        3 -
        Math.round(
          running
            ? i * 0.8 + Math.sin(time * 9 + i * 0.6)
            : Math.sin(i * 0.53 + time * 2) * i * 0.3 + Math.max(0, i - 4),
        )
      rect(tx, ty, 2, 2, i % 3 === 0 ? stripe : fur)
    }
    rect(-5, back, 9, 5, ink)
    rect(-4, back, 7, 4, fur)
    for (const a of [-3, 0]) rect(a, back, 1, 2, stripe)
    rect(1, back + 1, 3, 4, bib)
    if (!running) {
      rect(-5, -4, 9, 4, ink)
      rect(-4, -4, 4, 3, fur)
      rect(-4, -4, 2, 1, stripe)
      rect(-4, -2, 2, 1, stripe)
      rect(1, -4, 3, 3, bib)
    }
    for (const side of [-1, 1]) {
      const leg = side * 3 + Math.round(side * stride * 2)
      const lift = running ? Math.round(Math.max(0, side * stride) * 2) : 0
      rect(leg - 1, back + 4, 2, -back - 4 - lift, side === 1 ? bib : fur)
      rect(leg, -1 - lift, 2, 1, bib)
    }
    const head = back + (running ? 0 : -2)
    ctx.translate(running ? 4 : 2, head)
    // Triangular ears, white blaze on the blue-eyed cat, dark tabby brow.
    rect(-4, -3, 8, 6, ink)
    for (const a of [-4, 2]) {
      rect(a, -5, 2, 3, ink)
      rect(a < 0 ? a : a + 1, -6, 1, 1, ink)
      rect(a, -4, 2, 2, fur)
      rect(a + 1, -3, 1, 1, '#f8a58e')
    }
    rect(-3, -3, 6, 5, fur)
    rect(-2, -3, 1, 2, stripe)
    rect(1, -3, 1, 2, stripe)
    rect(-1, -3, 2, 4, index ? stripe : bib)
    rect(-2, 1, 5, 2, index ? '#ffdfb4' : bib)
    for (const a of [-3, 1]) {
      rect(a, 0, 2, 1, ink)
      if (time % 4.7 < 4.47) rect(a, -1, 2, 1, eye)
    }
    rect(0, 1, 1, 1, '#ae5c58')
    ctx.restore()
  }
}
