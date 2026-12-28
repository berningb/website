const guest = field('visitor')
let greetedAt = -10
guest.onclick = () => {
  greetedAt = elapsed
  unlock(guest.dataset.animal)
  render(performance.now())
}

function drawGuest(w, h, t, season) {
  const owl = season === 'Winter'
  const rabbit = season === 'Spring'
  const animal = owl ? 'owl' : rabbit ? 'rabbit' : 'fox'
  if (guest.dataset.animal !== animal) {
    guest.dataset.animal = animal
    guest.hidden = false
    label('visitor', 'Greet the ' + animal)
    greetedAt = -10
  }
  const age = t - greetedAt
  const playing = age < 2 && !reduced.matches
  const right = Math.round(w * 0.86)
  let x = owl ? Math.min(right + 34, w - 12) : right
  let y = Math.round(h * 0.856) - (owl ? (w < 300 ? 34 : 52) : 0)
  const arc = (start, duration) => {
    const u = (age - start) / duration
    return playing && u > 0 && u < 1 ? 4 * u * (1 - u) : 0
  }
  if (owl && playing) {
    x += Math.round(-26 * Math.sin((age * Math.PI) / 2) ** 2)
    y -= Math.round(30 * arc(0, 2))
  } else if (rabbit) {
    y -= Math.round(16 * arc(0.15, 0.53) + 10 * arc(0.76, 0.43))
  } else if (!owl) {
    y -= Math.round(8 * arc(0.45, 0.48))
  }
  spot('visitor', x, y - 5)
  highlight('visitor', x, y, (brush) => {
    brush.translate(x, y)
    const ink = '#201832',
      cream = '#fff0d7'
    function box(a, b, width, height, color) {
      brush.fillStyle = color
      brush.fillRect(Math.round(a), Math.round(b), width, height)
    }
    if (owl) {
      if (playing) {
        const beat = Math.sin(age * 20)
        for (const side of [-1, 1]) {
          for (let i = 0; i < 7; i++) {
            const lift = beat * i * 0.9 - i * 0.3
            box(side * (3 + i), -6 + lift, 1, 6 - Math.floor(i * 0.7), ink)
            box(side * (3 + i), -6 + lift, 1, 1, '#b5bfd8')
          }
        }
      }
      box(-4, -7, 8, 6, ink)
      box(-3, -2, 6, 2, ink)
      box(-4, -8, 2, 2, ink)
      box(2, -8, 2, 2, ink)
      box(-2, -3, 4, 2, '#95879e')
      for (const a of [-3, 1])
        box(a, -6, 2, Math.sin(t * 2) > 0.97 ? 1 : 2, '#ffe78b')
      box(-1, -4, 2, 1, '#f28c4b')
    } else if (rabbit) {
      const tuck = arc(0, 0.3) + arc(0.58, 0.26)
      const ears = playing ? Math.round(2 * Math.sin(age * 14)) : 0
      box(-3, -6 + tuck, 8, 6 - tuck, ink)
      box(-3, -5 + tuck, 7, 5 - tuck, cream)
      box(-5, -7 + tuck, 5, 5, cream)
      for (const a of [-4, -1]) {
        box(a, -9 + tuck, 2, 3, cream)
        box(a + Math.sign(ears), -11 + tuck + Math.abs(ears), 2, 3, cream)
        box(a, -9 + tuck, 1, 2, '#ffa3ac')
      }
      box(-4, -6 + tuck, 1, 1, ink)
      box(4, -4, 2, 2, 'white')
      if (playing) box(1, -1, 4, 1, cream)
    } else {
      const fur = season === 'Autumn' ? '#ee6a32' : '#d36638'
      const bow = Math.round(3 * arc(0, 0.44))
      const wag = playing ? Math.sin(t * 19) * 3 : Math.sin(t * 2)
      for (let i = 0; i < 6; i++)
        box(i + 2, -4 + (i * (wag - 2)) / 5, 1, 3, i >= 4 ? cream : fur)
      box(-4, -5, 8, 4, fur)
      for (const a of [-4, 2]) box(a, -2, 2, 2, ink)
      box(-6, -7 + bow, 6, 5, fur)
      for (const a of [-6, -2]) box(a, -9 + bow, 2, 3, fur)
      box(-7, -4 + bow, 4, 2, cream)
      box(-7, -4 + bow, 1, 1, ink)
      box(-5, -6 + bow, 1, 1, ink)
    }
    if (age < 2.4 && !reduced.matches) {
      const rise = Math.round(5 * age)
      brush.globalAlpha = Math.min(1, (2.4 - age) * 3)
      box(-3, -17 - rise, 2, 1, '#ff7186')
      box(0, -17 - rise, 2, 1, '#ff7186')
      for (let i = 0; i < 3; i++)
        box(-3 + i, -16 + i - rise, 5 - 2 * i, 1, '#ff7186')
    }
  })
}
