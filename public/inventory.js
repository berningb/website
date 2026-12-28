;(() => {
  const inventory = field('work')
  const slots = [...inventory.querySelectorAll('[role="tab"]')]
  const select = (slot) => {
    for (const button of slots) {
      const selected = button === slot
      button.setAttribute('aria-selected', selected)
      button.tabIndex = selected ? 0 : -1
      field(button.getAttribute('aria-controls')).hidden = !selected
    }
    slot.focus({ preventScroll: true })
  }

  for (const trigger of [field('pack'), field('browse')]) {
    trigger.onclick = () => {
      const from = trigger.getBoundingClientRect()
      inventory.showModal()
      inventory.scrollTop = 0
      select(slots.find((slot) => slot.tabIndex === 0))
      if (!reduced.matches) {
        const to = inventory.getBoundingClientRect()
        const dx = from.left + from.width / 2 - to.left - to.width / 2
        const dy = from.top + from.height / 2 - to.top - to.height / 2
        inventory.animate(
          [
            {
              transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.08)',
              opacity: 0,
            },
            { transform: 'translate(0,0) scale(1)', opacity: 1 },
          ],
          { duration: 340, easing: 'cubic-bezier(.18,.83,.27,1)' },
        )
      }
    }
  }
  const loot = field('loot')
  let timer
  inventory.addEventListener('click', (event) => {
    const found = event.target.closest('.keepsake')
    if (!found) return
    loot.textContent = found.title
    clearTimeout(timer)
    timer = setTimeout(() => (loot.textContent = ''), 2200)
  })
  inventory.addEventListener('close', () => (loot.textContent = ''))
  field('close-pack').onclick = () => inventory.close()
  inventory.addEventListener('click', (event) => {
    if (event.target !== inventory) return
    const r = inventory.getBoundingClientRect()
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      inventory.close()
  })
  slots.forEach((slot, i) => {
    slot.onclick = () => select(slot)
    slot.onkeydown = (e) => {
      const n = slots.length
      const next = {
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
