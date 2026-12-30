const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const toggle = document.querySelector('button')
let night = document.documentElement.classList.contains('night')

function syncTheme() {
  document.documentElement.classList.toggle('night', night)

  toggle.title = night ? 'Switch to sunset' : 'Switch to night'
  toggle.setAttribute('aria-label', toggle.title)
}
syncTheme()

function buildScene(night, ctx) {
  const mobile = canvas.clientWidth <= 760
  const scale = mobile ? 2 : Math.max(2, Math.round(canvas.clientWidth / 540))
  const w = (ctx.canvas.width = Math.round(canvas.clientWidth / scale))
  const h = (ctx.canvas.height = Math.round(canvas.clientHeight / scale))
  const coast = Math.floor(h * 0.74)
  const sun = Math.round(w * 0.72)
  const cy = Math.round(h * (mobile ? 0.56 : 0.46))
  const radius = Math.round(Math.min(w * 0.14, h * 0.17))
  let seed = 314
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function rect(x, y, width, height, color) {
    ctx.fillStyle = color
    ctx.fillRect(
      Math.round(x),
      Math.round(y),
      Math.ceil(width),
      Math.ceil(height),
    )
  }
  function gradient(start, end, colors) {
    const fill = ctx.createLinearGradient(0, start, 0, end)
    colors.forEach((color, i) =>
      fill.addColorStop(i / (colors.length - 1), color),
    )
    rect(0, start, w, end - start, fill)
  }

  const stars = Array.from({ length: Math.ceil(w * 0.47) }, () => ({
    x: random() * w,
    y: random() * cy,
    large: random() < 0.055,
  }))
  const clouds = []
  for (let i = 0; i < 36; i++) {
    const x = random() * w,
      y = cy + (random() - 0.32) * h * 0.31
    const size = random() * w * 0.12
    for (let j = 0; j < 7; j++) {
      clouds.push({
        x: x + random() * size,
        y: y - j * 0.65,
        length: size * random() + 3,
        speed: 0.6 + (i % 4) * 0.33,
      })
    }
  }
  const ripples = []
  for (let i = 0; i < w * 2; i++) {
    const y = random() * (h - coast)
    const x = random() * w,
      length = random() * 12
    const spread = (random() - random()) * (radius + y * 0.7)
    ripples.push({ x, y, length, spread, shine: random() * 9 })
  }

  // Bake the silhouette once so the forest stays still between frames.
  const terrainSeed = seed
  const paintLand = scenery(w, h, (brush, current) => {
    seed = terrainSeed
    function landRect(x, y, width, height, color) {
      brush.fillStyle = color
      brush.fillRect(
        Math.round(x),
        Math.round(y),
        Math.ceil(width),
        Math.ceil(height),
      )
    }
    function pine(x, y, size, color) {
      landRect(x, y - size, 1, size + 1, color)
      for (let j = 2; j < size * 0.91; j++) {
        const half = Math.floor(j * (0.08 + random() * 0.11))
        const row = y - size + j
        const tier = Math.max(3, Math.round(size / 5))
        let needle = color
        if (current === 'Winter' && size > 9) {
          const snow = night ? '#808fbc' : '#b6adcf'
          const shadow = night ? '#46507e' : '#756d99'
          for (let i = -half; i <= half; i++) {
            const bough = (j + size - Math.abs(i) * 1.1) % tier
            landRect(
              x + i,
              row,
              1,
              2,
              bough < 1.3 ? snow : bough < 3 ? shadow : color,
            )
          }
          continue
        } else if (current === 'Autumn' && size > 9 && j < size * 0.78) {
          const red = Math.sin(x * 2.5) > 0
          needle = red
            ? night
              ? '#932739'
              : '#b63426'
            : night
              ? '#b14d29'
              : '#e16120'
        }
        landRect(x - half, row, 2 * half + 1, 2, needle)
      }
    }
    const colors = night
      ? ['#494488', '#302d68', '#211c45', '#100e21']
      : ['#b54d75', '#73366d', '#392355', '#100e21']
    const foliage = {
      Spring: ['#75365e', '#3e2958'],
      Summer: ['#534068', '#20344c'],
      Autumn: ['#992e39', '#7b2b33'],
      Winter: ['#744569', '#39295a'],
    }
    if (!night) [colors[1], colors[2]] = foliage[current]
    colors.forEach((color, layer) => {
      const base = coast + [0, 2, 9, h - coast][layer]
      let noise = 0
      for (let x = 0; x < w; x++) {
        noise = noise * 0.94 + random() * 2 - 1
        const u = x / w
        const edge = Math.abs(u - 0.67)
        const ridge =
          Math.sin(u * 21 + layer * 3) * 0.05 + Math.sin(u * 48 + layer) * 0.022
        let depth = (edge * 0.56 + ridge + 0.07 - layer * 0.075) * h + noise
        if (layer === 3)
          depth = (Math.max(0.39 - u, u - 0.79, 0) * 0.55 + 0.025) * h + noise
        if (depth <= 0) continue
        const y = base - depth
        landRect(x, y, 1, depth + 1, color)
        if (current === 'Winter' && layer >= 2) {
          landRect(x, y, 1, layer === 3 ? 6 : 2, night ? '#7283ad' : '#bebada')
        }
        if (
          layer >= 2 &&
          random() < 0.32 &&
          !(layer === 3 && x > campX(w) - 46 && x < campX(w) + 42)
        )
          pine(x, y, 4 + random() * depth * 0.8, color)
      }
    })
    landRect(0, h - 4, w, 4, '#100e21')
    drawShore(brush, current, night)
  })

  const lights = Array.from({ length: Math.ceil(w / 14) }, () => ({
    x: random() * w,
    y: h * (0.78 + random() * 0.21),
    phase: random() * 20,
  }))
  function sky(t, descent) {
    gradient(
      0,
      coast,
      night
        ? ['#090923', '#242165', '#4958ac', '#ad94ca']
        : ['#191744', '#473484', '#a54d91', '#fa706b', '#ffbf74'],
    )
    if (night) {
      for (let x = 0; x < w; x += 2) {
        const y =
          h *
          (0.31 +
            0.065 * Math.sin(x * 0.024 + t * 0.35) +
            0.035 * Math.sin(x * 0.041 - t * 0.24))
        const curtain = ctx.createLinearGradient(0, y - h * 0.23, 0, y)
        curtain.addColorStop(0, '#48ffe000')
        curtain.addColorStop(0.6, '#55dab847')
        curtain.addColorStop(0.88, '#70ffcf75')
        ctx.globalAlpha =
          0.7 + 0.16 * Math.sin(x * 0.4 + t) + 0.12 * Math.sin(x * 1.4 - t)
        curtain.addColorStop(1, '#48ffe000')
        rect(x, y - h * 0.23, 2, h * 0.23, curtain)
      }
    }
    ctx.globalAlpha = 1
    for (const star of stars) {
      const pulse = Math.sin(t * (1.3 + (star.x % 2)) + star.y)
      ctx.globalAlpha = 0.62 + 0.36 * pulse
      rect(star.x, star.y, 1, 1, '#fff6dc')
      if (star.large && pulse > -0.45) {
        rect(star.x - 1, star.y, 3, 1, '#fff6dc')
        rect(star.x, star.y - 2, 1, 5, '#fff6dc')
      }
    }
    ctx.globalAlpha = 1
    ctx.save()
    const drop = descent * (coast - cy + radius)
    ctx.translate(
      Math.round((night ? -1 : 1) * descent * radius * 0.42),
      Math.round(drop),
    )
    const glow = ctx.createRadialGradient(sun, cy, radius, sun, cy, radius * 2)
    glow.addColorStop(0, night ? '#bbfaff55' : '#ffb76399')
    glow.addColorStop(0.55, night ? '#bbfaff16' : '#ffb7632a')
    glow.addColorStop(1, night ? '#bbfaff00' : '#ffb76300')
    rect(sun - radius * 2, cy - radius * 2, radius * 4, radius * 4, glow)
    for (let y = -radius; y <= radius; y++) {
      const half = Math.sqrt(radius ** 2 - y ** 2)
      rect(sun - half, cy + y, 2 * half, 1, night ? '#e2faff' : '#fff2b5')
    }
    if (night) {
      for (const [x, y, r] of [
        [-0.46, 0.18, 0.22],
        [-0.24, 0.48, 0.1],
        [0.38, -0.49, 0.13],
        [0.57, -0.28, 0.07],
      ]) {
        const size = Math.round(radius * r)
        for (let row = -size; row <= size; row++) {
          const half = Math.sqrt(size ** 2 - row ** 2)
          rect(
            sun + x * radius - half,
            cy + y * radius + row,
            half * 2,
            1,
            '#cbeafa',
          )
        }
      }
    }
    ctx.restore()
    for (const cloud of clouds) {
      const x = ((cloud.x + t * cloud.speed + w * 0.2) % (w * 1.2)) - w * 0.2
      rect(x, cloud.y, cloud.length, 1, night ? '#7773b277' : '#ffac8377')
    }
    // Distant weather sits behind the birds, shoreline and camp.
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, w, coast)
    ctx.clip()
    atmosphere(ctx, t, w, coast, seasonName())
    ctx.restore()
    const silhouette = night ? '#090a20' : '#321d44'
    for (let i = 0; i < 5; i++) {
      const x = w + 6 - ((t * 10 + w * 0.13 + i * 10) % (w + 64))
      const y =
        cy -
        radius * 0.5 -
        Math.max(0, w * 0.65 - x) * (mobile ? 0.85 : 0.31) +
        Math.abs(2 - i) * 4 +
        Math.sin(t + i) * 2
      const flap = Math.round(1.6 * Math.sin(t * 5 + i * 3))
      rect(x - 1, y, 3, 1, silhouette)
      for (const side of [-1, 1]) {
        rect(x + side * 2, y - 1 + Math.trunc(flap / 2), 1, 1, silhouette)
        rect(x + side * 3, y - 1 + flap, 1, 1, silhouette)
      }
    }
  }
  return function render(t, descent) {
    sky(t, descent)
    gradient(
      coast,
      h,
      night
        ? ['#898eda', '#272357', '#100e21']
        : ['#ff9878', '#8e467e', '#100e21'],
    )
    const reflection = Math.round((night ? -1 : 1) * descent * radius * 0.42)
    for (const wave of ripples) {
      const drift = Math.sin(t * 1.6 + wave.y * 0.8 + wave.x * 0.04)
      rect(wave.x + drift * 3, coast + wave.y, wave.length, 1, '#21144544')
      const shine = 0.55 + 0.45 * Math.sin(t * 2.3 + wave.x + wave.y)
      rect(
        sun + reflection + wave.spread + drift * 4,
        coast + wave.y,
        wave.shine * shine * (1 - descent),
        1,
        night ? '#b2dff588' : '#ffdf8cbb',
      )
    }
    paintLand(ctx, seasonName())
    for (const light of lights) {
      const x = light.x + Math.sin(t * 0.6 + light.phase) * 7
      const y = light.y + Math.cos(t * 0.9 + light.phase) * 5
      ctx.globalAlpha = Math.max(0, Math.sin(t * 1.4 + light.phase))
      rect(x - 1, y - 1, 3, 3, '#ffcb5933')
      rect(x, y, 1, 1, '#fff89b')
    }
    ctx.globalAlpha = 1
  }
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let visible = true
let elapsed = 0
let last = 0
let frame
const moonLayer = document.createElement('canvas')
const moonContext = moonLayer.getContext('2d')
let sunsetScene
let nightScene
let phase = Number(night)
let started = performance.now()
let origin = phase
const duration = 2200

