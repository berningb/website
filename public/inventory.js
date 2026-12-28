;(() => {
  const work = field('work')
  const pack = field('pack')
  const sprite = field('falling-pack')
  const ink = sprite.getContext('2d')
  ink.translate(8, 8)
  const bar = work.querySelector('.unpack')
  const tabs = [...bar.querySelectorAll('[role=tab]')]
  const sections = tabs.map((tab) => field(tab.getAttribute('aria-controls')))
  let active = 0,
    requested = 0,
    switching = false
  let cards = [...sections[active].children]
  let reveal = []
  let lid = null
  const clamp = (n) => Math.max(0, Math.min(1, n))
  const ease = (n) => n * n * (3 - 2 * n)
  let start, end, panels, distance, pinAt
  let ticket = 0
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
    ticket = Math.min(0.048, 36 / work.clientWidth)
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
    // Short sections can run out of scroll before their last card lands.
    const available = Math.min(
      work.offsetTop + work.offsetHeight - innerHeight - 2,
      active === 1 ? pinAt : Infinity,
    )
    if (previous > available) {
      const first = distance * 0.46
      const ratio = (available - first) / (previous - first)
      for (const p of panels) {
        p.from = first + (p.from - first) * ratio
        p.to = first + (p.to - first) * ratio
      }
    }
    // Leave a short run of scroll after the final landing for the flap.
    panels.at(-1).to -= Math.min(
      52,
      (panels.at(-1).to - panels.at(-1).from) * 0.24,
    )
    settled = false
    spill()
  }

  const amountAt = (p, y) =>
    reduced.matches ? 1 : ease(clamp((y - p.from) / (p.to - p.from)))
  function openingAt(y) {
    if (reduced.matches) return 0
    const first = panels[0].from
    const last = panels.at(-1)
    const close = Math.min(52, (last.to - last.from) * 0.24)
    return ease(
      clamp(Math.min((y - first + 65) / 65, (last.to + close - y) / close)),
    )
  }

  function spill() {
    const y = Math.max(0, scrollY)
    const done = y >= panels.at(-1).to + 52
    if (!switching && settled && done) return
    settled = done
    // Keep the pack upright. Ease into the landing before lifting its lid.
    const fall = reduced.matches
      ? 1
      : clamp(y / Math.max(1, panels[0].from - 65))
    const travel = ease(fall)
    const open = lid ?? openingAt(y)
    const scale = (start.width * 24) / 18 / end.width
    const dx = (start.x - end.x) * (1 - travel)
    const dy =
      (start.y - pinAt - end.y) * (1 - travel) + open * end.width * 0.08
    const size = scale + (1 - scale) * travel
    sprite.style.visibility = y || reduced.matches ? 'visible' : 'hidden'
    pack.style.pointerEvents = y && !reduced.matches ? 'none' : ''
    ink.clearRect(-8, -8, 36, 34)
    paintPack(ink, burning, open, 1 - travel)
    sprite.style.transform = pose(dx, dy, 0, size)

    const mouth = end.x + dx
    const opening =
      end.y + dy - end.width * 0.22 * size + Math.max(0, y - pinAt)
    cards.forEach((card, i) => {
      const panel = panels[i]
      const scrollAmount = amountAt(panel, y)
      const t = scrollAmount * (reveal[i] ?? 1)
      // Keep the panel small until it clears the backpack and tabs.
      const exit = clamp(t / 0.17)
      const unfold = clamp((t - 0.17) / 0.83)
      const lip = end.y * 2 + Math.max(0, y - pinAt) + 15
      const x = (mouth - panel.x) * (1 - unfold)
      const top =
        (opening + (lip - opening) * exit - panel.y) *
        (1 - unfold * (2 - scrollAmount))
      const width = ticket * exit + (scrollAmount - ticket) * unfold
      card.classList.toggle('unpacking', t > 0 && t < 1)
      card.style.opacity = clamp(t * 16)
      card.style.pointerEvents = t < 0.9 ? 'none' : ''
      card.style.transform =
        t === 1 ? '' : pose(x, top, (1 - t) * (i % 2 ? 4 : -4), width)
    })
  }
  const watch = new ResizeObserver(measure)
  for (const el of [
    canvas,
    work,
    pack,
    bar,
    ...work.querySelectorAll('.project'),
  ])
    watch.observe(el)
  window.addEventListener('scroll', spill, { passive: true })
  reduced.addEventListener('change', measure)
  measure()
  // Everything shares one route. Clear the nearest slot first, then fill
  // the farthest slot first so a moving panel never crosses a parked one.
  function animateTo(unpack) {
    let last = performance.now()
    let elapsed = 0
    const initialY = scrollY
    const initialLid = openingAt(initialY)
    const visible = panels
      .map((p, i) => i)
      .filter((i) => {
        const p = panels[i]
        return (
          amountAt(p, initialY) > 0 &&
          pinAt + p.y + cards[i].offsetHeight / 2 > initialY + bar.offsetHeight
        )
      })
    if (unpack) visible.reverse()
    const flapTime = 160 * (1 - initialLid)
    const cardTime = unpack ? 245 : 210
    const interval = cardTime + 44
    const flight = Math.max(0, visible.length * interval - 44)
    const total = flight + flapTime
    return new Promise((resolve) => {
      function step(now) {
        elapsed = reduced.matches
          ? total
          : Math.min(total, elapsed + Math.min(40, Math.max(0, now - last)))
        last = now
        const moving = unpack ? elapsed : elapsed - flapTime
        const flap = unpack ? total - elapsed : elapsed
        lid =
          initialLid +
          (1 - initialLid) * ease(clamp(flap / Math.max(1, flapTime)))
        reveal = panels.map((p, i) => {
          const rank = visible.indexOf(i)
          if (rank < 0) return unpack ? 1 : 0
          const fraction = ease(clamp((moving - interval * rank) / cardTime))
          return unpack ? fraction : 1 - fraction
        })
        spill()
        if (elapsed >= total) resolve()
        else requestAnimationFrame(step)
      }
      step(last)
    })
  }

  async function select(index) {
    requested = index
    tabs.forEach((tab, i) => {
      tab.tabIndex = i === index ? 0 : -1
      tab.setAttribute('aria-selected', i === index)
    })
    if (switching || index === active) return
    switching = true
    while (requested !== active) {
      await animateTo(0)
      sections[active].hidden = true
      active = requested
      reveal = Array(sections[active].childElementCount).fill(0)
      sections[active].hidden = false
      cards = [...sections[active].children]
      // Reset behind the sticky tabs while every card is inside the bag.
      window.scrollTo({ top: pinAt, behavior: 'instant' })
      measure()
      await animateTo(1)
    }
    reveal = []
    lid = null
    switching = false
    spill()
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => select(i)
    tab.onkeydown = (event) => {
      const next = {
        ArrowRight: (i + 1) % tabs.length,
        ArrowLeft: (i + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key]
      if (next === undefined) return
      event.preventDefault()
      tabs[next].focus({ preventScroll: true })
      select(next)
    }
  })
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
    if (scrollY < distance && !switching && active !== 0) {
      // Nothing is unpacked at camp, so start the normal Projects descent.
      sections[active].hidden = true
      active = 0
      sections[active].hidden = false
      cards = [...sections[active].children]
      measure()
    }
    select(0)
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
