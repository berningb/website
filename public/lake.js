const journal = document.querySelector('dialog')
const field = (id) => document.getElementById(id)
const weather = field('weather')
const season = field('season')
const secrets = {
  fire: ['Light the fire', 'Keeper of the flame'],
  wave: ['Say hello to Poe', 'A friendly face'],
  fish: ['Visit Poe again', 'Catch of the day'],
  stars: ['Wish on the brightest star', 'Meteor shower'],
  stag: ['Meet the deer by the lake', 'Forest friend'],
}
let found = new Set()
try {
  found = new Set(JSON.parse(localStorage.getItem('poe-discoveries') || '[]'))
  for (const select of [season, weather]) {
    select.value = localStorage.getItem('poe-' + select.id) || 'auto'
    if (!select.value) select.selectedIndex = 0
  }
} catch {}
function saveField(key, value) {
  try {
    localStorage.setItem('poe-' + key, value)
  } catch {}
}
function seasonName() {
  return season.value === 'auto'
    ? ['Winter', 'Spring', 'Summer', 'Autumn'][
        Math.floor(((new Date().getMonth() + 1) % 12) / 3)
      ]
    : season.value
}
let notice
function unlock(key) {
  if (found.has(key)) return
  found.add(key)
  saveField('discoveries', JSON.stringify([...found]))
  field('discovery').textContent = '✦ ' + secrets[key][1]
  clearTimeout(notice)
  notice = setTimeout(() => (field('discovery').textContent = ''), 3400)
}
field('journal').onclick = () => {
  journal.querySelector('ul').replaceChildren(
    ...Object.entries(secrets).map(([key, labels]) => {
      const item = document.createElement('li')
      item.classList.toggle('found', found.has(key))
      item.textContent = found.has(key) ? '✦ ' + labels[1] : '◇ ' + labels[0]
      return item
    }),
  )
  journal.showModal()
}
journal.onclick = (e) => {
  if (e.target === journal) {
    const box = journal.getBoundingClientRect()
    if (
      e.clientX < box.left ||
      e.clientX > box.right ||
      e.clientY < box.top ||
      e.clientY > box.bottom
    )
      journal.close()
  }
}
for (const select of [season, weather])
  select.onchange = () => {
    saveField(select.id, select.value)
    rebuild()
  }
