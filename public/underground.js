// The two faces share a geological sequence but fracture independently.
;(() => {
  const work = field('work')
  const dig = work.querySelector('.dig')
  const finds = [
    [
      'cap',
      0.15,
      '#ff966b',
      [
        '    rrrr',
        '   rhhhor',
        '  rhwwhoor',
        ' rhhoohhwwr',
        'rwwhoohhooor',
        'rooooooooorr',
        ' bwwwwwgggb',
        '    gggo',
        '    wggo',
        '   wwggoo',
      ],
    ],
    [
      'fossil',
      0.37,
      '#ffdfa2',
      [
        '      g  g',
        '   gg g  g   w',
        '  gwwgg  g  ww',
        ' gwbwwggggggg',
        ' wwwwwwwwwwww',
        '  ggggg  g  ww',
        '   bb g  g   w',
        '      g  g',
      ],
    ],
    [
      'gem',
      0.62,
      '#ba8aff',
      [
        '      w',
        '     wlv',
        '    wllvv',
        '    wllvv   l',
        ' l  llvvp  ll',
        ' wlvllvvp wlv',
        ' wllvlvvpwllv',
        '  llvvvpllvp',
        '  llvvpplvvp',
        '   lvpppvpp',
        '  pppppppppp',
      ],
    ],
    [
      'chest',
      0.86,
      '#ffc459',
      [
        '  gggggggg',
        ' ghhroorhhg',
        'ghorrrrrrohg',
        'ghorrrrrrohg',
        'hhhhhhhhhhhh',
        'bbbbggggbbbb',
        'oorogbbgoroo',
        'hrbrggggrbrh',
        'hrbrrrrrrbrh',
        'hhhhhhhhhhhh',
      ],
    ],
  ]
  const colors = {
    w: '#fff7d8',
    g: '#e8bd82',
    b: '#492544',
    o: '#ee834b',
    r: '#b3434a',
    h: '#ffbe52',
    l: '#dea6ff',
    v: '#9561e8',
    p: '#573ba2',
  }
  const buttons = finds.map(([id, depth, glow, rows]) => {
    const button = document.createElement('button')
    const icon = document.createElement('canvas')
    icon.width = icon.height = 20
    icon.setAttribute('aria-hidden', 'true')
    const c = icon.getContext('2d')
    button.style.top = depth * 100 + '%'
    button.style.setProperty('--glow', glow)
    button.setAttribute('aria-label', secrets[id][0])
    button.append(icon)
    dig.append(button)
    function draw() {
      const collected = found.has(id)
      button.classList.toggle('collected', collected)
      button.title = secrets[id][Number(collected)]
      c.clearRect(0, 0, 20, 20)
      const x = Math.floor(
        (20 - Math.max(...rows.map((row) => row.length))) / 2,
      )
      const y = Math.floor((20 - rows.length) / 2)
      const light = c.createRadialGradient(10, 10, 1, 10, 10, 10)
      light.addColorStop(0, glow + (collected ? 'dd' : '88'))
      light.addColorStop(1, glow + '00')
      c.fillStyle = light
      c.fillRect(0, 0, 20, 20)
      for (const outline of [true, false]) {
        rows.forEach((row, j) =>
          [...row].forEach((pixel, k) => {
            if (!colors[pixel]) return
            const lift = collected && id === 'chest' && j < 5 ? 3 : 0
            c.fillStyle = outline ? '#170f25' : colors[pixel]
            const pad = Number(outline)
            c.fillRect(
              x + k - pad,
              y + j - lift - pad,
              1 + pad * 2,
              1 + pad * 2,
            )
          }),
        )
      }
    }
    button.onclick = () => {
      unlock(id)
      draw()
      field('loot').textContent = '✦ ' + secrets[id][1]
      clearTimeout(timer)
      timer = setTimeout(() => (field('loot').textContent = ''), 2200)
    }
    draw()
    return button
  })
  let timer
  const layers = [
    ['#24172c', '#462437', '#663345', '#90464a', '#bf6954'],
    ['#21172f', '#39223a', '#552f44', '#753e50', '#a95658'],
    ['#1e172e', '#32213b', '#442a4a', '#613958', '#86506a'],
    ['#19152d', '#29203b', '#392951', '#51396b', '#745592'],
    ['#141428', '#211d38', '#30294b', '#453d66', '#5a5788'],
  ]
  function carve(canvas, side, width, height, scale) {
    const lake = document.querySelector('header > canvas')
    const pixel = lake.clientHeight / lake.height
    // Leave the snow, grass and shoreline silhouettes visible above the soil.
    const bank = Math.round(lake.height * (side ? 0.856 : 0.89))
    const overlap = Math.max(
      0,
      Math.floor(((lake.height - bank - 17) * pixel) / scale),
    )
    canvas.style.top = -overlap * scale + 'px'
    const w = (canvas.width = Math.ceil(width / scale))
    const h = (canvas.height = Math.ceil(height / scale) + overlap)
    canvas.style.width = w * scale + 'px'
    canvas.style.height = h * scale + 'px'
    const c = canvas.getContext('2d')
    let seed = 814 + side * 403
    const roll = (n) => (seed = (seed * 16807) % 2147483647) % n
    const rect = (x, y, a, b, color) => {
      c.fillStyle = color
      c.fillRect(Math.round(x), Math.round(y), a, b)
    }
    // Stone seams tilt down toward the passage. Group the facets in broad shelves.
    const edge = []
    for (let y = 0; y < h; y += 3) {
      const n = Math.round(
        w * (0.79 + 0.08 * Math.sin(y / 13 + side) + 0.05 * Math.sin(y / 5)) +
          roll(3) -
          1,
      )
      for (let j = y; j < y + 3; j++) edge[j] = n
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < edge[y]; x++) {
        const z = y - x * 0.32 + 3 * Math.sin(x / 7 + y / 31 + side)
        const band = layers[Math.max(0, Math.min(4, Math.floor((z * 5) / h)))]
        const seam = Math.floor(z + 10000) % 21
        const relief = edge[y] - x
        const tone =
          relief < 3 || seam < 2
            ? 0
            : relief < 6 || seam < 5
              ? 1
              : seam === 5
                ? 3
                : 2
        rect(x, y, 1, 1, band[tone])
      }
    }
    for (let i = 0; i < (w * h) / 65; i++) {
      const y = roll(h),
        x = roll(Math.max(1, edge[y] - 7))
      const band = layers[Math.floor((y * 5) / h)]
      const len = 2 + roll(7),
        depth = 1 + roll(4)
      rect(x, y, len, depth, band[1])
      rect(x + 1, y - 1, len - 1, depth, band[roll(4) === 0 ? 3 : 2])
      rect(x + 1, y - 1, len - 2, 1, band[3])
    }
    // Branching roots taper away from the soil at the lip of the lake.
    for (let start = 2; start < w * 0.78; start += 10 + roll(13)) {
      let x = start
      const length = 18 + roll(36)
      for (let y = 0; y < length; y += 2) {
        x += roll(3) - 1
        const size = Math.ceil(3 * (1 - y / length))
        rect(x, y, size + 1, 2, '#301b30')
        rect(x, y, size, 2, '#a35945')
        if (roll(7) === 0)
          for (let j = 0; j < 6; j++) rect(x + j, y + j * 2, 1, 2, '#844039')
      }
    }
    for (let y = 55 + roll(45); w >= 14 && y < h; y += 54 + roll(67)) {
      const x = Math.max(
        2,
        edge[y] - 10 - roll(Math.max(1, Math.floor(w * 0.48))),
      )
      const ore =
        y < h * 0.45
          ? ['#995239', '#f4a54a', '#ffdd86']
          : ['#335973', '#48acbc', '#acf3db']
      for (let j = 0; j < 5; j++) {
        const u = x + roll(7),
          v = y + roll(10)
        rect(u, v, 3, 3, ore[0])
        rect(u, v, 2, 2, ore[1])
        rect(u, v, 1, 1, ore[2])
      }
    }
    // Follow the bank into the cave. On wide monitors the right gutter
    // extends past the grassy ledge, so let the rock widen below the water.
    const ledge = (lake.clientWidth * (side ? 0.14 : 0.34)) / scale
    for (let x = 0; x < w; x++) {
      const slope = Math.max(0, x - ledge + overlap)
      const roughness = 3 + 2 * Math.sin(x / 5 + side) + roll(3)
      const top = Math.round(
        roughness + Math.min(x, ledge) * 0.035 +
          Math.min(slope, overlap) + Math.max(0, x - ledge) * 0.65,
      )
      c.clearRect(x, 0, 1, top)
      rect(x, top, 1, 2, '#100e21')
      rect(x, top + 2, 1, 3, '#100e21aa')
      rect(x, top + 5, 1, 4, '#100e2155')
    }
  }
  const walls = ['left', 'right'].map((side) => {
    const canvas = document.createElement('canvas')
    canvas.className = 'wall ' + side
    canvas.setAttribute('aria-hidden', 'true')
    work.insertBefore(canvas, dig)
    return canvas
  })
  function layout() {
    const margin = work.getBoundingClientRect().left
    const height = work.offsetHeight
    const scale = margin < 45 ? 2 : margin < 100 ? 3 : 4
    walls.forEach((canvas, i) => carve(canvas, i, margin, height, scale))
    buttons.forEach((button, i) => {
      button.style.left =
        (i % 2 ? work.offsetWidth + margin * 0.56 : -margin * 0.56) + 'px'
    })
  }
  new ResizeObserver(layout).observe(work)
  window.addEventListener('resize', layout)
})()
