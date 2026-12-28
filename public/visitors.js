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
  ctx.restore()
  drawGuest(w, h, t, season, cx, base)
}

const guest = field('visitor')
let greetedAt = -10
guest.onclick = () => {
  greetedAt = elapsed
  unlock(guest.dataset.animal)
  render(performance.now())
}

function drawGuest(w, h, t, season, cx, base) {
  const owl = season === 'Winter'
  const rabbit = season === 'Spring'
  const animal = owl ? 'owl' : rabbit ? 'rabbit' : 'fox'
  if (guest.dataset.animal !== animal) {
    guest.dataset.animal = animal
    guest.hidden = false
    label('visitor', 'Greet the ' + animal)
    greetedAt = -10
  }
  const age = t - greetedAt
  const playing = age < 2 && !reduced.matches
  let x = owl ? cx - 2 : Math.round(w * 0.34) + 18
  let y = owl ? base - 17 : Math.round(h * 0.89)
  // Swap places with Poe by bounding over the fire before he reaches it.
  let swap = 0
  if (!owl && activity === 'fish') {
    const trip = reduced.matches ? 5 : t - began
    swap = Math.max(0, Math.min(1, (Math.min(trip, 10 - trip) - 0.75) / 0.86))
    x -= Math.round(42 * swap)
    y -= Math.round(32 * 4 * swap * (1 - swap))
  }
  const arc = (start, duration) => {
    const u = (age - start) / duration
    return playing && u > 0 && u < 1 ? 4 * u * (1 - u) : 0
  }
  if (owl && playing) {
    x += Math.round(
      18 * Math.sin(age * Math.PI) * Math.sin((age * Math.PI) / 2),
    )
    y -= Math.round(30 * arc(0, 2))
  } else if (rabbit) {
    y -= Math.round(16 * arc(0.15, 0.53) + 10 * arc(0.76, 0.43))
  } else if (!owl) {
    y -= Math.round(8 * arc(0.45, 0.48))
  }
  // Keep the campfire and visitor hit areas separate on small screens.
  guest.style.width = owl ? '44px' : 'min(44px,' + 1600 / w + '%)'
  spot('visitor', x, y - 5)
  highlight('visitor', x, y, (brush) => {
    brush.translate(x, y)
    if (swap === 1 || (swap > 0 && t - began > 5)) brush.scale(-1, 1)
    const ink = '#201832',
      cream = '#fff0d7'
    function box(a, b, width, height, color) {
      brush.fillStyle = color
      brush.fillRect(Math.round(a), Math.round(b), width, height)
    }
    if (owl) {
      if (playing) {
        const beat = Math.sin(age * 20)
        for (const side of [-1, 1]) {
          for (let i = 0; i < 7; i++) {
            const lift = beat * i * 0.9 - i * 0.3
            box(side * (3 + i), -6 + lift, 1, 6 - Math.floor(i * 0.7), ink)
            box(side * (3 + i), -6 + lift, 1, 1, '#b5bfd8')
          }
        }
      }
      box(-4, -7, 8, 6, ink)
      box(-3, -2, 6, 2, ink)
      box(-4, -8, 2, 2, ink)
      box(2, -8, 2, 2, ink)
      box(-2, -3, 4, 2, '#95879e')
      for (const a of [-3, 1])
        box(a, -6, 2, Math.sin(t * 2) > 0.97 ? 1 : 2, '#ffe78b')
      box(-1, -4, 2, 1, '#f28c4b')
    } else if (rabbit) {
      const tuck = arc(0, 0.3) + arc(0.58, 0.26)
      const ears = playing ? Math.round(2 * Math.sin(age * 14)) : 0
      box(-3, -6 + tuck, 8, 6 - tuck, ink)
      box(-3, -5 + tuck, 7, 5 - tuck, cream)
      box(-5, -7 + tuck, 5, 5, cream)
      for (const a of [-4, -1]) {
        box(a, -9 + tuck, 2, 3, cream)
        box(a + Math.sign(ears), -11 + tuck + Math.abs(ears), 2, 3, cream)
        box(a, -9 + tuck, 1, 2, '#ffa3ac')
      }
      box(-4, -6 + tuck, 1, 1, ink)
      box(4, -4, 2, 2, 'white')
      if (playing) box(1, -1, 4, 1, cream)
    } else {
      const fur = season === 'Autumn' ? '#ee6a32' : '#d36638'
      const bow = Math.round(3 * arc(0, 0.44))
      const wag = playing ? Math.sin(t * 19) * 3 : Math.sin(t * 2)
      for (let i = 0; i < 6; i++)
        box(i + 2, -4 + (i * (wag - 2)) / 5, 1, 3, i >= 4 ? cream : fur)
      box(-4, -5, 8, 4, fur)
      for (const a of [-4, 2]) box(a, -2, 2, 2, ink)
      box(-6, -7 + bow, 6, 5, fur)
      for (const a of [-6, -2]) box(a, -9 + bow, 2, 3, fur)
      box(-7, -4 + bow, 4, 2, cream)
      box(-7, -4 + bow, 1, 1, ink)
      box(-5, -6 + bow, 1, 1, ink)
    }
    if (age < 2.4 && !reduced.matches) {
      const rise = Math.round(5 * age)
      brush.globalAlpha = Math.min(1, (2.4 - age) * 3)
      box(-3, -17 - rise, 2, 1, '#ff7186')
      box(0, -17 - rise, 2, 1, '#ff7186')
      for (let i = 0; i < 3; i++)
        box(-3 + i, -16 + i - rise, 5 - 2 * i, 1, '#ff7186')
    }
  })
}
