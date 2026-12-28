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
  const exchange = changeProps(t, lit)
  const away = action === 'fish' || (action === 'wave' && age < 2)
  if (away) {
    // Leave both props beside the log while waving or fishing.
    ctx.save()
    paintProps(campBrush(ctx, x - 35, y + 1), t, handsAt(0.45, t))
    ctx.restore()
  }
  if (window.scrollY <= 0 || reduced.matches) {
    highlight('pack', x - 53, y - 8, (brush) => {
      brush.translate(x - 63, y - 17)
      paintPack(brush, lit)
    })
  }
  const drawFire = () =>
    highlight('fire', x, y, (brush) => drawLogs(brush, x, y, t, lit))
  const crossing =
    action === 'fish' &&
    Math.min(age, 10 - age) > 0.9 &&
    Math.min(age, 10 - age) < 1.72
  if (!crossing) drawFire()
  highlight('poe', x, y, (brush) =>
    drawPoe(brush, x, y, t, lit, action, age, exchange),
  )
  if (crossing) drawFire()
}

// The bedroll and top flap tip toward the log while the base stays planted.
const packRows = [
  '..........####......',
  '......####shhs####..',
  '.....#lmmsllllsllm#.',
  '....#lmtmsmmmmsmtmt#',
  '....#mttmsmmmmsmttm#',
  '....#ttttsbbbbsttt#.',
  '....s####s####s###..',
  '...#booooooohhrbs#..',
  '...#rossrrrossrb#s#.',
  '..#brsgsrrrsgsbs#s#.',
  '..#sbsosbbbsosb#ss#.',
  '.#os##########b#s#..',
  '.#rsboooooohr#s##...',
  '.#bsrsssssgss#s#....',
  '.#bsrrrrrrgrb#s#....',
  '.#ssrrrroorrb#s#....',
  '.#sb#bbbbbbb#s#.....',
  '..############......',
]

