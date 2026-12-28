// Coordinates are native scene pixels, relative to the logs.
function drawCamp(ctx, x, y, t, lit, action, age) {
  ctx.save()
  ctx.translate(x, y)
  if (lit) {
    const halo = ctx.createRadialGradient(0, -6, 1, 0, -6, 56)
    halo.addColorStop(0, '#ff963ae6')
    halo.addColorStop(0.34, '#ff762c61')
    halo.addColorStop(1, '#ff561600')
    ctx.globalAlpha = 0.92 + 0.06 * Math.sin(t * 8) + 0.02 * Math.sin(t * 17)
    ctx.fillStyle = halo
    ctx.fillRect(-56, -62, 112, 112)
    ctx.globalAlpha = 1
  }
  ctx.restore()
  highlight('fire', x, y, (brush) => drawLogs(brush, x, y, t, lit))
  highlight('poe', x, y, (brush) => drawPoe(brush, x, y, t, lit, action, age))
}

function campBrush(ctx, x, y) {
  ctx.translate(x, y)
  const ink = '#100e21'
  const gold = '#ffcf72'
  function box(x, y, w, h, color) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }
  function line(ax, ay, bx, by, color) {
    const steps = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1))
    for (let i = 0; i <= steps; i++) {
      box(
        ax + ((bx - ax) * i) / steps,
        ay + ((by - ay) * i) / steps,
        1,
        1,
        color,
      )
    }
  }
  return { box, line, ink, gold }
}

function drawLogs(ctx, x, y, t, lit) {
  const { box, ink, gold } = campBrush(ctx, x, y)
  box(-9, -1, 18, 2, ink)
  for (const side of [-1, 1]) {
    for (let i = -6; i <= 6; i++) {
      const top = -3 + side * i * 0.26
      box(i, top, 1, 4, '#422035')
      box(i, top, 1, 1, lit ? '#ff7942' : '#be8062')
    }
    box(side * 6 - 1, -3, 3, 3, '#864134')
    box(side * 6, -2, 1, 1, '#ffd487')
  }
  if (lit) {
    for (let i = -5; i <= 5; i++) {
      const height = Math.round(
        (12 - 1.45 * Math.abs(i)) *
          (1 + 0.23 * Math.sin(t * 10 + i) + 0.16 * Math.cos(t * 15 - i * 0.4)),
      )
      box(i, -3 - height, 1, height, '#ff572c')
      box(i, -3 - height * 0.72, 1, Math.ceil(height * 0.72), '#ffb932')
      box(i, -3 - height * 0.4, 1, Math.ceil(height * 0.4), '#fff6af')
    }
    for (let i = 0; i < 9; i++) {
      const u = (i / 9 + t * (0.42 + (i % 3) * 0.1)) % 1
      ctx.globalAlpha = 1 - u
      box(Math.sin(t * 3 + 5 * i) * 4 + u * 7, -8 - u * 24, 1, 1, gold)
    }
    ctx.globalAlpha = 1
  }
}