let burning = false
let activity = 'idle'
let nextAction = found.has('wave') ? 'fish' : 'wave'
let began = -20
let shower = -10
let startled = -10
function label(id, text) {
  const el = field(id)
  el.title = text
  el.setAttribute('aria-label', text)
}
field('fire').onclick = () => {
  burning = !burning
  if (burning) unlock('fire')
  label('fire', burning ? 'Put out campfire' : 'Light campfire')
  render(performance.now())
}
field('poe').onclick = () => {
  if (activity === 'fish' && elapsed - began < 10 && !reduced.matches) return
  activity = nextAction
  nextAction = activity === 'wave' ? 'fish' : 'wave'
  began = elapsed
  if (activity === 'wave') {
    unlock('wave')
    label('poe', 'Go fishing with Poe')
  } else {
    label('poe', 'Wave to Poe')
    if (reduced.matches) unlock('fish')
  }
  render(performance.now())
}
if (found.has('wave')) label('poe', 'Go fishing with Poe')
field('wish').onclick = () => {
  shower = elapsed
  unlock('stars')
  render(performance.now())
}
field('deer').onclick = () => {
  startled = elapsed
  unlock('stag')
  render(performance.now())
}
let lastSpark = 0
document.addEventListener('pointermove', (event) => {
  if (
    event.pointerType !== 'mouse' ||
    reduced.matches ||
    event.timeStamp - lastSpark < 75
  )
    return
  lastSpark = event.timeStamp
  const spark = document.createElement('i')
  spark.className = 'spark'
  spark.textContent = '+'
  spark.style.left = event.clientX + 4 + 'px'
  spark.style.top = event.clientY + 6 + 'px'
  document.body.append(spark)
  setTimeout(() => spark.remove(), 500)
})
function spot(id, x, y) {
  const el = field(id)
  el.style.left = (x / canvas.width) * 100 + '%'
  el.style.top = (y / canvas.height) * 100 + '%'
}
function drawStars(t, w, h) {
  const age = (t + 2) % 9
  const progress = Math.min(1, age / 3)
  const x = w * (0.78 - 0.36 * progress),
    y = h * (0.045 + 0.09 * progress)
  const active = age <= 3 && !reduced.matches
  const sx = Math.round(w * 0.69)
  const sy = Math.round(h * 0.1)
  spot('wish', sx, sy)
  const pulse = (1 + Math.sin(t * 2.8)) / 2
  ctx.save()
  ctx.translate(sx, sy)
  ctx.fillStyle = '#fff5c4'
  ctx.globalAlpha = 0.65 + pulse * 0.35
  ctx.fillRect(0, -1, 1, 3)
  ctx.globalAlpha = 0.3 + pulse * 0.65
  ctx.fillRect(-1, 0, 3, 1)
  ctx.globalAlpha = pulse * 0.8
  ctx.fillRect(0, -2, 1, 1)
  ctx.fillRect(0, 2, 1, 1)
  ctx.globalAlpha = pulse * 0.4
  ctx.fillRect(-1, -1, 3, 3)
  ctx.restore()
  function streak(x, y, length) {
    for (let i = 0; i < length; i++) {
      ctx.globalAlpha = 1 - i / length
      ctx.fillStyle = '#fff7d4'
      ctx.fillRect(
        Math.round(x + i),
        Math.round(y - (i * h * 0.09) / (w * 0.36)),
        2,
        1,
      )
    }
    ctx.globalAlpha = 1
    ctx.fillRect(Math.round(x), Math.round(y), 2, 2)
  }
  if (active) streak(x, y, 20)
  const since = t - shower
  if (since < 5)
    for (let i = 0; i < 18; i++) {
      const p = reduced.matches ? 0.3 : (since - i * 0.19) / 1.5
      if (p >= 0 && p < 1)
        streak(
          w * (((i * 0.377) % 1) + 0.2 - p * 0.4),
          h * (0.02 + (0.2 * (i % 4)) / 4 + p * 0.22),
          24,
        )
    }
}
function lake(t) {
  const { width: w, height: h } = canvas
  const seasonNow = seasonName()
  const winter = seasonNow === 'Winter'
  const x = Math.round(w * 0.34),
    y = Math.round(h * 0.89)
  const right = Math.round(w * 0.86),
    bank = Math.round(h * 0.856)
  const ink = '#100e21'
  function box(a, b, width, height, color) {
    ctx.fillStyle = color
    ctx.fillRect(
      Math.round(a),
      Math.round(b),
      Math.round(width),
      Math.round(height),
    )
  }
  const rim = {
    Spring: '#b7688e',
    Autumn: '#c67846',
    Winter: '#a8acc9',
    Summer: '#4b7963',
  }[seasonNow]
  for (let i = 0; i < w; i++) {
    const rough = Math.round(
      0.45 * Math.sin(i * 0.49) + 0.55 * Math.sin(i * 0.23),
    )
    const left = i < x + 45
    if (!left && i < right - 32) continue
    const drop = left ? Math.max(0, i - x - 24) : Math.max(0, right - i - 8)
    const edge =
      (left ? y : bank) + Math.round(drop * 0.63 + drop ** 2 * 0.06) + rough
    if (edge >= h) continue
    box(i, edge, 1, h - edge, ink)
    if ((left && i > x - 42) || (!left && i < right + 17)) {
      box(i, edge, 1, 1 + (i % 4 === 0), rim)
      if (i % 7 === 0 && drop === 0) box(i, edge - 2, 1, 3, rim)
      if (i % 3 === 0) box(i, edge + 4 + (i % 5), 3, 1, '#382849')
    }
  }
  // A small flowering or snow-tipped tree above camp.
  const treeX = x - 48
  const bark = '#201629'
  box(treeX - 2, y - 37, 4, 41, bark)
  const leaves = {
    Spring: ['#965081', '#ffb4c5'],
    Summer: ['#264750', '#5e9873'],
    Autumn: ['#9c3541', '#ef8749'],
    Winter: ['#343154', '#b8c9ef'],
  }[seasonNow]
  for (let j = 0; j < 12; j++) {
    const side = j % 2 === 0 ? 1 : -1
    const size = 14 - j
    for (let k = 0; k < size; k++) {
      const top = y - 15 - j * 2 - k * 0.58
      box(treeX + side * k, top, 2, 2, bark)
      if (k > size * 0.45) {
        const crown = top - 3 - Math.round(Math.cos(k * 4 + j) * 2)
        box(treeX + side * k, crown, 3, 5, leaves[0])
        box(treeX + side * k, crown, 2, winter ? 1 : 2, leaves[1])
      }
    }
  }
  const age = t - began
  if (activity === 'fish' && age >= 7) unlock('fish')
  if (age > 10) activity = 'idle'
  field('poe').hidden = activity === 'fish' && !reduced.matches && age < 10
  spot('poe', x - 24, y - 10)
  spot('fire', x, y - 7)
  const greeting = t - startled
  const hop =
    !reduced.matches && greeting < 0.65
      ? Math.round(11 * Math.sin((Math.PI * greeting) / 0.65))
      : 0
  spot('deer', right - 2, bank - 11 - hop)
  drawCamp(
    ctx,
    x,
    y,
    t,
    burning,
    activity,
    reduced.matches ? (activity === 'fish' ? 7.3 : 1) : age,
  )
  ctx.save()
  ctx.translate(0, -hop)
  // Deer dips its muzzle, then looks up.
  const dip = t - startled < 3 ? 0 : (1 - Math.cos(t * 1.2)) * 0.5
  const coat = '#7e4545',
    light = '#e09368'
  box(right - 5, bank - 11, 15, 7, ink)
  box(right - 4, bank - 11, 13, 5, coat)
  box(right - 4, bank - 11, 12, 1, light)
  for (const a of [-4, 0, 6, 9]) {
    const tuck = hop > 3 ? 3 : 0
    box(right + a, bank - 6, 1, 7 - tuck, ink)
    if (tuck) box(right + a - 2, bank - tuck, 3, 1, ink)
  }
  box(right + 9, bank - 12, 2, 3, '#ffe6ad')
  for (let i = 0; i <= 7; i++)
    box(
      right - 5 - i * (0.45 + dip * 0.52),
      bank - 11 + i * (dip * 2.38 - 1),
      4,
      4,
      coat,
    )
  const hx = right - 10 - dip * 4,
    hy = bank - 19 + dip * 17
  box(hx, hy, 6, 5, coat)
  box(hx - 2, hy + 3, 4, 2, ink)
  box(hx + 1, hy + 1, 1, 1, '#fff3bb')
  box(hx + 4, hy - 2, 2, 3, light)
  for (const d of [0, 4]) {
    box(hx + d, hy - 6, 1, 6, ink)
    box(hx + d - 2, hy - 5, 3, 1, ink)
    box(hx + d - 2, hy - 7, 1, 2, ink)
  }
  ctx.restore()
  if (greeting < 2.5) {
    const heartY = bank - 45 - Math.round(greeting * 6)
    ctx.globalAlpha = Math.min(1, (2.5 - greeting) * 2)
    const red = '#ff667d'
    box(right - 6, heartY, 3, 2, red)
    box(right - 2, heartY, 3, 2, red)
    for (let i = 0; i < 4; i++)
      box(right - 6 + i, heartY + 2 + i, 7 - i * 2, 1, red)
    box(right - 5, heartY + 1, 1, 1, '#fff0d0')
    ctx.globalAlpha = 1
  }
  atmosphere(ctx, t, w, h, seasonNow)
}
function atmosphere(ctx, t, w, h, seasonNow) {
  const stage = Math.floor(t / 20) % 6
  const type =
    weather.value === 'auto'
      ? [
          'Clear',
          'Fog',
          'Clear',
          seasonNow === 'Winter' ? 'Snow' : 'Rain',
          'Clear',
          'Storm',
        ][stage]
      : weather.value
  ctx.save()
  const fade =
    weather.value === 'auto'
      ? Math.min(1, (t % 20) / 3, (20 - (t % 20)) / 3)
      : 1
  if (type === 'Fog' || type === 'Storm') {
    for (let k = 0; k < 5; k++) {
      ctx.save()
      ctx.translate(
        w * (0.5 + 0.46 * Math.cos(t * 0.18 + k)),
        h * (0.57 + k * 0.055),
      )
      ctx.scale(w * 0.62, h * 0.095)
      const mist = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
      mist.addColorStop(0, type === 'Fog' ? '#ddedff99' : '#8895c66b')
      mist.addColorStop(1, '#cad6ff00')
      ctx.globalAlpha = fade
      ctx.fillStyle = mist
      ctx.fillRect(-1, -1, 2, 2)
      ctx.restore()
    }
  }
  if (type === 'Storm' && !reduced.matches) {
    const bolt = t % 11
    if (bolt < 0.65) {
      ctx.globalAlpha = fade * (1 - bolt / 0.65)
      ctx.fillStyle = '#dadfff'
      for (let i = 0; i < h * 0.25; i++)
        ctx.fillRect(
          Math.round(w * 0.87 - i * 0.25 + Math.sin(i * 0.24) * 3),
          Math.round(h * 0.16 + i),
          2,
          1,
        )
    }
  }
  const rain = type === 'Rain' || type === 'Storm'
  const snow = type === 'Snow'
  const color = {
    Spring: '#ffc1db',
    Summer: '#ffeb8b',
    Autumn: '#ffa95c',
    Winter: '#e8faff',
  }[seasonNow]
  for (let i = 0; i < w * 0.56; i++) {
    const particle = i < w * 0.055
    if (!rain && !snow && !particle) break
    const fall = rain && !particle ? 170 : 9 + (i % 11)
    const x =
      (i * 73.3 + t * (rain && !particle ? -28 : 3) + Math.sin(t + i) * 4) % w
    const y = (i * 47.7 + t * fall) % h
    ctx.globalAlpha = particle ? 0.7 : fade * 0.47
    ctx.fillStyle = particle ? color : '#daecff'
    ctx.fillRect(
      Math.floor((x + w) % w),
      Math.floor(y),
      particle && seasonNow !== 'Winter' ? 2 : 1,
      rain && !particle ? 6 : 1,
    )
  }
  ctx.restore()
}

