;(() => {
  const work = field('work')
  const pack = field('pack')
  const sprite = field('falling-pack')
  const ink = sprite.getContext('2d')
  ink.translate(2, 1)
  const gear = [...work.querySelectorAll('.unpack a')]
  const cards = [...work.querySelectorAll('.project')]
  const clamp = (n) => Math.max(0, Math.min(1, n))
  const ease = (n) => n * n * (3 - 2 * n)
  let start, end, items, panels, distance
  let settled = false
  const pose = (x, y, angle, scale) =>
    `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale})`

  // Measure untransformed centers only when layout changes.
  function measure() {
    const center = (el) => {
      const rect = el.getBoundingClientRect()
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        width: rect.width,
      }
    }
    for (const el of [...gear, ...cards]) el.style.transform = ''
    start = center(pack)
    end = center(sprite.parentElement)
    items = gear.map(center)
    panels = cards.map(center)
    distance = Math.min(440, innerHeight * 0.56)
    settled = false
    spill()
  }

  function spill() {
    const y = Math.max(0, scrollY)
    const progress = reduced.matches ? 1 : clamp(y / distance)
    if (settled && progress === 1 && y > 0) return
    settled = progress === 1 && y > 0
    const fall = clamp(progress / 0.46)
    const bounce = Math.sin(Math.PI * clamp((progress - 0.46) / 0.19))
    const scale = (start.width * 24) / 18 / end.width
    const dx = (start.x - end.x) * (1 - ease(fall))
    const dy = (start.y - end.y) * (1 - fall * fall) - bounce * 14
    const turn = 104 * ease(fall) - bounce * 15
    sprite.style.visibility = y || reduced.matches ? 'visible' : 'hidden'
    pack.style.pointerEvents = y && !reduced.matches ? 'none' : ''
    ink.clearRect(-2, -1, 24, 20)
    paintPack(ink, burning)
    sprite.style.transform = pose(dx, dy, turn, scale + (1 - scale) * fall)

    // All paths run straight back into the opening when scrolling upward.
    const mouth = end.x + end.width * 0.32
    gear.forEach((link, i) => {
      const t = clamp((progress - 0.42 - (2 - i) * 0.065) / 0.38)
      const x = (mouth - items[i].x) * (1 - t)
      const rise = Math.sin(Math.PI * t) * (26 + 8 * i)
      link.style.transform = pose(
        x,
        -rise,
        (1 - t) * -145 + [9, -7, 12][i],
        Math.min(1, t * 2.2),
      )
    })
    // Expand the whole stack together so later panels never cross earlier ones.
    const t = ease(clamp((progress - 0.43) / 0.5))
    cards.forEach((card, i) => {
      const x = (mouth - panels[i].x) * (1 - t)
      const top = (end.y - panels[i].y) * (1 - t)
      card.style.opacity = clamp(t * 4 - i * 0.3)
      card.style.transform =
        t === 1 ? '' : pose(x, top, (1 - t) * (i - 1) * 9, t)
    })
  }
  const watch = new ResizeObserver(measure)
  for (const el of [canvas, work, pack, ...cards]) watch.observe(el)
  window.addEventListener('scroll', spill, { passive: true })
  reduced.addEventListener('change', measure)
  measure()
  work.addEventListener('focusin', (event) => {
    if (
      event.target !== work &&
      scrollY < distance &&
      event.target.matches(':focus-visible')
    ) {
      work.scrollIntoView({ behavior: 'instant' })
    }
  })
  pack.onclick = field('browse').onclick = () => {
    work.focus({ preventScroll: true })
    work.scrollIntoView()
  }
  field('repack').onclick = () => {
    field('browse').focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }
  const loot = field('loot')
  let timer
  work.addEventListener('click', (event) => {
    const found = event.target.closest('.keepsake')
    if (!found) return
    loot.textContent = found.title
    clearTimeout(timer)
    timer = setTimeout(() => (loot.textContent = ''), 2200)
  })
})()
