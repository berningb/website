;(() => {
  const work = field('work')
  const pack = field('pack')
  const sprite = field('falling-pack')
  const ink = sprite.getContext('2d')
  ink.translate(8, 8)
  const bar = work.querySelector('.unpack')
  const languages = work.querySelector('.languages')
  const overview = languages.closest('article')
  let packing = false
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
    distance = Math.min(330, innerHeight * 0.45)
    // Use each card's normal position, including wrapped text on phones.
    // Separate scroll ranges keep unpacking and repacking strictly sequential.
    let previous = distance * 0.46
    const duration = Math.min(160, innerHeight * 0.22, work.offsetTop * 0.22)
    panels = cards.map((el) => {
      const point = center(el)
      point.height = el.offsetHeight
      if (el === overview) {
        // Only fill as the language rows enter the viewport on the way down.
        point.barEntry = center(languages).y + scrollY - innerHeight
      }
      point.y += scrollY - pinAt
      const entry = point.y - el.offsetHeight / 2 + pinAt - innerHeight
      const from = Math.max(previous, entry - 100)
      const to = from + duration
      previous = to
      return { ...point, from, to }
    })
    // Short sections can run out of scroll before their last card lands.
    const available = work.offsetTop + work.offsetHeight - innerHeight - 2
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
    if (!switching && settled && done && cards[0] !== overview) return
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
      if (card === overview) {
        const exposure = reduced.matches ? 1 : clamp((y - panel.barEntry + 80) / 150)
        languages.style.setProperty('--exposure', exposure)
        languages.classList.toggle('filled', !packing && t > 0.85)
      }
      // Pull the miniature straight out through the top seam. Limit its
      // apex when the tab bar is pinned against the top of the viewport.
      const lift = clamp(t / 0.13)
      const arc = clamp((t - 0.13) / 0.31)
      // Later cards follow the outside edge so they never cover a project
      // someone is reading while they scroll.
      const gutter = panel.x - panel.width / 2
      const alongEdge = i > 0
      const glide = alongEdge ? ease(clamp((t - 0.44) / 0.22)) : 0
      const unfold = alongEdge
        ? clamp((t - 0.66) / 0.34)
        : clamp((t - 0.44) / 0.56)
      const miniature = Math.min(
        (end.width * 0.48) / panel.width,
        24 / panel.height,
        alongEdge ? (gutter * 0.8) / panel.width : Infinity,
      )
      const h = miniature * panel.height
      const room = opening + pinAt - y - h / 2 - 4
      const rise = Math.min(end.width * 0.92, Math.max(h / 2, room))
      const lip = end.y * 2 + Math.max(0, y - pinAt) + h / 2 + 5
      const launch = opening - h * 0.55 * lift
      const apex = opening - rise
      const peak = 0.34
      const arcY =
        arc < peak
          ? apex + (launch - apex) * (1 - arc / peak) ** 2
          : apex + (lip - apex) * ((arc - peak) / (1 - peak)) ** 2
      const targetX = alongEdge ? gutter / 2 : mouth + end.width * 0.81
      const arcX = mouth + (targetX - mouth) * ease(arc)
      const x = (arcX - panel.x) * (1 - unfold)
      const slotTop = panel.y - panel.height / 2 + h / 2
      const top = (arcY + (slotTop - arcY) * glide - panel.y) * (1 - unfold)
      const width = miniature * lift + (1 - miniature) * unfold
      const tilt =
        (1 - unfold) *
        (Math.sin(arc * Math.PI) * (alongEdge ? -16 : 16) - 4 * arc)
      card.classList.toggle('unpacking', t > 0 && t < 1)
      card.style.opacity = clamp(t * 42)
      card.style.pointerEvents = t < 0.9 ? 'none' : ''
      card.style.transform = t === 1 ? '' : pose(x, top, tilt, width)
      if (t > 0 && t < 0.13)
        card.style.clipPath = 'inset(0 0 ' + (1 - lift) * 50 + '% 0)'
      else card.style.clipPath = ''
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
    packing = !unpack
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
    // Drain while the flap lifts, before the overview leaves its slot.
    const drain = packing && cards[0] === overview && visible.includes(0) ? 115 : 0
    const flapTime = Math.max(drain, 85 * (1 - initialLid))
    const cardTime = unpack ? 155 : 130
    const gap = 22
    const interval = cardTime + gap
    const flight = Math.max(0, visible.length * interval - gap)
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
