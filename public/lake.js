const journal = document.querySelector('dialog')
const field = (id) => document.getElementById(id)
const weather = field('weather')
const season = field('season')
const secrets = {
  fire: ['Light the fire', 'Keeper of the flame'],
  wave: ['Say hello to Poe', 'A friendly face'],
  fish: ['Visit Poe again', 'Catch of the day'],
  stars: ['Catch a shooting star', 'Meteor shower'],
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
  const sx = active ? x : w * 0.71,
    sy = active ? y : h * 0.11
  spot('wish', sx, sy)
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
    ctx.fillRect(Math.round(x) - 2, Math.round(y), 5, 1)
    ctx.fillRect(Math.round(x), Math.round(y) - 2, 1, 5)
  }
  streak(sx, sy, active ? 20 : 1)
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
    const rough = Math.round(0.45 * Math.sin(i * 0.49) + 0.55 * Math.sin(i * 0.23))
    const left = i < x + 45
    if (!left && i < right - 32) continue
    const drop = left ? Math.max(0, i - x - 24) : Math.max(0, right - i - 8)
    const edge = (left ? y : bank) + Math.round(drop * 0.63 + drop ** 2 * 0.06) + rough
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
  spot('poe', x - 24, y - 10)
  spot('fire', x, y - 7)
  spot('deer', right, bank - 9)
  drawCamp(
    ctx,
    x,
    y,
    t,
    burning,
    activity,
    reduced.matches ? (activity === 'fish' ? 7.3 : 1) : age,
  )
  // Deer dips its muzzle, then looks up.
  const dip = t - startled < 3 ? 0 : (1 - Math.cos(t * 1.2)) * 0.5
  const coat = '#7e4545',
    light = '#e09368'
  box(right - 5, bank - 11, 15, 7, ink)
  box(right - 4, bank - 11, 13, 5, coat)
  box(right - 4, bank - 11, 12, 1, light)
  for (const a of [-4, 0, 6, 9]) box(right + a, bank - 6, 1, 7, ink)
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
  const jump = (t + 1) % 6
  const pool = Math.round(w * 0.654),
    surface = Math.round(h * 0.835)
  if (jump < 1.2) {
    const p = jump / 1.2
    const fx = pool + p * 19 - 10,
      fy = surface - 48 * p * (1 - p)
    box(fx, fy, 6, 3, '#253152')
    box(fx, fy, 5, 1, '#9fece2')
    box(fx - 2, fy - 1, 2, 4, ink)
  } else if (jump < 2.4) {
    const spread = (jump - 1.2) * 9
    box(pool + 9 - spread, surface, spread * 2, 1, '#fff9c9')
  }
  // A pair of birds glides down onto the lake, rests, and takes off.
  for (let i = 0; i < 2; i++) {
    const p = (t + i * 0.5) % 18
    const air = Math.max(0, 5 - p, p - 12)
    const bx = w * 0.55 + i * 10 + air * air * 2,
      by = h * 0.79 - air * air * 3
    const wing = air ? Math.round(Math.sin(t * 8)) : 0
    box(bx, by, 5, 2, ink)
    box(bx - 1, by - 1, 2, 2, ink)
    if (air) box(bx + 2, by - 1 + wing, 4, 1, ink)
    else box(bx - 2, by + 3, 9, 1, '#fff3c488')
  }
  atmosphere(t, w, h, seasonNow)
}
function atmosphere(t, w, h, seasonNow) {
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
