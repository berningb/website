// First Landing. The two clans can follow the ridge or sail across the sound.
const paintIslesCover = (() => {
  const halls = [
    [37, 85, -1],
    [47, 64, -1],
    [78, 46, 0],
    [120, 35, 0],
    [163, 46, 0],
    [195, 64, 0],
    [205, 85, 1],
  ]
  function pixels(c) {
    return (x, y, w, h, color) => {
      c.fillStyle = color
      c.fillRect(Math.round(x), Math.round(y), w, h)
    }
  }

  const landscape = scenery(240, 135, (c, season) => {
    const p = pixels(c)
    const snow = season === 'Winter'
    const autumn = season === 'Autumn'
    const grass = snow
      ? ['#abc7d4', '#c5dce1', '#e1eef0']
      : autumn
        ? ['#ac653b', '#db8e43', '#eeb356']
        : ['#7c903e', '#98ad4e', '#baca64']
    const sea = c.createLinearGradient(0, 0, 0, 135)
    sea.addColorStop(0, '#a5bcb5')
    sea.addColorStop(0.6, '#518794')
    sea.addColorStop(1, '#386078')
    p(0, 0, 240, 135, sea)
    let seed = 37
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 260; i++)
      p(
        rand() * 240,
        rand() * 135,
        1 + Math.floor(rand() * 11),
        1,
        rand() < 0.5 ? '#ecffff40' : '#12345a21',
      )

    const tiles = []
    for (let j = -3; j < 23; j++) {
      for (let i = -1; i <= 30; i++) {
        const x = 8 * i + (j % 2) * 4,
          y = 5 * j
        const dx = x - 120
        const shore =
          Math.abs(Math.sqrt(dx * dx + ((y - 84) * 1.56) ** 2) - 84) - 18
        const d =
          Math.min(
            Math.max(shore, y - 98),
            Math.hypot(dx, (y - 81) * 1.36) - 14,
            Math.hypot(x, (y - 13) * 1.4) - 24,
            Math.hypot(x - 240, (y - 12) * 1.4) - 21,
          ) +
          rand() * 4
        if (d > 0) continue
        const h = 3 + Math.round(rand() * 3 + Math.min(5, -d * 0.35))
        tiles.push([x, y, h, d])
        p(x - 6, y - 2, 13, 8, '#8fc8c1')
        p(x - 4, y + 6, 8, 1, '#ceefdf')
      }
    }
    for (const [x, y, h, d] of tiles) {
      const top = y - h + 4
      p(x - 4, top, 8, h, '#594d54')
      p(x - 4, top, 4, h, '#907765')
      p(x - 2, top + 1, 4, h, '#756560')
      const color = d > -4 ? '#e8c69a' : grass[Math.floor(rand() * 3)]
      p(x - 4, top - 2, 8, 5, color)
      p(x - 2, top - 3, 4, 7, color)
      p(x - 2, top - 3, 4, 1, '#ffffff42')
      if (d < -5 && rand() < 0.32)
        p(x - 1, top, 2, 1, season === 'Spring' ? '#ffb2ce' : '#fff6b3')
    }
    for (const [x, y] of [
      [1, 17],
      [7, 11],
      [14, 19],
      [232, 15],
      [239, 21],
      [61, 39],
      [55, 43],
      [28, 72],
      [217, 74],
      [141, 29],
      [97, 34],
      [178, 46],
    ]) {
      p(x - 1, y - 13, 2, 14, '#513b37')
      for (let k = 0; k < 4; k++) {
        const w = k + 2
        p(x - w, y - 17 + k * 4, 2 * w + 1, 4, autumn ? '#97432e' : '#234747')
        p(
          x - w,
          y - 18 + k * 4,
          w + 1,
          3,
          snow ? '#daebee' : autumn ? '#f58f43' : '#509057',
        )
      }
    }
    for (const [x, y, dir] of [
      [51, 88, 1],
      [188, 88, -1],
      [84, 53, 1],
      [154, 53, -1],
      [110, 76, -1],
      [130, 76, 1],
    ]) {
      for (let k = 0; k < 6; k++) {
        const a = x + k * dir * 2
        p(a, y, 2, 6, '#593d3a')
        p(a, y, 2, 4, k % 2 ? '#b88358' : '#d7a26d')
        if (k === 5) p(a, y - 1, 1, 9, '#392e39')
      }
    }
    // Stone watchtower on the central islet.
    p(113, 62, 14, 18, '#413e4a')
    p(114, 63, 8, 16, '#877970')
    for (let j = 0; j < 4; j++)
      p(114 + (j % 2) * 3, 63 + j * 4, 5, 2, '#aca18a')
    p(118, 72, 4, 8, '#302b37')
    p(111, 59, 18, 6, '#534f5b')
    for (let j = 0; j < 4; j++) p(111 + j * 5, 56, 3, 6, '#645b60')
    p(112, 62, 15, 1, '#ccab85')
    for (const [x, y, team] of halls) {
      const w = y === 85 ? 14 : 10
      const roof =
        team === 0
          ? ['#a16542', '#d9995f', '#f5c489']
          : team < 0
            ? ['#932e36', '#d74735', '#ff8850']
            : ['#29436f', '#356eb3', '#79b5e2']
      p(x - w, y - 7, w * 2, 10, '#543742')
      p(x - w + 1, y - 6, w * 2 - 2, 8, '#a46443')
      p(x - 2, y - 4, 5, 7, '#452e34')
      for (const a of [-1, 1]) {
        p(x + a * (w - 4) - 2, y - 5, 4, 4, '#ffab48')
        p(x + a * (w - 4) - 1, y - 5, 2, 3, '#ffeda5')
        p(x + a * w, y - 19, 1, 7, '#372b39')
        p(x + a * (w + 1), y - 20, 1, 3, '#372b39')
      }
      for (let a = -w - 2; a <= w + 2; a++) {
        const v = Math.round((a / w) ** 2 * 2)
        const top = y - 15 - v
        p(x + a, top, 1, 10 + v, '#472b36')
        p(x + a, top + 1, 1, 8 + v, roof[a % 4 ? 1 : 0])
        p(x + a, top + 1, 1, 1, roof[2])
        if (a % 3 === 0) p(x + a, top + 5, 1, 2, roof[2])
      }
      p(x - 4, y + 2, 9, 2, '#ddba7f')
    }
  })

  return (c, t, night, season) => {
    landscape(c, season)
    const p = pixels(c)
    for (const [x, y, team] of halls) {
      if (team) {
        const direction = team
        const pole = x + (y === 85 ? team * 7 : 0)
        p(pole, y - 26, 1, 12, '#372937')
        for (let i = 0; i < 9; i++) {
          const v = Math.round(Math.sin(i * 0.58 - t * 5))
          p(
            pole + direction * (i + 1),
            y - 26 + v,
            1,
            5,
            team < 0 ? '#e74433' : '#2870cc',
          )
          p(pole + direction * (i + 1), y - 26 + v, 1, 1, '#ffe1ad')
        }
      } else {
        for (let i = 0; i < 3; i++) {
          const age = (t * 4 + i * 4 + x) % 12
          p(x + 3 + age * 0.34, y - 16 - age, 3, 2, '#fffde881')
        }
      }
    }
    for (let i = 0; i < 2; i++) {
      const angle = t * 0.23 + 0.82 + i * 0.74
      const u = 0.5 - 0.5 * Math.cos(angle)
      const x = i ? 186 - 126 * u : 54 + 126 * u
      const y =
        (i ? 110 : 94) +
        Math.sin(u * Math.PI) * (i ? 6 : 10) +
        Math.sin(t * 3 + i)
      p(x - 8, y + 3, 17, 1, '#b5ece5')
      p(x - 8, y, 17, 2, '#492f30')
      p(x - 6, y + 2, 13, 1, '#623936')
      p(x - 7, y - 1, 15, 1, '#ecae66')
      p(x, y - 13, 1, 13, '#54363b')
      for (let j = -5; j <= 5; j++)
        p(
          x + j,
          y - 11 + Math.round((j * j) / 20),
          1,
          8,
          (j + 5) % 4 < 2 ? '#ffe5b1' : i ? '#4269bc' : '#cd392e',
        )
      p(
        x + (Math.sin(angle) * (i ? -1 : 1) < 0 ? 8 : -12),
        y + 1,
        5,
        1,
        '#d0f6e4',
      )
    }
    for (let i = 0; i < 5; i++) {
      const x = ((t * 6 + i * 53) % 258) - 12,
        y = 8 + (i % 3) * 5 + Math.sin(t + i) * 2
      p(x, y, 2, 1, '#eef5ea')
      p(x - 2, y - 1, 2, 1, '#eef5ea')
      p(x + 2, y - 1, 2, 1, '#eef5ea')
    }
    c.globalAlpha = night * 0.54
    p(0, 0, 240, 135, '#0b1546')
    c.globalAlpha = 1
    for (const [x, y, team] of halls) {
      for (const sign of [-1, 1])
        p(x + sign * (y === 85 ? 10 : 6) - 1, y - 5, 2, 3, '#ffde80')
    }
  }
})()
