const journal = document.getElementById('diary')
const field = (id) => document.getElementById(id)
const weather = field('weather')
const season = field('season')
const secrets = {
  cap: ['Find the glowing mushroom', 'Fungi friend'],
  fossil: ['Unearth a fossil', 'Fossil hunter'],
  gem: ['Tap the purple crystal', 'Crystal collector'],
  chest: ['Open the buried chest', 'Deep digger'],
  treasure: ['Search every game', 'Treasure hunter'],
  fire: ['Light the fire', 'Keeper of the flame'],
  wave: ['Say hello to Poe', 'A friendly face'],
  fish: ['Visit Poe again', 'Catch of the day'],
  stars: ['Wish on the brightest star', 'Meteor shower'],
  bluecat: ['Pet the blue-eyed cat', 'Blue eyes'],
  tabby: ['Pet the brown tabby', 'Tiger stripes'],
  stag: ['Meet the winter deer', 'Forest friend'],
  rabbit: ['Greet the spring rabbit', 'Spring in your step'],
  fox: ['Greet the summer or autumn fox', 'Fox play'],
  owl: ['Greet the winter owl', 'Winter wings'],
}
let found = new Set()
try {
  found = new Set(JSON.parse(localStorage.getItem('poe-discoveries') || '[]'))
  for (const key of found) if (!Object.hasOwn(secrets, key)) found.delete(key)
  saveField('discoveries', JSON.stringify([...found]))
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
  refreshJournal()
  field('discovery').textContent = '✦ ' + secrets[key][1]
  clearTimeout(notice)
  notice = setTimeout(() => (field('discovery').textContent = ''), 3400)
}
function refreshJournal() {
  field('count').textContent = found.size + ' / ' + Object.keys(secrets).length
  journal.querySelector('ul').replaceChildren(
    ...Object.entries(secrets).map(([key, labels]) => {
      const item = document.createElement('li')
      item.classList.toggle('found', found.has(key))
      item.textContent = found.has(key) ? '✦ ' + labels[1] : '◇ ' + labels[0]
      return item
    }),
  )
}
field('climate').onclick = () => field('settings').showModal()
field('journal').onclick = () => {
  const portrait = field('portrait').getContext('2d')
  portrait.clearRect(0, 0, 40, 36)
  portrait.save()
  drawPoe(portrait, 42, 30, 1, false, 'wave', 0.65)
  portrait.restore()
  journal.scrollTop = 0
  refreshJournal()
  journal.showModal()
}
for (const panel of [journal, field('settings'), field('letter')])
  panel.onclick = (e) => {
    if (e.target === panel) {
      const box = panel.getBoundingClientRect()
      if (
        e.clientX < box.left ||
        e.clientX > box.right ||
        e.clientY < box.top ||
        e.clientY > box.bottom
      )
        panel.close()
    }
  }
let fadeUntil = 0
let previousWeather = weather.value
let currentWeather = weather.value
let weatherStart = -2000
for (const select of [season, weather])
  select.onchange = () => {
    saveField(select.id, select.value)
    if (select === weather) {
      previousWeather = currentWeather
      currentWeather = weather.value
      weatherStart = performance.now()
    }
    fadeUntil = performance.now() + 1650
    render(performance.now())
    paintCovers()
  }
