const campPets = ['bluecat', 'tabby'].map((id) => {
  const button = field(id)
  const pet = { id, button, greeted: -10 }
  // Hold the chase while the pointer settles or a finger is touching the scene.
  button.onpointerenter = button.onpointerdown = () => {
    chaseResume = Math.max(chaseResume, elapsed + 0.24)
  }
  button.onclick = () => {
    settleCats(elapsed)
    pet.greeted = Math.max(elapsed, landingAt)
    chaseResume = pet.greeted + 2.5
    unlock(id)
    render(performance.now())
  }
  return pet
})

let chaseResume = 0
let chaseTime = 0
let lastCatFrame = 0
let angle = 0
let restAngle = 0
let landingAt = -1
let takeoffAngle = 0

// Finish the current bound before reacting, even when tapped in midair.
function settleCats(t) {
  if (chaseTime <= 3 || chaseTime >= 9 || t < landingAt || reduced.matches)
    return
  takeoffAngle = angle
  restAngle = Math.ceil(angle / Math.PI) * Math.PI
  landingAt = t + 0.42
  chaseTime = 0
}
function campCats(t, fishingAge) {
  const delta = t - lastCatFrame
  lastCatFrame = t
  const time = reduced.matches ? 0 : t
  if (fishingAge >= 0 && chaseTime > 3 && chaseTime < 9) settleCats(t)
  if (!reduced.matches && fishingAge < 0 && t >= chaseResume && t >= landingAt)
    chaseTime = (chaseTime + delta) % 15
  const travel = reduced.matches
    ? 0
    : Math.max(0, Math.min(1, (chaseTime - 3) / 6))
  const landing = t < landingAt && !reduced.matches
  angle = landing
    ? restAngle + (takeoffAngle - restAngle) * ((landingAt - t) / 0.42) ** 2
    : restAngle + 4 * Math.PI * travel * travel * (3 - 2 * travel)
  const running = landing || (travel > 0 && travel < 1)
  return campPets.map(({ id, button, greeted }, index) => {
    const a = angle + index * Math.PI
    const depth = Math.sin(a)
    const fishing =
      fishingAge < 0
        ? 0
        : reduced.matches
          ? 1
          : Math.max(
              0,
              Math.min(1, (Math.min(fishingAge, 10 - fishingAge) - 0.9) * 1.5),
            )
    const x = Math.round(
      16 * Math.cos(a) - 2 * fishing * Math.max(0, Math.cos(a)),
    )
    const age = t - greeted
    const happy = age >= 0 && age < 2.3 && !reduced.matches
    // One cat bounds over the flames as the other races along the near bank.
    const jump = Math.max(0, -depth)
    const bank = Math.min(14, Math.floor(canvas.height * 0.11) - 2)
    const rest = 4 + index * 2 + (x > 0 ? fishing * 3 : 0)
    const y = Math.round(
      rest +
        (bank - rest) * Math.max(0, depth) -
        27 * Math.min(1, jump * 1.3) ** 2,
    )
    const playing = running && !happy
    return {
      id,
      button,
      index,
      age,
      happy,
      x,
      y,
      front: depth >= -0.05 && fishingAge < 0,
      facing: running ? (depth > 0 ? -1 : 1) : x < 0 ? 1 : -1,
      stride: playing ? Math.sin(a * 9) : 0,
      running: playing,
      time: time + index * 1.6,
    }
  })
}

// Clip the contact box to the visible side of the fire. All bounds are scene pixels.
function catSpot(cat, x, y) {
  const { id, button } = cat
  const edge = 10
  let left = cat.x - 8,
    right = cat.x + 8
  let top = cat.y - 17,
    bottom = cat.y + 2
  if (Math.abs(cat.x) >= edge + 2) {
    if (cat.x < 0) right = Math.min(right, -edge)
    else left = Math.max(left, edge)
  } else if (cat.y > 0) {
    top = Math.max(top, burning ? 3 : 4)
  } else {
    bottom = Math.min(bottom, burning ? -19 : -7)
    top = Math.min(top, bottom - 11)
  }
  if (cat.x > 0 && activity === 'fish') right = Math.min(right, 17)
  button.style.width = ((right - left) * 100) / canvas.width + '%'
  button.style.height = ((bottom - top) * 100) / canvas.height + '%'
  spot(id, x + (left + right) / 2, y + (top + bottom) / 2)
}

function drawCats(ctx, x, y, cats, front) {
  for (const cat of cats) {
    if (cat.front !== front) continue
    catSpot(cat, x, y)
    const footX = x + cat.x,
      footY = y + cat.y
    highlight(cat.id, footX, footY, (brush) => {
      brush.translate(footX, footY)
      brush.scale(cat.facing, 1)
      paintCat(brush, cat)
    })
  }
}

function paintCat(ctx, cat) {
  const { index, stride, running, time, age, happy } = cat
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
  const bounce = running ? Math.round(Math.abs(stride) * 2) : 0
  const crouch = hunt ? Math.round(3 * arc(0, 0.45) + 2 * arc(1.17, 0.35)) : 0
  const back = (running ? -6 : -7) - bounce + crouch
  // Ringed tails curl up close to the body when the pair settle down.
  for (let i = 0; i < 7; i++) {
    const tx = -3 - i + Math.max(0, i - 3)
    const ty =
      back +
      3 -
      Math.round(
        running || hunt
          ? i * 0.85 + Math.sin(time * 9 + i * 0.6)
          : Math.sin(i * 0.53 + time * 2) * i * 0.27 + Math.max(0, i - 3),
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
    rect(
      leg - 1,
      back + 4,
      2,
      Math.max(0, -back - 4 - lift),
      side === 1 ? bib : fur,
    )
    rect(leg, -1 - lift, 2, 1, bib)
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
  const head = back + (running ? 0 : -2)
  ctx.translate(running ? 4 : wave ? -1 : 2, head)
  rect(-4, -3, 8, 6, ink)
  for (const a of [-4, 2]) {
    const twitch = !running && a === 2 && time % 3.6 > 3.35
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
  const blink = wave ? age > 0.6 && age < 1.4 : !hunt && time % 4.7 > 4.47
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
