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
  drawSeat(ctx, x, y, lit)
  const drawFire = () =>
    highlight('fire', x, y, (brush) => drawLogs(brush, x, y, t, lit))
  const crossing =
    action === 'fish' &&
    Math.min(age, 10 - age) > 0.9 &&
    Math.min(age, 10 - age) < 1.72
  if (!crossing) drawFire()
  highlight('poe', x, y, (brush) => drawPoe(brush, x, y, t, lit, action, age))
  if (crossing) drawFire()
}

function drawSeat(ctx, x, y, lit) {
  ctx.save()
  const { box, ink } = campBrush(ctx, x, y)
  const rim = lit ? '#f99e48' : '#bb7751'
  // Split bark and a sawn end facing the fire.
  box(-52, -7, 23, 8, ink)
  box(-51, -8, 21, 1, ink)
  box(-51, -7, 20, 6, '#673437')
  box(-50, -7, 19, 1, rim)
  box(-49, -6, 13, 1, '#9d5041')
  for (const [left, row, length] of [
    [-50, -4, 6],
    [-47, -3, 9],
    [-39, -5, 6],
    [-36, -2, 4],
  ]) {
    box(left, row, length, 1, '#442034')
    box(left + 2, row, length - 2, 1, '#8a4438')
  }
  box(-33, -8, 5, 9, ink)
  box(-34, -6, 7, 5, ink)
  box(-32, -7, 4, 7, rim)
  box(-33, -6, 5, 5, rim)
  box(-32, -5, 3, 4, '#a3543d')
  box(-31, -4, 2, 2, lit ? '#ffe28a' : '#efb372')
  box(-28, -5, 1, 3, lit ? '#ffdb7d' : '#dc9763')
  ctx.restore()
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
  const px = -35 + Math.round(76 * progress)
  const py = Math.round(1 - standing - Math.abs(step))
  const crossing = Math.max(0, 1 - Math.abs(px) / 15)
  const facing = fishing && age > 7.6 && age < 9.6 ? -1 : 1
  ctx.save()
  ctx.translate(px, -Math.round(crossing * 4))
  ctx.scale(facing, 1)
  const palette = {
    '#': ink,
    a: '#343338', // tousled hair
    b: '#49474c',
    s: '#ffcfac',
    r: '#ec946b',
    c: '#20202b', // hoodie
    d: '#30303b',
    l: '#515161',
    w: '#fff7e9',
  }
  function sprite(rows, top) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (palette[row[i]]) box(i - 7, top + j, 1, 1, palette[row[i]])
      }
    })
  }
  // Bend both knees toward the logs when sitting. Plant each sole before
  // lifting the other foot, keeping the soles on the same baseline.
  for (const side of [-1, 1]) {
    const hip = side * 2
    const knee = Math.round(hip + 6 * (1 - standing) + side * step * 2)
    const foot = knee + Math.round(2 * (1 - standing) + side * step)
    const lift = Math.round(Math.max(0, -side * step) * 2)
    const cuff = -3 - lift
    const thigh = Math.min(-6, py - 8)
    const bend = Math.min(cuff - 1, thigh + 3)
    const tan = side < 0 ? '#b6957f' : '#e2c5a5'
    box(hip - 2, thigh, knee - hip + 5, bend - thigh + 1, ink)
    box(hip - 1, thigh, knee - hip + 3, bend - thigh + 1, tan)
    for (let j = bend; j <= cuff; j++) {
      const shin =
        knee + Math.round(((foot - knee) * (j - bend)) / (cuff - bend))
      box(shin - 2, j, 5, 1, ink)
      box(shin - 1, j, 3, 1, j === cuff ? '#97715f' : tan)
    }
    box(foot - 2, cuff + 1, 6, 3, ink)
    box(foot - 1, cuff + 1, 2, 1, palette.l)
    box(foot + 1, cuff + 1, 2, 1, palette.w)
    box(foot - 1, cuff + 2, 5, 1, palette.w)
  }
  ctx.translate(0, py)
  sprite(
    [
      '..#####.......',
      '.#llldd####...',
      '.#dcccc#ss#...',
      '.#cccccd##d#..',
      '..#dddddcdc#..',
      '.#dcccdwdwd#..',
      '.#d#ccdwdwd#..',
      '.#c#ccdwdwd#..',
      '.#c#cdddddd#..',
      '.#d#cccccdd#..',
      '..##cccccdd#..',
      '...########...',
    ],
    -18,
  )
  const bob = Math.sin(t * 2.6) > 0.74 ? -1 : 0
  ctx.translate(0, bob)
  sprite(
    [
      '.....###.#....',
      '...##baa#a##..',
      '..#bbaaaaaaa#.',
      '.#baaaaaaaaaa#',
      '#aaaaaaaaaaa##',
      '.#aaa#aa#a#as#',
      '#aaaa#s#sss#s#',
      '.#a#rssssssss#',
      '..#rss#ss#ss#.',
      '...#ss#ss#ss#.',
      '....#rsssss#..',
      '.....##rr##...',
    ],
    -28,
  )
  if (t % 4.3 > 4.14) {
    for (const eye of [-1, 2]) box(eye, -19, 1, 1, palette.s)
  }
  if (lit) {
    const near = px * facing < 0
    box(near ? 5 : -6, -25, 1, 2, '#ffb963')
    box(near ? 4 : -5, -14, 1, 3, '#d77851')
  }
  function arm(dx, dy) {
    const elbow = Math.round((4 + dx) / 2)
    const level = Math.round((-12 + dy) / 2) + 2
    function sleeve(ax, ay, bx, by) {
      for (const [size, color] of [
        [2, ink],
        [1, palette.d],
      ]) {
        for (let i = -size; i <= size; i++) {
          line(ax + i, ay, bx + i, by, color)
          line(ax, ay + i, bx, by + i, color)
        }
      }
    }
    sleeve(4, -12, elbow, level)
    sleeve(elbow, level, dx, dy)
    box(dx - 1, dy - 1, 3, 3, ink)
    box(dx, dy - 1, 2, 2, lit ? '#ffa865' : palette.s)
  }
  if (action === 'wave' && age < 2) {
    const wave = Math.sin((Math.PI * age) / 2)
    arm(9 + Math.sin(13 * age) * 2, -8 - 10 * Math.min(1, wave * 2))
  } else if (fishing && progress === 1) {
    const cast = Math.min(1, (age - 2.4) / 0.7, (7.6 - age) / 0.7)
    // Keep the line inside the channel on narrow phones.
    const reach = Math.min(
      27,
      Math.max(11, Math.round(canvas.width * 0.86) - x - 61),
    )
    const tip = Math.round(11 + Math.min(9, reach - 11) * cast)
    const level = Math.round(-30 + 8 * cast + Math.sin(age * 4))
    arm(8, -12)
    line(7, -10, tip, level, '#ffc688')
    const hook = Math.round(tip + cast * Math.max(0, reach - 20))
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
  } else if (standing === 0 && lit) {
    // The stick pivots in Poe's hand. Keep its tip just above the tallest flame.
    const turn = t * 2.5
    const tipY = -21 + Math.round(2 * Math.sin(turn * 0.5))
    const handY = -11 + Math.round(Math.sin(turn * 0.5))
    arm(10, handY)
    line(8, handY + 1, 39, tipY - 1, '#502735')
    line(9, handY, 38, tipY - 2, '#ffd18b')
    box(10, handY, 2, 2, '#ffa865')
    box(32, tipY - 3, 6, 6, '#803d2b')
    box(31, tipY - 2, 8, 4, '#803d2b')
    box(32, tipY - 2, 6, 4, '#fff9dd')
    box(33, tipY - 3, 4, 1, '#fffeee')
    box(33, tipY + 2, 4, 1, '#ffb450')
    const toasted = Math.round(Math.sin(turn) + 0.5)
    box(33, tipY + toasted, 2, 1, '#e18d46')
    box(36, tipY + toasted - 1, 1, 1, '#f1bc70')
  } else if (standing === 0) {
    // The turned page rises from the right-hand cover and folds over the spine.
    const spine = 11
    const turn = Math.max(0, Math.min(1, ((t % 7) - 5.9) / 0.85))
    arm(7, -9)
    for (const side of [-1, 1]) {
      for (let j = 0; j <= 6; j++) {
        const pageX = spine + j * side
        const top = -12 - Math.round(j / 3)
        box(pageX, top - 1, 1, 8, ink)
        box(pageX, top, 1, 6, side < 0 ? '#ffe9bd' : '#fff7dd')
        box(pageX, top + 5, 1, 1, '#ac4244')
        if (j > 1 && j < 6) box(pageX, top + 2, 1, 1, '#bf9077')
      }
    }
    box(spine, -12, 1, 6, '#bd805b')
    if (turn > 0 && turn < 1) {
      const angle = Math.PI * turn
      for (let i = 1; i <= 6; i++) {
        box(
          spine + i * Math.cos(angle),
          -12 - i * (0.33 + Math.sin(angle)),
          1,
          5,
          '#fffcdf',
        )
      }
    }
    box(6, -10, 2, 2, palette.s)
    box(16, -11, 2, 2, palette.r)
  } else {
    arm(5 - 3 * step, -7 - 3 * (1 - standing))
  }
  ctx.restore()
}
