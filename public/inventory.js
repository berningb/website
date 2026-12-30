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
  function paintSidePocket(open) {
    const depth = Math.round(open * 6)
    if (!depth) return
    const edge = '#170f24'
    const box = (x, y, w, h, color) => {
      ink.fillStyle = color
      ink.fillRect(x, y, w, h)
    }
    const width = 3 + depth
    box(17, 8, width, 9, edge)
    box(18, 9, width - 2, 2, '#492136')
    // Raise a steel wrench through the expanding side pouch.
    const lift = Math.round(clamp((open - 0.4) / 0.6) * 11)
    if (lift) {
      const y = 11 - lift
      ink.save()
      ink.beginPath()
      ink.rect(17, y, 11, lift)
      ink.clip()
      box(19, y, 3, 6, edge)
      box(23, y, 3, 6, edge)
      box(20, y + 3, 5, 9, edge)
      box(20, y + 1, 1, 4, '#fff4d1')
      box(24, y + 1, 1, 4, '#91b7ce')
      box(21, y + 4, 3, 2, '#d3eff7')
      box(21, y + 6, 3, 6, '#60839f')
      box(21, y + 6, 1, 6, '#d3eff7')
      ink.restore()
    }
    box(18, 11, width - 2, 5, '#793039')
    box(18, 11, width - 2, 1, '#ffb760')
    box(18, 12, width - 3, 3, '#bf4635')
    box(18 + Math.floor(depth / 2), 12, 1, 2, '#ffe397')
  }
  function paintFrontPocket(open) {
    const depth = Math.round(open * 3)
    if (!depth) return
    const edge = '#170f24'
    const box = (x, y, w, h, color) => {
      ink.fillStyle = color
      ink.fillRect(x, y, w, h)
    }
    // Pull the front pocket outward, then lift the résumé through its opening.
    box(3, 11, 14, 7 + depth, edge)
    box(4, 12, 12, depth, '#492136')
    const lift = Math.round(clamp((open - 0.25) / 0.75) * 7)
    if (lift) {
      const top = 13 - lift
      ink.save()
      ink.beginPath()
      ink.rect(5, top, 10, 11 + depth - top)
      ink.clip()
      box(5, top, 10, 9, edge)
      box(6, top + 1, 8, 8, '#ffe5ae')
      box(7, top + 2, 2, 3, '#bf4635')
      box(10, top + 2, 3, 1, '#77455a')
      box(10, top + 4, 2, 1, '#77455a')
      box(7, top + 6, 6, 1, '#b97a56')
      ink.restore()
    }
    box(3, 11 + depth, 14, 7, edge)
    box(4, 12 + depth, 12, 5, '#793039')
    box(4, 12 + depth, 12, 1, '#ffb760')
    box(5, 13 + depth, 10, 3, '#bf4635')
    box(9, 13 + depth, 2, 2, '#ffe397')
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
    const tools = sections[active].id === 'tools' && travel === 1
    const open = lid ?? (skills || tools ? 1 : openingAt(y))
    const mainLid = skills || tools ? 0 : open
    const scale = (start.width * 24) / 18 / end.width
    const dx = (start.x - end.x) * (1 - travel)
    const dy =
      (start.y - pinAt - end.y) * (1 - travel) + mainLid * end.width * 0.08
    const size = scale + (1 - scale) * travel
    sprite.style.visibility = y || reduced.matches ? 'visible' : 'hidden'
    pack.style.visibility = y && !reduced.matches ? 'hidden' : ''
    ink.clearRect(-8, -8, 36, 34)
    paintPack(ink, burning, mainLid, 1 - travel)
    if (skills) paintFrontPocket(open)
    if (tools) paintSidePocket(open)
    sprite.style.transform = pose(dx, dy, 0, size)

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
    const pocket = skills || sections[active].id === 'tools'
    const initialLid = pocket ? 1 : openingAt(initialY)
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
    const cardTime = pocket ? (unpack ? 440 : 320) : unpack ? 155 : 130
    const gap = 22
    const interval = cardTime + gap
    const flight = Math.max(0, visible.length * interval - gap)
    const seamTime = pocket ? 0 : 150
    const total = flight + flapTime + seamTime
    return new Promise((resolve) => {
      function step(now) {
        elapsed = reduced.matches
          ? total
          : Math.min(total, elapsed + Math.min(40, Math.max(0, now - last)))
        last = now
        const moving = unpack ? elapsed - seamTime : elapsed - flapTime
        const flap = unpack ? total - elapsed : elapsed
        const seam = unpack ? elapsed : total - elapsed
        lid = pocket
          ? ease(clamp(seam / 320))
          : ease(clamp(seam / seamTime)) *
            (initialLid + (1 - initialLid) * ease(clamp(flap / Math.max(1, flapTime))))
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