function drawPoe(ctx, x, y, t, lit, action, age) {
  const { box, line, ink } = campBrush(ctx, x, y)
  // Keep the same foot positions at each end of the walk.
  const fishing = action === 'fish'
  const travel = fishing ? Math.max(0, Math.min(age, 10 - age)) : 0
  const progress = Math.max(0, Math.min(1, (travel - 0.4) / 2))
  const standing = Math.max(0, Math.min(1, travel / 0.4))
  const walking = progress > 0 && progress < 1
  const step = walking ? Math.sin(progress * 6 * Math.PI) : 0
  const px = -24 + Math.round(47 * progress)
  const py = Math.round(-3 * standing - Math.abs(step))
  const crossing = Math.max(0, 1 - Math.abs(px) / 15)
  const facing = fishing && age > 7.6 && age < 9.6 ? -1 : 1
  ctx.save()
  ctx.translate(px, -Math.round(crossing * 4))
  ctx.scale(facing, 1)
  for (const side of [-1, 1]) {
    const foot = Math.round(side * (2 + step * 3) + (1 - standing) * 4)
    const lift = Math.round(Math.max(0, -side * step) * 2)
    box(foot - 2, py - 5, 4, 6 - lift - py, ink)
    box(foot - 1, -2 - lift, 5, 3, ink)
    box(foot, -2 - lift, 3, 1, '#494055')
  }
  ctx.translate(0, py)
  const palette = {
    '#': ink,
    c: '#19192d',
    d: '#292943',
    b: '#41425e',
    l: '#757997',
    f: '#060711',
    e: '#defffa',
  }
  function sprite(rows, top) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (palette[row[i]]) box(i - 7, top + j, 1, 1, palette[row[i]])
      }
    })
  }
  // Let the trailing hem rise as the stride opens.
  const hem = walking ? Math.round(Math.abs(step) * 2) : 0
  for (let i = 0; i < 4; i++) {
    box(-6 - i, -8 + i - hem, 4, 6, ink)
    box(-5 - i, -8 + i - hem, 3, 4, i === 3 ? palette.b : palette.d)
  }
  sprite(
    [
      '...########...',
      '..#bdcccccdb#.',
      '..#dccdc#ccd#.',
      '.#bdccdc#ccd#.',
      '.#dccdc##ccdb#',
      '#bdccd##cccd#.',
      '#dccd##cccdb#.',
      '######.#####..',
    ],
    -9,
  )
  const bob = Math.sin(t * 2.6) > 0.74 ? -1 : 0
  ctx.translate(0, bob)
  sprite(
    [
      '...###........',
      '...#bl##......',
      '..#bdcbl##....',
      '..#dcccdbl##..',
      '.#bdccccddb#..',
      '.#dcccd####b#.',
      '#bdccd#ffff##.',
      '#dccd#ffffff#.',
      '#dccd#ffeffef#',
      '#cccd#fffffff#',
      '#cccd#ffffff#.',
      '.#cccd#####b#.',
      '.#bddcccdbl#..',
      '..###bbbd##...',
    ],
    -20,
  )
  if (t % 4.3 > 4.14) box(1, -12, 4, 1, palette.f)
  if (lit) {
    const edge = px * facing < 0 ? 6 : -7
    box(edge, -12, 1, 2, '#ffd28e')
    box(edge - Math.sign(edge), -14, 1, 2, '#d77851')
  }
  function arm(dx, dy) {
    line(4, -7, dx, dy, ink)
    line(4, -6, dx, dy + 1, palette.b)
    box(dx - 1, dy - 1, 3, 3, ink)
    box(dx, dy - 1, 2, 2, lit ? '#cc967b' : palette.l)
  }
  if (action === 'wave' && age < 2) {
    const wave = Math.sin((Math.PI * age) / 2)
    arm(8 + Math.sin(13 * age) * 2, -4 - 11 * Math.min(1, wave * 2))
  } else if (fishing && progress === 1) {
    const cast = Math.min(1, (age - 2.4) / 0.7, (7.6 - age) / 0.7)
    const tip = Math.round(11 + 9 * cast)
    const level = Math.round(-25 + 6 * cast + Math.sin(age * 4))
    arm(7, -9)
    line(6, -7, tip, level, '#ffc688')
    const hook = Math.round(tip + cast * 7)
    const surface = Math.round(level + cast * (Math.sin(t * 5) - 10 - level))
    line(tip, level, hook, surface, '#fff6ceaa')
    box(hook - 1, surface - 1, 3, 2, '#ff7741')
    if (cast === 1) {
      const size = 2 + Math.floor((age % 1) * 6)
      box(hook - size, surface + 1, 2 * size, 1, '#fff9c488')
    }
    if (age > 6.9) {
      box(hook - 2, surface + 1, 5, 3, '#74e9cb')
      box(hook + 3, surface, 2, 5, '#36a9bb')
      box(hook - 1, surface + 2, 1, 1, ink)
    }
  } else {
    arm(6 - 2 * step, -4)
  }
  ctx.restore()
}