function paintPack(brush, lit, open = 0) {
  const colors = {
    '#': '#171222',
    s: '#482333',
    b: '#74323a',
    r: '#b04a39',
    o: lit ? '#ff9750' : '#eb7949',
    h: '#ffc174',
    g: '#ffdc80',
    t: '#2c616b',
    m: '#479c94',
    l: lit ? '#bdfbc5' : '#89dace',
  }
  const drawRows = (from, to, offsetX = 0, offsetY = 0, skew = false) => {
    packRows.forEach((row, j) => {
      if (j < from || j >= to) return
      for (let i = 0; i < row.length; i++) {
        if (!colors[row[i]]) continue
        brush.fillStyle = colors[row[i]]
        const perspective = skew ? Math.round((j - from) * 0.42) : 0
        brush.fillRect(
          i + Math.round((9 - j) / 5) + offsetX + perspective,
          j + offsetY,
          1,
          1,
        )
      }
    })
  }

  // The resting pose stays pixel-for-pixel identical to the camp sprite.
  if (open <= 0) return drawRows(0, packRows.length)
  drawRows(6, packRows.length)

  const amount = Math.max(0, Math.min(1, open))
  brush.save()
  brush.globalAlpha *= amount
  // The pack mouth opens into a deep, warm-lined pocket.
  brush.fillStyle = '#171222'
  brush.fillRect(3, 1, 14, 5)
  brush.fillStyle = lit ? '#512d35' : '#62323b'
  brush.fillRect(4, 2, 12, 3)
  brush.fillStyle = lit ? '#a74b3b' : '#91423b'
  brush.fillRect(4, 1, 12, 1)
  brush.fillRect(4, 5, 12, 1)
  brush.fillStyle = '#ffc174'
  brush.fillRect(5, 1, 8, 1)
  brush.fillStyle = '#171222'
  brush.fillRect(6, 2, 8, 3)
  brush.fillStyle = lit ? '#ff9c58' : '#d8754a'
  brush.fillRect(7, 3, 5, 1)

  // Teal bedroll and stitched flap tip away from the hinge in stepped rows.
  brush.restore()
  brush.save()
  const shiftX = Math.round(amount * 7)
  const liftY = -Math.round(amount * 3)
  // Fold the leather gusset out under the moving roll.
  for (let j = 0; j < 5; j++) {
    const x = 12 + Math.round((4 - j) * amount)
    brush.fillStyle = '#171222'
    brush.fillRect(x, j + 2, 5, 1)
    brush.fillStyle = j === 3 ? '#ffbc60' : '#a74b3b'
    brush.fillRect(x + 1, j + 2, 3, 1)
  }
  drawRows(0, 6, shiftX, liftY, amount > 0.5)
  // Brass hinge and two short webbing straps hold the flap to the bag.
  brush.fillStyle = '#171222'
  brush.fillRect(4, 1, 2, 1)
  brush.fillRect(13, 1, 2, 1)
  brush.fillStyle = '#ffc174'
  brush.fillRect(5, 1, 1, 1)
  brush.fillRect(14, 1, 1, 1)
  brush.restore()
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

// The same timeline plays in both directions. Reversing the fire switch
// changes only the destination, including halfway through a reach.
let exchangeTime = 0
let exchangeFrame = 0
function changeProps(t, lit) {
  const target = Number(lit)
  const step = Math.max(0, t - exchangeFrame) / 1.65
  exchangeFrame = t
  exchangeTime = reduced.matches
    ? target
    : exchangeTime +
      Math.sign(target - exchangeTime) *
        Math.min(step, Math.abs(target - exchangeTime))
  return exchangeTime
}

function handsAt(phase, t) {
  function ease(start, end) {
    const p = Math.max(0, Math.min(1, (phase - start) / (end - start)))
    return p * p * (3 - 2 * p)
  }
  const closed = ease(0, 0.19)
  const laid = ease(0.17, 0.42)
  const reaching = ease(0.42, 0.59)
  const raised = ease(0.59, 0.83)
  const extended = ease(0.75, 1)
  const rock = Math.sin(t * 1.25)
  const gripX = Math.round(8 + 6 * laid - 4 * reaching)
  const gripY = Math.round(
    -10 +
      2 * closed +
      5 * laid +
      4 * reaching -
      11 * raised -
      extended +
      rock * extended,
  )
  return {
    gripX,
    gripY,
    closed,
    laid,
    stickY: Math.round(1 - 11 * raised - extended + rock * extended),
    tipX: Math.round(22 + 6 * raised + 7 * extended),
    tipY: Math.round(
      -5 - 16 * raised - 4 * Math.sin(extended * Math.PI) + 2 * rock * extended,
    ),
  }
}

function paintProps({ box, line, ink }, t, pose) {
  const { closed, laid, stickY, tipX, tipY } = pose
  // A resting stick lies across the near bank, clear of the flames.
  line(19, 0, 19, -4, '#482032')
  line(19, -2, 21, -4, '#482032')
  box(20, -1, 1, 2, '#a06142')
  line(8, stickY + 1, tipX + 4, tipY, '#502735')
  line(9, stickY, tipX + 3, tipY - 1, '#ffd18b')
  box(tipX - 3, tipY - 3, 6, 6, '#803d2b')
  box(tipX - 4, tipY - 2, 8, 4, '#803d2b')
  box(tipX - 3, tipY - 2, 6, 4, '#fff9dd')
  box(tipX - 2, tipY - 3, 4, 1, '#fffeee')
  box(tipX - 2, tipY + 2, 4, 1, '#ffb450')
  const toasted = Math.round(Math.sin(t * 2.5) + 0.5)
  box(tipX - 2, tipY + toasted, 2, 1, '#e18d46')
  box(tipX + 1, tipY + toasted - 1, 1, 1, '#f1bc70')

  // Tilt the closed book flat. The bottom edge rests on the ground by Poe's shoes.
  const hinge = 12 + Math.round(7 * laid)
  const base = -7 + Math.round(3 * closed + 5 * laid)
  const height = 8 - Math.round(4 * laid)
  const width = 7 + Math.round(3 * laid)
  const turn = Math.max(0, Math.min(1, ((t % 7) - 5.9) / 0.85))
  const fold = Math.sin(Math.PI * turn)
  const page = Math.cos(Math.PI * turn)
  for (let j = 0; j < 6; j++) {
    const far = hinge + Math.round(j * (0.65 - closed * 1.6)) - 1
    const top = base - height + 1 - Math.round(j * 0.55 * (1 - closed))
    box(far, top, 2, height - 1, ink)
    box(far, top + 1, 1, height - 3, '#dec49e')
    box(far, top + 1, 1, 1, '#ffefc1')
    box(far, top + height - 3, 1, 1, '#427b82')
    if (fold > 0.01 && closed < 1) {
      const px = hinge + j * (page > 0 ? 0.65 : 1) * page * (1 - closed)
      const py = top + 1 - j * fold * 0.48 * (1 - closed)
      box(px, py, 1, 4, '#e8c79b')
      box(px, py, 1, 2, '#fff3cf')
    }
  }
  for (let j = 0; j < width; j++) {
    const edge = Math.round((1 - laid) * (1 - j / width) * 3)
    const top = base - height - edge + 1
    const col = hinge - width + j
    box(col, top - 1, 1, height, ink)
    box(col, top, 1, 2, '#fff2c8')
    box(col, top + 2, 1, height - 3, '#275260')
    box(col, top + 2, 1, 1, '#549698')
  }
  box(hinge - 1, base - height + 3, 2, height - 2, ink)
  box(hinge, base - height + 3, 1, height - 3, '#438689')
  if (laid < 0.6) box(hinge, base - height + 4, 1, 1, '#ffc273')
  box(hinge - 4, base - height + 4, 2, 1, '#ffd48a')
  if (laid > 0.5) {
    box(hinge - width, base - height, width + 1, 1, '#68b5ad')
    box(hinge - width, base - height + 1, width, 1, '#275260')
    box(hinge - width, base, width + 1, 1, ink)
    box(hinge - 4, base - 2, 1, 2, '#be5046')
  } else {
    box(hinge - 2, base, 1, 3, '#be5046')
  }
}

function drawPoe(ctx, x, y, t, lit, action, age, exchange = Number(lit)) {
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
  const seated = action === 'idle' || (action === 'wave' && age >= 2)
  const pose = seated ? handsAt(exchange, t) : null
  const lean = seated
    ? Math.round(
        2 * Math.sin(Math.PI * pose.laid) +
          2 * Math.sin(Math.PI * exchange) ** 4,
      )
    : 0
  ctx.translate(lean, py)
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
  const reading = seated && exchange < 0.7
  const bob = Math.sin(t * 2.6) > 0.74 ? -1 : 0
  ctx.translate(reading ? 1 : 0, bob + Number(reading))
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
  if (reading) {
    // Drop the gaze toward the pages, keeping the shoulders still.
    for (const eye of [-1, 2]) {
      box(eye, -20, 1, 1, palette.s)
      if (t % 4.3 <= 4.14) box(eye, -18, 1, 1, ink)
    }
    ctx.translate(-1, -1 - bob)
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
  } else if (seated) {
    arm(pose.gripX - lean, pose.gripY)
    ctx.translate(-lean, 0)
    paintProps({ box, line, ink }, t, pose)
    box(pose.gripX, pose.gripY, 2, 2, lit ? '#ffa865' : palette.s)
    if (pose.laid < 0.95) {
      const reach = Math.round(14 - 2 * pose.closed + pose.laid * 5)
      box(reach, -11 + Math.round(8 * pose.laid), 2, 2, palette.r)
      box(reach, -11 + Math.round(8 * pose.laid), 1, 1, palette.s)
    }
  } else {
    arm(5 - 3 * step, -7 - 3 * (1 - standing))
  }
  ctx.restore()
}
