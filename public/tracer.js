// Trail lives on a half-resolution grid to match the landscape pixels.
const trail = document.createElement('canvas')
trail.className = 'tracer'
trail.setAttribute('aria-hidden', 'true')
document.body.append(trail)
const pen = trail.getContext('2d')
const points = []
let tracing = false
function sizeTrail() {
  trail.width = Math.ceil(innerWidth / 2)
  trail.height = Math.ceil(innerHeight / 2)
  points.length = 0
}
sizeTrail()
window.addEventListener('resize', sizeTrail)
document.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || reduced.matches) return
  const x = Math.round(event.clientX / 2),
    y = Math.round(event.clientY / 2)
  const last = points.at(-1)
  const distance = last ? Math.hypot(x - last.x, y - last.y) : 0
  if (last && distance < 2) return
  const now = performance.now()
  if (last && now - last.time < 85 && distance < 120) {
    for (let i = 2; i < distance; i += 2) {
      const u = i / distance
      points.push({
        x: Math.round(last.x + (x - last.x) * u),
        y: Math.round(last.y + (y - last.y) * u),
        time: last.time + (now - last.time) * u,
      })
    }
  }
  points.push({ x, y, time: now })
  if (points.length > 200) points.splice(0, points.length - 200)
  if (!tracing) {
    tracing = true
    requestAnimationFrame(tracePointer)
  }
})
function tracePointer(now) {
  pen.clearRect(0, 0, trail.width, trail.height)
  if (reduced.matches) points.length = 0
  while (points.length && now - points[0].time > 480) points.shift()
  const colors = night
    ? ['#edffff', '#78f9ec', '#5e92ff', '#ad70fa']
    : ['#fffde1', '#ffd367', '#ff8251', '#ff569a']
  for (const point of points) {
    const age = Math.max(0, now - point.time) / 480
    const seed = Math.abs((point.x * 31 + point.y * 11) % 29)
    const spark = seed < 3
    if (!spark && age > 0.47) continue
    const y = point.y + Math.round(age * age * (spark ? 9 + seed * 7 : 4))
    const x = point.x + Math.round(age * (seed - 1) * 3)
    pen.fillStyle = colors[Math.min(3, Math.floor(age * 7))]
    pen.globalAlpha = (1 - age) * 0.8
    const width = age < 0.14 ? 3 : age < 0.3 ? 2 : 1
    pen.fillRect(x, y, width, width)
    if (spark && age > 0.18) {
      pen.fillStyle = colors[seed]
      pen.fillRect(x - 1, y, 3, 1)
      pen.fillRect(x, y - 1, 1, 3)
    }
  }
  tracing = points.length > 0
  if (tracing) requestAnimationFrame(tracePointer)
}
