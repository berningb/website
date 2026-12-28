;(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
  function gradient(c, top, bottom, y, height) {
    const g = c.createLinearGradient(0, y, 0, y + height)
    g.addColorStop(0, top)
    g.addColorStop(1, bottom)
    c.fillStyle = g
    c.fillRect(0, y, 240, height)
  }

  function pine(c, x, y, h, color) {
    c.fillStyle = color
    c.fillRect(x - 1, y - h, 2, h)
    for (let row = 1; row < h - 3; row++) {
      const width = Math.floor(row * 0.25 * (0.7 + (row % 7) * 0.08))
      c.fillRect(x - width, y - h + row, width * 2 + 1, 1)
    }
  }

  function setup(button, paint, click) {
    if (!button) return
    const canvas = button.querySelector('canvas')
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const scene = { canvas, ctx, visible: false, frame: 0, last: 0 }
    const draw = (time = 0) => paint(scene, time)
    new IntersectionObserver(
      ([entry]) => {
        scene.visible = entry.isIntersecting
        if (scene.visible) {
          draw(performance.now())
          if (!reduced.matches && !scene.frame) {
            scene.last = performance.now()
            scene.frame = requestAnimationFrame(tick)
          }
        } else if (scene.frame) {
          cancelAnimationFrame(scene.frame)
          scene.frame = 0
        }
      },
      { threshold: 0.12 },
    ).observe(button)
    function tick(now) {
      scene.frame = 0
      if (!scene.visible || reduced.matches) return
      draw(now)
      scene.frame = requestAnimationFrame(tick)
    }
    reduced.addEventListener('change', () => {
      if (scene.frame) cancelAnimationFrame(scene.frame)
      scene.frame = 0
      draw(performance.now())
      if (scene.visible && !reduced.matches) {
        scene.last = performance.now()
        scene.frame = requestAnimationFrame(tick)
      }
    })
    button.addEventListener('click', (event) => {
      click(scene, event)
      draw(performance.now())
    })
    draw()
  }

  function pixelSky(scene) {
    const { ctx: c, canvas: cv } = scene
    const w = cv.width,
      h = cv.height
    c.clearRect(0, 0, w, h)
    const night = Boolean(cv.closest('#sky-demo').classList.contains('night'))
    const upper = night ? '#182547' : '#574a75'
    gradient(c, upper, night ? '#7995b3' : '#ff9c77', 0, 77)
    if (!night) {
      c.fillStyle = '#ffd4af55'
      for (const [x, y] of [
        [32, 32],
        [86, 21],
        [147, 42],
        [210, 22],
      ]) {
        c.fillRect(x - 22, y, 38, 2)
        c.fillRect(x - 9, y - 3, 16, 3)
        c.fillRect(x + 21, y, 8, 1)
      }
    }
    // Far ridges, stepped to preserve the pixel-art silhouette.
    c.fillStyle = night ? '#333252' : '#724165'
    c.beginPath()
    c.moveTo(0, 73)
    for (let x = 0; x <= w; x += 8) {
      const y =
        68 - Math.abs(((x + 4) % 80) - 40) * 0.47 - (x % 32 === 0 ? 9 : 0)
      c.lineTo(x, y)
    }
    c.lineTo(w, 87)
    c.lineTo(0, 87)
    c.fill()
    c.fillStyle = night ? '#242c49' : '#493450'
    c.beginPath()
    c.moveTo(0, 85)
    for (let x = 0; x <= w; x += 8) {
      const centers = [24, 88, 148, 221]
      let y = 81
      for (const peak of centers)
        y = Math.min(y, 88 - Math.max(0, 40 - Math.abs(x - peak)) * 0.93)
      c.lineTo(x, y)
    }
    c.lineTo(w, 101)
    c.lineTo(0, 101)
    c.fill()
    // Snow catches last light and moonlight.
    c.fillStyle = night ? '#7485a4' : '#f3c39e'
    for (const x of [24, 88, 148, 221]) {
      c.fillRect(x - 5, 57, 10, 2)
      c.fillRect(x - 2, 54, 4, 3)
      c.fillRect(x - 1, 52, 2, 2)
    }
    const t = performance.now() / 1000
    const orbX = 177 + Math.round(Math.sin(t * 0.14) * 2)
    const orbY = 45 + Math.round(Math.sin(t * 0.2) * 2)
    c.fillStyle = night ? '#e1efe5' : '#ffe0a1'
    c.fillRect(orbX - 7, orbY - 6, 14, 12)
    c.fillRect(orbX - 5, orbY - 8, 10, 16)
    if (night) {
      c.fillStyle = '#9baabd'
      c.fillRect(orbX + 2, orbY - 3, 2, 2)
      c.fillRect(orbX - 2, orbY + 2, 2, 1)
    }
    if (night) {
      c.fillStyle = '#fff1c6'
      for (const [x, y] of [
        [25, 17],
        [57, 37],
        [108, 19],
        [139, 32],
        [202, 13],
        [224, 40],
        [85, 29],
        [190, 29],
      ]) {
        const twinkle = Math.sin(t * 2 + x) > 0.15
        if (twinkle) c.fillRect(x, y, 2, 2)
      }
    }
    // The lake receives the same color as the sky, with broken gold/blue glints.
    gradient(
      c,
      night ? '#475578' : '#fa9f82',
      night ? '#171733' : '#734268',
      87,
      48,
    )
    c.fillStyle = night ? '#f5e5bf' : '#ffd59a'
    const shimmer = Math.round(Math.sin(t * 1.4) * 3)
    for (let i = 0; i < 15; i++) {
      const y = 90 + i * 3
      const half = 2 + i * 1.25
      const x = clamp(
        orbX + shimmer + Math.sin(t + i * 1.9) * i * 1.3,
        half + 2,
        w - half - 2,
      )
      c.fillRect(
        Math.round(x - half),
        y,
        Math.round(half * 2),
        i % 4 === 0 ? 2 : 1,
      )
    }
    c.fillStyle = night ? '#566984' : '#efaa89'
    for (const [x, y, l] of [
      [12, 96, 19],
      [42, 103, 25],
      [194, 98, 18],
      [151, 115, 13],
      [84, 126, 22],
      [212, 121, 15],
    ]) {
      c.fillRect(x + Math.round(Math.sin(t * 1.1 + y) * 2), y, l, 1)
    }
    for (const x of [0, 240]) {
      const color = night ? '#121931' : '#242039'
      const dir = x === 0 ? 1 : -1
      c.fillStyle = color
      for (let i = 0; i < 53; i++) {
        const y = 90 + Math.floor(i * 0.28 + Math.sin(i * 0.2) * 2)
        c.fillRect(x + dir * i, y, 1, 110 - y)
      }
      for (const [offset, height] of [
        [3, 65],
        [14, 46],
        [22, 54],
        [36, 31],
        [44, 24],
      ])
        pine(c, x + dir * offset, 94 + Math.floor(offset * 0.25), height, color)
    }
  }

  const skyButton = document.getElementById('sky-demo')
  if (skyButton) {
    skyButton.setAttribute(
      'aria-label',
      'Toggle day and night over the pixel lake',
    )
    skyButton.setAttribute('aria-pressed', 'false')
    setup(skyButton, pixelSky, () => {
      const canvas = skyButton.querySelector('canvas')
      skyButton.classList.toggle('night')
      skyButton.setAttribute(
        'aria-pressed',
        String(skyButton.classList.contains('night')),
      )
      canvas.setAttribute(
        'aria-label',
        skyButton.classList.contains('night')
          ? 'Moonlit mountains reflected on the lake'
          : 'Sunset over a layered mountain lake',
      )
    })
  }

  const bursts = []
  const colors = ['#ffd277', '#ff8e85', '#8eeaf4', '#c6a3ff', '#a7e6b0']

  function random(seed) {
    const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453
    return n - Math.floor(n)
  }
  function sparkBackground(c, time) {
    gradient(c, '#121534', '#633960', 0, 104)
    gradient(c, '#bc6271', '#282039', 104, 31)
    c.fillStyle = '#ffdfa7'
    for (let i = 0; i < 70; i++) {
      c.globalAlpha = 0.6 + 0.35 * Math.cos(i + time * 2)
      c.fillRect(
        Math.floor(random(i) * 240),
        Math.floor(random(i + 41) * 91),
        i % 8 ? 1 : 2,
        1,
      )
    }
    c.globalAlpha = 1
    for (let i = 0; i < 240; i += 4)
      pine(c, i, 111, Math.floor(9 + random(i) * 15), '#352345')
    c.fillStyle = '#16142b'
    c.fillRect(0, 112, 240, 23)
    for (let i = 0; i < 245; i += 9)
      pine(
        c,
        i,
        123,
        Math.floor(
          14 + random(i) * 13 + Math.pow(Math.abs(i - 120) / 120, 4) * 50,
        ),
        '#16142b',
      )
    // A tiny pack beside the shoreline makes this world feel like Poe’s.
    c.fillStyle = '#171426'
    c.fillRect(30, 116, 10, 14)
    c.fillStyle = '#b34e40'
    c.fillRect(31, 118, 8, 10)
    c.fillStyle = '#e58d4f'
    c.fillRect(32, 120, 4, 2)
    c.fillStyle = '#438e89'
    c.fillRect(36, 124, 3, 4)
  }
  function burst(x, y) {
    const color = colors[Math.floor(Math.random() * colors.length)]
    const pieces = []
    for (let i = 0; i < 24; i++) {
      const angle = (Math.PI * 2 * i) / 24 + random(i + bursts.length) * 0.12
      const speed = 14 + random(i * 2 + bursts.length + 7) * 25
      pieces.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        age: 0,
      })
    }
    bursts.push({ x, y, color, pieces, age: 0 })
    if (bursts.length > 5) bursts.shift()
  }
  function paintSparks(scene, now) {
    const c = scene.ctx
    c.clearRect(0, 0, 240, 135)
    sparkBackground(c, now / 1000)
    const dt = scene.last ? Math.min(0.045, (now - scene.last) / 1000) : 0
    scene.last = now
    for (let bi = bursts.length - 1; bi >= 0; bi--) {
      const b = bursts[bi]
      b.age += dt
      for (let i = b.pieces.length - 1; i >= 0; i--) {
        const p = b.pieces[i]
        p.age += dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.vy += 28 * dt
        const fade = Math.max(0, 1 - p.age / 1.15)
        if (fade <= 0) {
          b.pieces.splice(i, 1)
          continue
        }
        c.globalAlpha = fade
        c.fillStyle = b.color
        c.fillRect(Math.round(p.x), Math.round(p.y), 2, 2)
        if (i % 4 === 0) {
          c.fillStyle = '#fff2c9'
          c.fillRect(Math.round(p.x), Math.round(p.y), 1, 1)
        }
      }
      c.globalAlpha = 1
      if (!b.pieces.length) bursts.splice(bi, 1)
    }
  }
  const sparkButton = document.getElementById('spark-demo')
  if (sparkButton) {
    sparkButton.setAttribute(
      'aria-label',
      'Launch pixel fireworks over the pine forest',
    )
    burst(82, 48)
    burst(156, 32)
    for (const b of bursts)
      for (const p of b.pieces) {
        p.x += p.vx * 0.6
        p.y += p.vy * 0.6
      }
    setup(sparkButton, paintSparks, (scene, event) => {
      const rect = scene.canvas.getBoundingClientRect()
      const x =
        event.detail === 0
          ? 120
          : clamp(
              ((event.clientX - rect.left) * scene.canvas.width) / rect.width,
              8,
              232,
            )
      const y =
        event.detail === 0
          ? 64
          : clamp(
              ((event.clientY - rect.top) * scene.canvas.height) / rect.height,
              17,
              112,
            )
      burst(x, y)
      if (reduced.matches) {
        for (const p of bursts.at(-1).pieces) {
          p.x = x + p.vx * 0.68
          p.y = y + p.vy * 0.68
          p.age = 0.2
        }
      }
    })
  }
})()