// The scenery and sprite sheets share the same 240 × 135 pixel grid.
function prepareCover(cover) {
  const layer = document.createElement('canvas')
  layer.width = 240
  layer.height = 135
  layer.setAttribute('aria-hidden', 'true')
  cover.append(layer)
  const brush = layer.getContext('2d')
  const hearth = cover.closest('.hearth')
  const vortex = cover.closest('.vortex')
  const ledges = []
  if (hearth) {
    // Match the cottage roof ridges and slopes.
    for (const [x, y, size] of [
      [46, 42, 1],
      [196, 52, 0.54],
    ]) {
      for (let i = 0; i < 32 * size; i++) ledges.push([x + i, y])
      for (let i = 0; i < 34 * size; i++) {
        ledges.push([x - 2 - Math.floor(i * 0.69), y + i])
        ledges.push([x + 32 * size + Math.floor(i * 0.72), y + i])
      }
    }
    for (let i = 0; i < 16; i++)
      ledges.push([165 - i, 34 + i], [165 + i, 34 + i])
  } else if (vortex) {
    for (const [x, y] of [
      [90, 58],
      [150, 58],
      [120, 71],
      [30, 84],
      [90, 84],
      [150, 84],
      [210, 84],
      [60, 97],
      [120, 97],
      [180, 97],
    ]) {
      for (let i = -12; i <= 12; i++)
        ledges.push([x + i, y - 11 + Math.max(0, Math.abs(i) - 9)])
    }
  } else {
    for (let i = -76; i <= 76; i++) {
      ledges.push([120 + i, 111 - Math.max(0, Math.abs(i) - 45) / 1.9])
    }
    for (const x of [21, 34, 195, 210])
      for (let i = 0; i < 10; i++) ledges.push([x + i, 53])
  }
  return (t, current) => {
    brush.clearRect(0, 0, 240, 135)
    brush.fillStyle = {
      Spring: '#ff96ce19',
      Summer: '#ffe5780d',
      Autumn: '#ff681c21',
      Winter: '#94cbff1c',
    }[current]
    brush.fillRect(0, 0, 240, 135)
    const winter = current === 'Winter'
    const colors = {
      Spring: ['#ff8fb9', '#ffe0ed'],
      Summer: ['#a6de72', '#e5ff9e'],
      Autumn: ['#ee6332', '#ffbc51'],
      Winter: ['#b6d5ff', '#edfaff'],
    }[current]
    for (const [i, [x, y]] of ledges.entries()) {
      if (!winter && i % 7 !== 0) continue
      brush.fillStyle = colors[i % 3 === 0 ? 0 : 1]
      brush.fillRect(
        Math.round(x),
        Math.round(y),
        winter ? 1 : 2,
        1 + (i % 5 === 0 ? 1 : 0),
      )
    }
    for (let i = 0; i < 15; i++) {
      const x = Math.floor((i * 67 + t * 6 + 4 * Math.sin(t + i)) % 240)
      const y = Math.floor((i * 39 + t * (5 + (i % 7))) % 135)
      brush.fillStyle = colors[i % 2]
      brush.globalAlpha = 0.65 + 0.3 * Math.sin(t * 2 + i)
      brush.fillRect(x, y, winter || current === 'Summer' ? 1 : 2, 1)
      if (current === 'Autumn' || current === 'Spring')
        brush.fillRect(x + 1, y + 1, 1, 1)
    }
    brush.globalAlpha = 1
    atmosphere(brush, t, 240, 135, current)
  }
}
