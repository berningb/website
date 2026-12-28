const campPets = ['bluecat', 'tabby'].map((id) => {
  const button = field(id)
  const pet = { id, button, greeted: -10 }
  button.onclick = () => {
    pet.greeted = elapsed
    unlock(id)
    render(performance.now())
  }
  return pet
})

function drawCats(x, y, t) {
  campPets.forEach(({ id, button, greeted }, index) => {
    const age = t - greeted
    const happy = age < 2.3 && !reduced.matches
    const footX = x + (index ? 16 : 31)
    const footY = y + (index ? 2 : 4)
    // Keep the inner edges of both targets clear of the logs.
    button.style.width = (index ? 1300 : 1500) / canvas.width + '%'
    button.style.height = 1800 / canvas.height + '%'
    spot(id, x + (index ? 16.5 : 31), footY - (index ? 7 : 5))
    highlight(id, footX, footY, (brush) => {
      brush.translate(footX, footY)
      brush.scale(-1, 1)
      paintCat(brush, index, t + index * 1.6, age, happy)
    })
  })
}

function paintCat(ctx, index, time, age, happy) {
  const ink = '#23182a'
  const fur = index ? '#ba8152' : '#a09389'
  const stripe = index ? '#694133' : '#544959'
  const bib = index ? '#e6b782' : '#fff5e3'
  const eye = index ? '#c5e98a' : '#99e8ff'
  function rect(a, b, w, h, c) {
    ctx.fillStyle = c
    ctx.fillRect(Math.round(a), Math.round(b), w, h)
  }
  const wave = happy && !index && age < 1.65
  const hunt = happy && index
  const arc = (begin, duration) => {
    const u = (age - begin) / duration
    return u > 0 && u < 1 ? 4 * u * (1 - u) : 0
  }
  // The tabby tracks a moth, crouches, then springs up to bat at it.
  const leap = hunt ? Math.round(11 * arc(0.45, 0.72)) : 0
  if (hunt && age < 1.96) {
    const mx = 8 + Math.round(2 * Math.cos(age * 5))
    const my = -21 - Math.round(9 * arc(0.3, 1.67))
    const flutter = Math.round(Math.sin(25 * age))
    rect(mx - 2, my + flutter, 2, 2, '#ffd24f')
    rect(mx + 1, my + flutter, 2, 2, '#ffd24f')
    rect(mx, my, 1, 2, '#fffce3')
    rect(mx - 1, my - 1 + flutter, 1, 1, '#fff7ae')
    rect(mx + 1, my - 1 + flutter, 1, 1, '#fff7ae')
  }
  ctx.translate(0, -leap)
  const crouch = hunt ? Math.round(3 * arc(0, 0.45) + 2 * arc(1.17, 0.35)) : 0
  const back = -7 + crouch
  const lift = wave ? Math.round(4 * Math.min(1, age * 4, (1.65 - age) * 4)) : 0
  if (!index) {
    // White paws stretched out under the chin, striped tail tucked around the flank.
    const breath = Math.sin(time * 2.3) > 0.48 ? 1 : 0
    rect(-8, -5, 12, 5, ink)
    rect(-7, -6 - breath, 8, 5 + breath, ink)
    rect(-7, -4, 9, 3, bib)
    rect(-6, -5 - breath, 7, 3 + breath, fur)
    for (const i of [-5, -2]) rect(i, -5 - breath, 1, 2, stripe)
    rect(-8, -3, 6, 2, stripe)
    rect(-6, -3, 2, 1, fur)
    rect(-3, -2, 4, 1, bib)
    rect(1, -2, 6, 2, bib)
    rect(0, -4 - lift, 4, 3 + lift, bib)
  } else {
    for (let i = 0; i < 7; i++) {
      const ty =
        back +
        3 -
        Math.round(
          hunt
            ? i * 0.85 + Math.sin(time * 9 + i * 0.6)
            : Math.sin(i * 0.53 + time * 2) * i * 0.27 + Math.max(0, i - 3),
        )
      rect(-3 - Math.min(i, 3), ty, 2, 2, i % 3 === 0 ? stripe : fur)
    }
    rect(-5, back, 9, -back, ink)
    rect(-4, back, 7, -back - 1, fur)
    for (const a of [-3, 0]) rect(a, back, 1, 2, stripe)
    rect(-4, -4, 2, 1, stripe)
    rect(-4, -2, 2, 1, stripe)
    rect(1, back + 1, 2, -back - 1, bib)
    for (const a of [-3, 3]) rect(a, -1, 2, 1, bib)
  }
  // The bicolor raises a white mitten and reaches twice before a slow blink.
  if (wave || leap) {
    const pawY = wave
      ? -4 - Math.round(5 * Math.sin((age * Math.PI) / 1.65) ** 2)
      : -6 - leap * 0.56
    rect(3, pawY, 2, -pawY - 3, bib)
    rect(4, pawY - 2, 2, 3, bib)
    rect(5, pawY - 3, 2, 2, bib)
    if (wave) rect(5, pawY - 2, 1, 1, '#ff949c')
  }
  const head = index ? back - 2 : -4 - lift
  ctx.translate(wave ? 0 : 2, head)
  rect(-4, -3, 8, 6, ink)
  for (const a of [-4, 2]) {
    const twitch = a === 2 && time % 3.6 > 3.35
    rect(a, -5, 2, 3, ink)
    if (!twitch) rect(a < 0 ? a : a + 1, -6, 1, 1, ink)
    rect(a, -4, 2, 2, fur)
    rect(a + 1, -3, 1, 1, '#f8a58e')
  }
  rect(-3, -3, 6, 5, fur)
  rect(-2, -3, 1, 2, stripe)
  rect(1, -3, 1, 2, stripe)
  rect(-1, -3, 2, 4, index ? stripe : bib)
  rect(-2, 1, 5, 2, index ? '#ffdfb4' : bib)
  const blink = wave
    ? age > 0.6 && age < 1.4
    : !hunt && (index ? time % 4.7 > 4.47 : time % 9 > 3)
  for (const a of [-3, 1]) {
    rect(a, 0, 2, 1, ink)
    if (!blink) rect(a, -1, 2, 1, eye)
  }
  rect(0, 1, 1, 1, '#ae5c58')
  if (happy && !index) {
    ctx.globalAlpha = Math.min(1, (2.3 - age) * 3)
    const rise = -9 - Math.round(4 * age)
    rect(-3, rise, 2, 1, '#ff6480')
    rect(0, rise, 2, 1, '#ff6480')
    for (let j = 0; j < 3; j++)
      rect(-3 + j, rise + 1 + j, 5 - 2 * j, 1, '#ff6480')
  }
}
