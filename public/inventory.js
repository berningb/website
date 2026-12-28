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
  let bagScale = 1
  function paintSatchel(open) {
    const edge = '#130f28'
    const gold = '#ffbc61'
    const box = (x, y, w, h, color) => {
      ink.fillStyle = color
      ink.fillRect(x, y, w, h)
    }
    // A hinged flap behind the document pocket.
    const flap = 5 - Math.round(6 * open)
    box(6, flap - 4, 8, 5, edge)
    box(7, flap - 3, 6, 3, gold)
    box(8, flap - 2, 4, 2, edge)
    box(-1, flap, 22, 10, edge)
    box(0, flap + 1, 20, 8, '#225168')
    box(1, flap + 1, 18, 1, '#63d4be')
    box(-1, 7, 22, 12, edge)
    box(0, 8, 20, 10, '#19334c')
    const paper = 8 - Math.round(12 * open)
    box(4, paper, 12, 11, edge)
    box(5, paper + 1, 10, 10, '#ffe5ae')
    box(6, paper + 2, 3, 3, '#be5346')
    box(10, paper + 2, 4, 1, '#77455a')
    box(10, paper + 4, 3, 1, '#77455a')
    box(6, paper + 6, 8, 1, '#b97a56')
    box(6, paper + 8, 6, 1, '#b97a56')
    box(-1, 9, 22, 10, edge)
    box(0, 10, 20, 8, '#21516a')
    box(1, 10, 18, 6, '#298982')
    box(1, 10, 18, 1, '#83ead2')
    for (const x of [2, 16]) {
      box(x, 10, 2, 8, '#60364a')
      box(x, 11, 2, 2, gold)
    }
    box(7, 10, 6, 5, edge)
    box(8, 10, 4, 4, gold)
    box(8, 10, 4, 1, '#fff6b1')
    box(9, 12, 2, 1, '#804048')
  }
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
    pinAt = work.getBoundingClientRect().top + scrollY
    start = center(pack)
    start.y += scrollY
    end = center(sprite.parentElement)
    end.y = bar.offsetHeight / 2
    distance = Math.min(330, innerHeight * 0.45)
    // Use each card's normal position, including wrapped text on phones.
    // Cards in the same row fade in together.
    const first = distance * 0.46
    const duration = Math.min(160, innerHeight * 0.22, work.offsetTop * 0.22)
    panels = cards.map((el) => {
      const point = center(el)
      if (el === overview) {
        // Only fill as the language rows enter the viewport on the way down.
        point.barEntry = center(languages).y + scrollY - innerHeight
      }
      point.y += scrollY - pinAt
      const entry = point.y - el.offsetHeight / 2 + pinAt - innerHeight
      const from = Math.max(first, entry - 100)
      return { ...point, from, to: from + duration }
    })
    const available = work.offsetTop + work.offsetHeight - innerHeight - 54
    const last = panels.at(-1).to
    if (last > available) {
      const ratio = Math.max(1, available - first) / (last - first)
      for (const p of panels) {
        p.from = first + (p.from - first) * ratio
        p.to = first + (p.to - first) * ratio
      }
    }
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
    const skills = cards[0] === overview && travel === 1
    const open = lid ?? (skills ? 1 : openingAt(y))
    const scale = (start.width * 24) / 18 / end.width
    const dx = (start.x - end.x) * (1 - travel)
    const dy =
      (start.y - pinAt - end.y) * (1 - travel) + open * end.width * 0.08
    const size = scale + (1 - scale) * travel
    sprite.style.visibility = y || reduced.matches ? 'visible' : 'hidden'
    pack.style.visibility = y && !reduced.matches ? 'hidden' : ''
    ink.clearRect(-8, -8, 36, 34)
    if (skills) paintSatchel(open)
    else paintPack(ink, burning, open, 1 - travel)
    sprite.style.transform = pose(dx, dy, 0, size * bagScale)

    cards.forEach((card, i) => {
      const panel = panels[i]
      const scrollAmount = amountAt(panel, y)
      const t = scrollAmount * (reveal[i] ?? 1)
      if (card === overview) {
        const open = reveal[i] ?? 1
        card.style.clipPath = open === 1 ? '' : `inset(0 0 ${(1 - open) * 100}% round 26px)`
        const exposure = reduced.matches ? 1 : clamp((y - panel.barEntry + 80) / 150)
        languages.style.setProperty('--exposure', exposure)
        languages.classList.toggle('filled', !packing && t > 0.85)
      }
      card.style.opacity = t
      card.style.pointerEvents = t < 0.9 ? 'none' : ''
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
    const skills = cards[0] === overview
    const initialLid = skills ? 1 : openingAt(initialY)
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
    const cardTime = unpack && cards[0] === overview ? 440 : unpack ? 155 : 130
    const gap = 22
    const interval = cardTime + gap
    const flight = Math.max(0, visible.length * interval - gap)
    const swap = 130
    const total = flight + flapTime + swap
    return new Promise((resolve) => {
      function step(now) {
        elapsed = reduced.matches
          ? total
          : Math.min(total, elapsed + Math.min(40, Math.max(0, now - last)))
        last = now
        const moving = unpack ? elapsed - swap : elapsed - flapTime
        const flap = unpack ? total - elapsed : elapsed
        bagScale = ease(clamp((unpack ? elapsed : total - elapsed) / swap))
        lid = skills
          ? ease(clamp((unpack ? moving : total - elapsed - swap) / 280))
          : initialLid + (1 - initialLid) * ease(clamp(flap / Math.max(1, flapTime)))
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
      // Keep the lake in view when the tabs are still below the top edge.
      if (scrollY > pinAt) window.scrollTo({ top: pinAt, behavior: 'instant' })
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
  pack.onclick = () => {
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
    pack.style.visibility = 'visible'
    pack.focus({ preventScroll: true })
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
