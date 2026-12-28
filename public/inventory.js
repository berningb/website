;(() => {
  const inventory = field('work')
  const slots = [...inventory.querySelectorAll('[role="tab"]')]
  let hoverTimer
  const select = (slot, focus = true) => {
    clearTimeout(hoverTimer)
    for (const button of slots) {
      const selected = button === slot
      button.setAttribute('aria-selected', selected)
      button.tabIndex = selected ? 0 : -1
      field(button.getAttribute('aria-controls')).hidden = !selected
    }
    if (focus) slot.focus({ preventScroll: true })
  }

  const bag = inventory.querySelector('.rucksack')
  const gear = [
    inventory.querySelector('.mug'),
    ...slots,
    inventory.querySelector('.compass'),
  ]
  let flights = []
  let transition = 0

  // Measure the actual pocket and resting positions on either blanket layout.
  function flyItems() {
    const pocket = bag.getBoundingClientRect()
    const originX = pocket.left + pocket.width * 0.5
    const originY = pocket.top + pocket.height * 0.41
    return gear.flatMap((item, i) => {
      const rect = item.getBoundingClientRect()
      const dx = originX - rect.left - rect.width / 2
      const dy = originY - rect.top - rect.height / 2
      const lift = Math.min(100, innerHeight * 0.105, originY * 0.46)
      const delay = i * 65
      const spin = i % 2 ? -23 : 26
      const flight = item.animate(
        [
          {
            translate: dx + 'px ' + dy + 'px',
            scale: '.08',
            opacity: 0,
            transform: 'rotate(' + spin + 'deg)',
          },
          {
            translate: dx * 0.86 + 'px ' + (dy * 0.86 - lift * 0.8) + 'px',
            scale: '.58',
            opacity: 1,
            offset: 0.26,
          },
          {
            translate: dx * 0.42 + 'px ' + (dy * 0.42 - lift) + 'px',
            scale: '1.05',
            opacity: 1,
            offset: 0.55,
          },
          {
            translate: '0px 0px',
            scale: '.95',
            transform: 'rotate(0deg)',
            opacity: 1,
            offset: 0.9,
          },
          {
            translate: '0px 0px',
            scale: '1',
            transform: 'rotate(0deg)',
            opacity: 1,
          },
        ],
        {
          duration: 540,
          delay,
          fill: 'both',
          easing: 'cubic-bezier(.26,.54,.44,1)',
        },
      )
      const label = item.querySelector('span')
      if (!label) return [flight]
      return [
        flight,
        label.animate([{ opacity: 0 }, { opacity: 1 }], {
          delay: delay + 410,
          duration: 140,
          fill: 'both',
        }),
      ]
    })
  }

  async function pack(closing) {
    const token = ++transition
    clearTimeout(hoverTimer)
    inventory.classList.add('packing')
    inventory.classList.toggle('closing', closing)
    if (!reduced.matches) {
      if (!flights.length) {
        flights = flyItems()
        if (closing) for (const anim of flights) anim.currentTime = 810
      }
      if (closing)
        for (const anim of flights) {
          anim.playbackRate = -1.25
          anim.play()
        }
      await Promise.allSettled(flights.map((anim) => anim.finished))
    }
    if (token !== transition) return
    if (closing) inventory.close()
    for (const animation of flights) animation.cancel()
    flights = []
    inventory.classList.remove('packing', 'closing')
  }

  for (const trigger of [field('pack'), field('browse')]) {
    trigger.onclick = () => {
      inventory.showModal()
      inventory.scrollTop = 0
      select(slots.find((slot) => slot.tabIndex === 0))
      pack(false)
    }
  }
  new ResizeObserver(() => {
    if (inventory.open) drawBlanket(field('blanket'), night)
  }).observe(inventory)
  const loot = field('loot')
  let timer
  inventory.addEventListener('click', (event) => {
    const found = event.target.closest('.keepsake')
    if (!found) return
    loot.textContent = found.title
    clearTimeout(timer)
    timer = setTimeout(() => (loot.textContent = ''), 2200)
  })
  inventory.addEventListener('close', () => {
    clearTimeout(hoverTimer)
    loot.textContent = ''
  })
  function closePack() {
    if (inventory.classList.contains('closing')) return
    inventory.scrollTop = 0
    pack(true)
  }
  field('close-pack').onclick = closePack
  inventory.oncancel = (event) => {
    event.preventDefault()
    closePack()
  }
  slots.forEach((slot, i) => {
    slot.onpointerenter = slot.onpointermove = (event) => {
      if (event.pointerType !== 'mouse' || slot.tabIndex === 0) return
      clearTimeout(hoverTimer)
      hoverTimer = setTimeout(() => select(slot, false), 145)
    }
    slot.onpointerleave = () => clearTimeout(hoverTimer)
    slot.onclick = () => select(slot)
    slot.onkeydown = (e) => {
      const n = slots.length
      const next = {
        ArrowUp: (i + n - 1) % n,
        ArrowDown: (i + 1) % n,
        ArrowLeft: (i + n - 1) % n,
        ArrowRight: (i + 1) % n,
        Home: 0,
        End: n - 1,
      }[e.key]
      if (next === undefined) return
      e.preventDefault()
      select(slots[next])
    }
  })
})()
