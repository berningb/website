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

  for (const trigger of [field('pack'), field('browse')]) {
    trigger.onclick = () => {
      inventory.showModal()
      inventory.scrollTop = 0
      select(slots.find((slot) => slot.tabIndex === 0))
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
  field('close-pack').onclick = () => inventory.close()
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