field('sounds').checked = false
field('sounds').onchange = (event) => {
  setAmbience(event.target.checked)
  render(performance.now())
}
field('bottle').onclick = () => field('letter').showModal()
for (const button of document.querySelectorAll('.spot')) {
  for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
    button.addEventListener(event, () => {
      if (reduced.matches) requestAnimationFrame(render)
    })
  }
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
const spriteLayer = document.createElement('canvas')
spriteLayer.width = 176
spriteLayer.height = 120
const sprite = spriteLayer.getContext('2d')
function isHighlighted(id) {
  const hovered = document.querySelector('.spot:hover')
  return hovered ? hovered.id === id : field(id).matches(':focus-visible')
}
function highlight(id, x, y, draw) {
  const hot = isHighlighted(id)
  sprite.clearRect(0, 0, 176, 120)
  sprite.save()
  sprite.translate(88 - x, 64 - y)
  draw(sprite)
  sprite.restore()
  ctx.save()
  ctx.shadowColor = hot ? '#ffdc72' : '#ffe8aa8a'
  ctx.shadowBlur = hot ? 8 : 4
  ctx.drawImage(spriteLayer, x - 88, y - 64)
  if (hot) ctx.drawImage(spriteLayer, x - 88, y - 64)
  ctx.shadowBlur = 2
  ctx.shadowColor = hot ? '#fffbe6' : '#fffbe680'
  ctx.drawImage(spriteLayer, x - 88, y - 64)
  ctx.restore()
}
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
  const hot = isHighlighted('wish')
  const radius = (hot ? 19 : 13) + pulse * 3
  const glow = ctx.createRadialGradient(
    sx + 0.5,
    sy + 0.5,
    0,
    sx + 0.5,
    sy + 0.5,
    radius,
  )
  glow.addColorStop(0, '#ffffe8')
  glow.addColorStop(0.19, '#ffdc72ee')
  glow.addColorStop(0.48, '#ff97567d')
  glow.addColorStop(1, '#ff906300')
  ctx.save()
  ctx.globalAlpha = hot ? 1 : (0.84 + pulse * 0.16) * (1 - phase * 0.47)
  ctx.fillStyle = glow
  ctx.fillRect(sx - radius, sy - radius, radius * 2 + 1, radius * 2 + 1)
  ctx.restore()
  highlight('wish', sx, sy, (ctx) => {
    ctx.translate(sx, sy)
    ctx.fillStyle = '#ffffff'
    ctx.globalAlpha = 0.87 + pulse * 0.13
    ctx.fillRect(0, -1, 1, 3)
    ctx.globalAlpha = 0.3 + pulse * 0.65
    ctx.fillRect(-1, 0, 3, 1)
    ctx.globalAlpha = pulse * 0.8
    ctx.fillRect(0, -2, 1, 1)
    ctx.fillRect(0, 2, 1, 1)
    ctx.globalAlpha = pulse * 0.4
    ctx.fillRect(-1, -1, 3, 3)
    ctx.globalAlpha = 1
    ctx.fillRect(0, 0, 1, 1)
  })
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

  const x = campX(w),
    y = Math.round(h * 0.89)
  const right = Math.round(w * 0.86),
    bank = Math.round(h * 0.856)
  const ink = '#100e21'
  let brush = ctx
  function box(a, b, width, height, color) {
    brush.fillStyle = color
    brush.fillRect(
      Math.round(a),
      Math.round(b),
      Math.round(width),
      Math.round(height),
    )
  }
  const age = t - began
  if (activity === 'fish' && age >= 7) unlock('fish')
  if (age > 10) activity = 'idle'
  field('poe').hidden = activity === 'fish' && !reduced.matches && age < 10
  const hollow = diaryTreeX(w)
  spot('journal', hollow, y - 28)
  const peek = isHighlighted('journal')
  ctx.save()
  ctx.translate(hollow, y - 22)
  ctx.beginPath()
  ctx.rect(-6, -15, 12, 16)
  ctx.clip()
  ctx.translate(0, peek ? -3 : 0)
  ctx.shadowColor = '#ffcf77'
  ctx.shadowBlur = peek ? 4 : 1
  // Linen journal with binding rings, lined label, elastic and ribbon.
  box(-5, -10, 10, 12, '#23465a')
  ctx.shadowBlur = 0
  box(-4, -10, 9, 10, '#36898a')
  box(-3, -9, 7, 8, '#52b4ac')
  for (const row of [-9, -6, -3]) box(-6, row, 3, 1, '#ffd787')
  box(-2, -8, 5, 4, '#ffebbe')
  box(-1, -7, 3, 1, '#905544')
  box(3, -10, 1, 10, '#803b48')
  box(-4, 0, 9, 1, '#ffdfa3')
  box(1, 0, 1, 3, '#ec6146')
  ctx.restore()
  spot('pack', x - 53, y - 8)
  for (const [id, center, inset] of [['journal', hollow, 54], ['pack', x - 53, 51]]) {
    field(id).style.setProperty('--label-shift', `max(0px, ${inset}px - ${100 * center / w}vw)`)
  }
  field('pack').style.width = 1800 / w + '%'
  field('pack').style.height = 2100 / h + '%'
  spot('poe', activity === 'fish' && reduced.matches ? x + 41 : x - 35, y - 11)
  field('poe').style.width = 'min(48px,' + 1900 / w + '%)'
  spot('fire', x, y - (burning ? 8 : 1.5))
  const logs = field('fire')
  logs.style.width = 'max(40px,' + 2000 / w + '%)'
  logs.style.height = burning
    ? 'max(40px,' + 2000 / h + '%)'
    : 'max(20px,' + 900 / h + '%)'
  const greeting = t - startled
  const hop =
    !reduced.matches && greeting < 0.65
      ? Math.round(11 * Math.sin((Math.PI * greeting) / 0.65))
      : 0
  const deerVisible = seasonNow === 'Winter'
  field('deer').hidden = !deerVisible
  if (deerVisible) spot('deer', right - 2, bank - 11 - hop)
  drawGuest(w, h, t, seasonNow)
  drawBottle(t, w, h)
  drawCamp(
    ctx,
    x,
    y,
    t,
    burning,
    activity,
    reduced.matches ? (activity === 'fish' ? 7.3 : 1) : age,
  )
  drawCats(x, y, t)
  if (deerVisible)
    highlight('deer', right, bank, (layer) => {
      brush = layer
      brush.translate(0, -hop)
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
    })
  brush = ctx
  if (deerVisible && greeting < 2.5) {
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
  updateAmbience(
    weatherType(t, seasonNow, currentWeather),
    night,
    burning,
    seasonNow,
  )
  atmosphere(ctx, t, w, h, seasonNow)
}
function atmosphere(ctx, t, w, h, seasonNow) {
  const fade = reduced.matches
    ? 1
    : Math.min(1, (performance.now() - weatherStart) / 1650)
  if (fade < 1) paintWeather(ctx, t, w, h, seasonNow, previousWeather, 1 - fade)
  paintWeather(ctx, t, w, h, seasonNow, currentWeather, fade)
}
function weatherType(t, seasonNow, mode) {
  const stage = Math.floor(t / 20) % 6
  return mode === 'auto'
    ? [
        'Clear',
        'Fog',
        'Clear',
        seasonNow === 'Winter' ? 'Snow' : 'Rain',
        'Clear',
        'Storm',
      ][stage]
    : mode
}
function paintWeather(ctx, t, w, h, seasonNow, mode, opacity) {
  const type = weatherType(t, seasonNow, mode)
  ctx.save()
  const fade =
    opacity *
    (mode === 'auto' ? Math.min(1, (t % 20) / 3, (20 - (t % 20)) / 3) : 1)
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
    ctx.globalAlpha = particle ? opacity * 0.7 : fade * 0.47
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
const coverColors = {
  Spring: ['#ff8fb9', '#ffe0ed'],
  Summer: ['#a6de72', '#e5ff9e'],
  Autumn: ['#ee6332', '#ffbc51'],
  Winter: ['#b6d5ff', '#edfaff'],
}
function prepareCover(cover) {
  const layer = document.createElement('canvas')
  layer.width = 240
  layer.height = 135
  layer.setAttribute('aria-hidden', 'true')
  cover.append(layer)
  const brush = layer.getContext('2d')
  if (cover.closest('.cards, .backpack, .holdout, .wirebound, .fish, .isles, .pixel, .colony, .front, .prison')) {
    const wirebound = cover.closest('.wirebound')
    const deck = cover.closest('.cards')
    const backpack = cover.closest('.backpack')
    const paint = wirebound ? paintWireboundCover
      : deck ? paintCardsCover
      : backpack ? paintBackpackCover
      : cover.closest('.holdout') ? paintHoldoutCover
      : cover.closest('.front') ? paintFrontCover
      : cover.closest('.prison') ? paintPrisonCover
      : cover.closest('.colony') ? paintColonyCover
      : cover.closest('.pixel') ? paintPixelCover
      : cover.closest('.isles') ? paintIslesCover : paintFishCover
    const touch = matchMedia('(hover: none), (pointer: coarse)')
    let elapsed = 0
    let previous = 0
    return (t, current) => {
      const playing = touch.matches
        ? cover.classList.contains('in-view')
        : cover.closest('.project').matches(':hover,:focus-within')
      if (playing && !reduced.matches)
        elapsed += Math.max(0, Math.min(0.1, t - previous))
      previous = t
      paint(brush, elapsed, phase, current)
      if (!wirebound && !backpack && !deck) atmosphere(brush, t, 240, 135, current)
    }
  }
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
  const project = hearth ? 'hearth' : vortex ? 'vortex' : 'bender'
  const artwork = scenery(240, 135, (brush, key) => {
    const [current, theme] = key.split('/')
    drawCardSeason(brush, project, current, theme === 'night')
    brush.fillStyle = {
      Spring: '#ff96ce19',
      Summer: '#ffe5780d',
      Autumn: '#ff681c21',
      Winter: '#94cbff1c',
    }[current]
    brush.fillRect(0, 0, 240, 135)
    const winter = current === 'Winter'
    const colors = coverColors[current]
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
  })
  return (t, current) => {
    brush.clearRect(0, 0, 240, 135)
    artwork(brush, current + '/' + (night ? 'night' : 'sunset'))
    const winter = current === 'Winter'
    const colors = coverColors[current]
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
function drawBottle(t, w, h) {
  const left = w < 190 ? w * 0.5 : Math.max(campX(w) + 51, w * 0.505)
  const right = Math.max(left + 5, w * (w < 190 ? 0.6 : 0.655))
  const x = Math.round(left + (right - left) * (0.5 + 0.5 * Math.sin(t * 0.19)))
  // Match the lake's wave speed. The glass dips into the surface as it rolls.
  const surface = Math.round(h * (w < 255 ? 0.81 : 0.85))
  const swell = Math.sin(
    t * 1.6 + (surface - Math.floor(h * 0.74)) * 0.8 + x * 0.04,
  )
  const y = surface + Math.round(swell * 1.4)
  spot('bottle', x, y - 3)
  const hot = isHighlighted('bottle')
  const colors = {
    k: '#29203f',
    c: '#c47754',
    g: '#69c7ba',
    w: '#ecfff8',
    p: '#ffdfab',
    s: '#34677c',
    r: '#b97856',
  }
  const rows = [
    '          kk ',
    '         kcck',
    '        kwgk ',
    '    kkkkwsk  ',
    '   kwggggk   ',
    '  kwgpppsk   ',
    ' kwgprpgsk   ',
    ' kgpprgsk    ',
    ' kggggsk     ',
    '  ksssk      ',
  ]
  ctx.save()
  if (hot) {
    ctx.shadowBlur = 4
    ctx.shadowColor = '#ffeac2'
  }
  for (const [j, row] of rows.entries()) {
    for (let i = 0; i < row.length; i++) {
      const color = colors[row[i]]
      if (!color) continue
      const depth =
        j - 7 + Math.round((i - 5) * Math.cos(t * 1.6) * 0.15 + 0.6 * swell)
      ctx.fillStyle = color
      ctx.globalAlpha = depth < 0 ? 1 : depth === 0 ? 0.57 : 0.18
      ctx.fillRect(x + i - 6, y + depth, 1, 1)
      if (depth < 0 && depth > -6) {
        ctx.globalAlpha = 0.14 * (1 + depth / 6)
        ctx.fillRect(
          x + i - 6 + Math.round(Math.sin(t * 2 + depth) * 1.6),
          y + 1 - depth,
          1,
          1,
        )
      }
    }
  }
  ctx.restore()
}