function render(now) {
  const target = Number(night)
  const travel = Math.max(0, now - started) / duration
  phase =
    reduced.matches || travel >= Math.abs(target - origin)
      ? target
      : origin + Math.sign(target - origin) * travel
  // Each disc spends half the journey below the horizon.
  const sunsetDrop = Math.min(1, phase * 2) ** 2
  const moonDrop = Math.min(1, (1 - phase) * 2) ** 2
  if (phase < 1) sunsetScene(elapsed, sunsetDrop)
  if (phase > 0) {
    nightScene(elapsed, moonDrop)
    ctx.globalAlpha = phase * phase * (3 - 2 * phase)
    ctx.drawImage(moonLayer, 0, 0)
    ctx.globalAlpha = 1
  }
  drawStars(elapsed, canvas.width, canvas.height)
  lake(elapsed)
}

const coverLayers = new Map()
const activeCovers = new Set()
function paintCovers() {
  const current = seasonName()
  for (const cover of activeCovers) coverLayers.get(cover)(elapsed, current)
}
function tick(now) {
  frame = requestAnimationFrame(tick)
  const delta = now - last
  if (now > fadeUntil && (!visible || phase === Number(night)) && delta < 50)
    return
  last = now
  elapsed += Math.min(delta, 100) / 1000
  if (visible) render(now)
  paintCovers()
}
function resume() {
  cancelAnimationFrame(frame)
  last = performance.now()
  if ((visible || activeCovers.size) && !reduced.matches)
    frame = requestAnimationFrame(tick)
}
function rebuild() {
  sunsetScene = buildScene(false, ctx)
  nightScene = buildScene(true, moonContext)
  paintCovers()
  render(performance.now())
}
toggle.onclick = () => {
  const now = performance.now()
  render(now)
  started = now
  origin = phase
  night = !night
  syncTheme()
  try {
    localStorage.setItem('poe-theme', night ? 'night' : 'sunset')
  } catch {
    // Keep the toggle usable even if storage is unavailable.
  }
  if (reduced.matches) render(started)
}
reduced.onchange = () => {
  origin = Number(night)
  render(performance.now())
  paintCovers()
  resume()
}
new ResizeObserver(rebuild).observe(canvas)
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  resume()
}).observe(canvas)
rebuild()
resume()

const covers = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      entry.target.classList.toggle('in-view', entry.intersectionRatio >= 0.25)
      if (entry.isIntersecting) activeCovers.add(entry.target)
      else activeCovers.delete(entry.target)
    }
    paintCovers()
    resume()
  },
  { threshold: [0, 0.25] },
)
document.querySelectorAll('.cover').forEach((cover) => {
  coverLayers.set(cover, prepareCover(cover))
  covers.observe(cover)
})
