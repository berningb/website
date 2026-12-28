;(() => {
  const work = field('work')
  const pack = field('pack')
  const sprite = field('falling-pack')
  const ink = sprite.getContext('2d')
  ink.translate(2, 1)
  const bar = work.querySelector('.unpack')
  const cards = [...work.querySelectorAll('.project')]
  const clamp = (n) => Math.max(0, Math.min(1, n))
  const ease = (n) => n * n * (3 - 2 * n)
  let start, end, panels, distance, pinAt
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
    for (const el of cards) el.style.transform = ''
    pinAt = work.getBoundingClientRect().top + scrollY
    start = center(pack)
    start.y += scrollY
    end = center(sprite.parentElement)
    end.y = bar.offsetHeight / 2
    distance = Math.min(440, innerHeight * 0.56)
    // Use each card's normal position, including wrapped text on phones.
    // Separate scroll ranges keep unpacking and repacking strictly sequential.
    let previous = distance * 0.46
    const duration = Math.min(310, innerHeight * 0.38, work.offsetTop * 0.35)
    panels = cards.map((el) => {
      const point = center(el)
      point.y += scrollY - pinAt
      const entry = point.y - el.offsetHeight / 2 + pinAt - innerHeight
      const from = Math.max(previous, entry - 60)
      const to = from + duration
      previous = to
      return { ...point, from, to }
    })
    settled = false
    spill()
  }

  function spill() {
    const y = Math.max(0, scrollY)
    const progress = reduced.matches ? 1 : clamp(y / distance)
    if (settled && y >= panels.at(-1).to) return
    settled = y >= panels.at(-1).to
    const fall = clamp(progress / 0.46)
    const bounce = Math.sin(Math.PI * clamp((progress - 0.46) / 0.19))
    const scale = (start.width * 24) / 18 / end.width
    const dx = (start.x - end.x) * (1 - ease(fall))
    const dy = (start.y - pinAt - end.y) * (1 - fall * fall) - bounce * 14
    const turn = 123 * ease(fall) - bounce * 15
    sprite.style.visibility = y || reduced.matches ? 'visible' : 'hidden'
    pack.style.pointerEvents = y && !reduced.matches ? 'none' : ''
    ink.clearRect(-2, -1, 24, 20)
    paintPack(ink, burning)
    sprite.style.transform = pose(dx, dy, turn, scale + (1 - scale) * fall)

    // Once the heading sticks, the mouth travels with it in page coordinates.
    const mouth = end.x + end.width * 0.28
    const opening = end.y + end.width * 0.22 + Math.max(0, y - pinAt)
    cards.forEach((card, i) => {
      const panel = panels[i]
      const t = reduced.matches
        ? 1
        : ease(clamp((y - panel.from) / (panel.to - panel.from)))
      const x = (mouth - panel.x) * (1 - t)
      // Drop into the gap before expanding to full width.
      const top = (opening - panel.y) * (1 - t) ** 2
      card.classList.toggle('unpacking', t > 0 && t < 1)
      card.style.opacity = clamp(t * 5)
      card.style.pointerEvents = t < 0.9 ? 'none' : ''
      card.style.transform =
        t === 1 ? '' : pose(x, top, (1 - t) * (i % 2 ? 10 : -10), t * t)
    })
  }
  const watch = new ResizeObserver(measure)
  for (const el of [canvas, work, pack, bar, ...cards]) watch.observe(el)
  window.addEventListener('scroll', spill, { passive: true })
  reduced.addEventListener('change', measure)
  measure()
  work.addEventListener('focusin', (event) => {
    const card = event.target.closest('.project')
    if (
      card &&
      event.target.matches(':focus-visible') &&
      card.style.transform
    ) {
      window.scrollTo({
        top: panels[cards.indexOf(card)].to,
        behavior: 'instant',
      })
      spill()
      card.scrollIntoView({ behavior: 'instant', block: 'nearest' })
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
