function drawCardSeason(ctx, project, season, night) {
  if (!['Spring', 'Summer', 'Autumn', 'Winter'].includes(season)) return
  ctx.save()
  ctx.imageSmoothingEnabled = false
  const pixel = (x, y, color, width = 1, height = 1, alpha = 1) => {
    ctx.globalAlpha = alpha
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), width, height)
  }
  const snow = season === 'Winter'
  const spring = season === 'Spring'
  const autumn = season === 'Autumn'
  const shade = night ? '#192043' : '#241a32'
  const leaf = autumn
    ? night
      ? '#cd5739'
      : '#ed6539'
    : spring
      ? night
        ? '#de81b2'
        : '#f18db4'
      : '#74b46c'
  const petal = autumn
    ? night
      ? '#ffc261'
      : '#ffd16c'
    : spring
      ? '#fff0cf'
      : '#b2dd82'

  function blossom(x, y, size = 1) {
    pixel(x - size, y, leaf, size, 1)
    pixel(x + 1, y, leaf, size, 1)
    pixel(x, y - size, leaf, 1, size)
    pixel(x, y + 1, leaf, 1, size)
    pixel(x, y, petal, 1, 1)
  }

  // Branches at the frame edges leave the moving subjects clear.
  function grove(x, base, scale) {
    pixel(x - 1, base - 27 * scale, shade, 3, 27 * scale)
    for (let j = 0; j < 5; j++) {
      const y = base - (31 - j * 4) * scale
      const radius = Math.round((5 + j * 1.7) * scale)
      for (let dx = -radius; dx <= radius; dx++) {
        const top =
          y +
          (snow ? Math.abs(dx) * 0.86 : Math.abs(dx) * 0.36) +
          Math.sin(dx * 7 + j)
        pixel(x + dx, top, shade, 1, 6)
        pixel(
          x + dx,
          top,
          snow
            ? '#9fa9d9'
            : autumn
              ? '#af2e27'
              : spring
                ? '#a94e86'
                : '#357154',
          1,
          4,
        )
        pixel(x + dx, top, snow ? '#eff9ff' : leaf, 1, 2)
        if ((dx + j) % 4 === 0)
          pixel(x + dx, top, snow ? '#ffffff' : petal, 2, 1)
      }
    }
  }
  if (project === 'hearth') {
    for (let x = 0; x < 240; x++) {
      const edge =
        105 + Math.floor(8 * Math.sin(x * 0.04) + Math.sin(x * 0.5) * 1.25)
      if (x > 95 && x < 143) continue
      if (snow) {
        pixel(x, edge, night ? '#8895c8' : '#cbd3ef', 1, 135 - edge, 0.86)
        pixel(x, edge, '#f0faff', 1, 3 + Math.round(2 * Math.cos(x)), 0.85)
      } else if (x % 6 === 0) {
        pixel(x, edge, '#6aa357', 1, 6)
        blossom(x, edge, 1)
      }
    }
    grove(10, 108, 1.42)
    grove(228, 104, 1.68)
    grove(21, 111, 0.8)
  } else if (project === 'bender') {
    grove(7, 68, 1.23)
    grove(231, 66, 1.04)
  } else {
    grove(27, 85, 0.56)
    grove(213, 85, 0.56)
  }
  if (project === 'hearth') {
    if (snow) {
      // Fine drifts on the lawn, clear of the fire and the house doors.
      for (let i = 0; i < 70; i++) {
        const x = (i * 83 + 17) % 240
        const y = 120 + ((i * 29) % 15)
        if (x > 105 && x < 137) continue
        pixel(x, y, i % 4 ? '#dcecff' : '#fff5dd', i % 5 === 0 ? 3 : 1, 1, 0.82)
      }
      for (const [x, y] of [
        [24, 116],
        [74, 124],
        [90, 127],
        [152, 125],
        [218, 120],
      ]) {
        pixel(x, y, '#fff5dd', 8, 2, 0.85)
        pixel(x + 2, y - 2, '#dcecff', 5, 2, 0.8)
      }
    } else if (spring || autumn) {
      // Blossoms and rust colored leaves frame the yard and rooflines.
      const points = spring
        ? [
            [17, 90],
            [18, 101],
            [20, 110],
            [224, 88],
            [225, 100],
            [225, 111],
            [77, 44],
            [206, 54],
          ]
        : [
            [15, 95],
            [19, 105],
            [224, 92],
            [228, 101],
            [227, 113],
            [61, 50],
            [205, 61],
          ]
      for (const [x, y] of points) blossom(x, y, spring ? 2 : 1)
      for (let i = 0; i < 30; i++) {
        const x = (i * 61 + 9) % 240
        const y = 99 + ((i * 17) % 32)
        if (x > 105 && x < 136) continue
        pixel(x, y, i % 2 ? leaf : petal, i % 4 === 0 ? 2 : 1, 1, 0.9)
      }
    } else if (season === 'Summer') {
      for (const [x, y] of [
        [16, 107],
        [22, 113],
        [222, 103],
        [228, 110],
      ]) {
        pixel(x, y, '#83ce70', 3, 2, 0.8)
        pixel(x + 1, y - 2, '#e6d777', 1, 2)
      }
    }
  } else if (project === 'vortex') {
    if (snow) {
      // Thin highlights trace island edges without obscuring combat pieces.
      for (const [x, y] of [
        [30, 84],
        [60, 71],
        [60, 97],
        [90, 58],
        [90, 84],
        [120, 71],
        [120, 97],
        [150, 58],
        [150, 84],
        [180, 71],
        [180, 97],
        [210, 84],
      ]) {
        for (let dx = -11; dx <= 11; dx += 2) {
          const edge = Math.max(0, Math.abs(dx) - 7)
          pixel(x + dx, y - 12 + edge, '#e5f3ff', 2, 1, 0.9)
        }
      }
      for (let i = 0; i < 22; i++)
        pixel(
          (i * 97) % 240,
          118 + ((i * 11) % 14),
          '#dceaff',
          (i % 3) + 1,
          1,
          0.75,
        )
    } else if (spring || autumn) {
      for (let i = 0; i < 26; i++) {
        const x = (i * 43 + 7) % 240
        const y = 38 + ((i * 31) % 76)
        if (y > 52 && y < 108 && x > 26 && x < 214) continue
        blossom(x, y, spring ? 2 : 1)
      }
    } else {
      for (let i = 0; i < 18; i++) {
        const x = (i * 67 + 14) % 240
        pixel(x, 116 + ((i * 7) % 16), '#a5d780', 2, 1, 0.8)
      }
    }
  } else if (project === 'bender') {
    // Keep the arena and fighters open. Seasonal color follows the cliff tops.
    if (snow) {
      for (let i = 0; i < 42; i++) {
        const x = (i * 59 + 4) % 240
        const y =
          x < 45 || x > 194 ? 49 + ((i * 11) % 34) : 24 + ((i * 17) % 36)
        pixel(x, y, '#e5f2ff', i % 5 === 0 ? 3 : 1, 1, 0.82)
      }
      for (let x = 54; x < 186; x += 6) {
        const y = 102 + Math.floor(Math.sin(x * 0.1) * 4)
        pixel(x, y, '#ebf5ff', 4, 1, 0.72)
      }
    } else if (spring || autumn) {
      for (let i = 0; i < 30; i++) {
        const x = (i * 71 + 16) % 240
        const y =
          x < 42 || x > 197 ? 52 + ((i * 13) % 31) : 32 + ((i * 19) % 29)
        if (y > 61 && y < 106 && x > 49 && x < 191) continue
        blossom(x, y, spring ? 2 : 1)
      }
    } else {
      for (let i = 0; i < 25; i++) {
        const x = (i * 53 + 7) % 240
        pixel(x, 57 + ((i * 17) % 38), '#80c986', i % 4 === 0 ? 2 : 1, 1, 0.68)
      }
    }
  }

  ctx.globalAlpha = 1
  ctx.restore()
}
