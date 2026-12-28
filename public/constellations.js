;(() => {
  const points = [
    [12, 24],
    [31, 39],
    [46, 37],
    [62, 19],
    [61, 48],
    [76, 57],
    [54, 69],
    [37, 84],
    [15, 58],
  ]
  const total = points.length
  const key = 'poe-constellation-found'
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let complete = false
  try {
    complete = localStorage.getItem(key) === 'yes'
  } catch {}

  const journal = document.querySelector('dialog')
  const launch = journal?.querySelector('#starmap')
  if (!journal || !launch) return

  const style = document.createElement('style')
  style.textContent = `
    .star-quest { width:min(92vw,520px); max-height:88svh; overflow:auto; padding:clamp(20px,5vw,34px); border:1px solid #7899d0; border-radius:18px; color:#f2eddf; background:linear-gradient(145deg,#17203a,#11162b 72%); box-shadow:0 18px 70px #050718bb; }
    .star-quest::backdrop { background:#080b1bbd; backdrop-filter:blur(5px); }
    .star-quest h2 { margin:0 0 8px; color:#f7d99a; font:normal clamp(34px,9vw,48px)/1 Jersey,monospace; }
    .star-quest p { margin:0; color:#c0cce0; line-height:1.5; }
    .star-quest-close { float:right; width:44px; height:44px; border:1px solid #65799f; border-radius:50%; color:#e7e8ef; background:#26314b; font-size:25px; cursor:pointer; }
    .star-map { position:relative; width:min(100%,430px); margin:22px auto 14px; aspect-ratio:1.38; overflow:hidden; border:1px solid #47577b; border-radius:14px; background:radial-gradient(ellipse at 48% 48%,#263252 0,#171e38 58%,#11172b 100%); touch-action:manipulation; }
    .star-map:before, .star-map:after { content:''; position:absolute; inset:0; pointer-events:none; opacity:.6; background-image:radial-gradient(#f1e8c6 1px,transparent 1.5px),radial-gradient(#b7ccef 1px,transparent 1.5px); background-size:61px 53px,83px 71px; background-position:8px 13px,29px 32px; }
    .star-map svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; pointer-events:none; }
    .star-map polyline { fill:none; stroke:#ffdfa1; stroke-width:.65; stroke-linecap:round; stroke-linejoin:round; filter:drop-shadow(0 0 2px #f3c983); vector-effect:non-scaling-stroke; }
    .star-point { position:absolute; z-index:1; display:grid; place-items:center; width:38px; height:38px; padding:0; border:0; border-radius:50%; color:#9bb0d4; background:transparent; transform:translate(-50%,-50%); cursor:pointer; }
    .star-point:after { content:''; width:7px; height:7px; background:#c9d8ed; box-shadow:0 0 8px 2px #b7d1ff; clip-path:polygon(40% 0,60% 0,70% 30%,100% 40%,100% 60%,70% 70%,60% 100%,40% 100%,30% 70%,0 60%,0 40%,30% 30%); }
    .star-point[aria-pressed=true]:after { width:10px; height:10px; background:#fff0b0; box-shadow:0 0 13px 4px #ffcf77; }
    .star-point.next:after {background:#ffda80;width:16px;height:16px}
    .star-point.next {filter:drop-shadow(0 0 5px #ffb340)}
    .star-point:hover:after, .star-point:focus-visible:after { background:#fff7cc; box-shadow:0 0 14px 5px #ffe6a0; }
    .star-point:focus-visible { outline:2px solid #fff1bd; outline-offset:1px; }
    .star-progress { min-height:1.5em; text-align:center; color:#f4d9a2 !important; font-size:15px; }
    .star-quest-foot { margin-top:8px !important; text-align:center; font-size:13px; }
    @media (prefers-reduced-motion:no-preference) { .star-quest { animation:star-quest-enter .32s ease-out both; } .star-point:after { transition:all .16s ease-out; } @keyframes star-quest-enter { from { opacity:0; transform:translateY(8px) scale(.98); } to { opacity:1; transform:none; } } }
  `
  document.head.append(style)

  const dialog = document.createElement('dialog')
  dialog.className = 'star-quest'
  dialog.setAttribute('aria-labelledby', 'star-quest-title')
  dialog.innerHTML = `
    <button type="button" class="star-quest-close" aria-label="Close star map">×</button>
    <h2 id="star-quest-title">Fox in the stars</h2>
    <p>Follow the small lights around the fox’s face.</p>
    <div class="star-map" aria-label="Nine stars arranged as a fox constellation">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points=""></polyline></svg>
    </div>
    <p class="star-progress" aria-live="polite" role="status"></p>
    <p class="star-quest-foot">Choose each star in order. You can use Tab and Enter.</p>
  `
  document.body.append(dialog)
  const map = dialog.querySelector('.star-map')
  const line = map.querySelector('polyline')
  const status = dialog.querySelector('.star-progress')
  const buttons = points.map(([x, y], index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'star-point'
    button.style.left = x + '%'
    button.style.top = y + '%'
    button.setAttribute('aria-label', `Star ${index + 1} of ${total}`)
    button.setAttribute('aria-pressed', 'false')
    map.append(button)
    return button
  })
  let progress = complete ? total : 0

  function paint() {
    const connected = points
      .slice(0, progress)
      .map(([x, y]) => x + ',' + y)
      .join(' ')
    line.setAttribute(
      'points',
      complete ? connected + ' ' + points[0].join(',') : connected,
    )
    buttons.forEach((button, index) => {
      button.classList.toggle('next', index === progress)
      const active = index < progress
      button.setAttribute('aria-pressed', String(active))
      if (active)
        button.setAttribute(
          'aria-label',
          `Star ${index + 1} of ${total}, connected`,
        )
      else button.setAttribute('aria-label', `Star ${index + 1} of ${total}`)
    })
    status.textContent = complete
      ? 'The fox is yours. Its light now rests above the lake.'
      : `Connected ${progress} of ${total} stars. ${progress ? 'Keep following the fox.' : 'Begin with the warm star at the left.'}`
  }

  buttons.forEach((button, index) =>
    button.addEventListener('click', () => {
      if (complete) return
      if (index === progress) {
        progress++
        if (progress === total) {
          complete = true
          try {
            localStorage.setItem(key, 'yes')
          } catch {}
          unlock('constellation')
          render(performance.now())
          status.textContent =
            'The fox is yours. Its light now rests above the lake.'
          launch.textContent = '✦  Constellation traced'
        }
      } else {
        progress = index === 0 ? 1 : 0
      }
      paint()
      if (progress < total) buttons[Math.min(progress, total - 1)].focus()
    }),
  )

  if (complete) launch.textContent = '✦ Constellation traced'
  launch.addEventListener('click', () => {
    paint()
    dialog.showModal()
    buttons[progress < total ? progress : 0].focus()
  })
  dialog
    .querySelector('.star-quest-close')
    .addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      const box = dialog.getBoundingClientRect()
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      )
        dialog.close()
    }
  })
  dialog.addEventListener('close', () => launch.focus())
  paint()

  window.drawConstellations = (ctx, w, h, t) => {
    if (!complete || !w || !h) return
    ctx.save()

    const left = w * 0.17
    const top = h * 0.023
    const unit = Math.min(w * 0.0025, h * 0.0031)
    const alpha = reduced.matches ? 0.56 : 0.52 + Math.sin(t * 1.1) * 0.055
    ctx.globalAlpha = alpha
    ctx.strokeStyle = '#ffe2a6'
    ctx.lineWidth = Math.max(0.65, w * 0.00115)
    ctx.beginPath()
    points.forEach(([x, y], index) => {
      const sx = left + x * unit
      const sy = top + y * unit * 0.7
      if (index === 0) ctx.moveTo(sx, sy)
      else ctx.lineTo(sx, sy)
    })
    ctx.closePath()
    ctx.stroke()
    points.forEach(([x, y], index) => {
      const sx = Math.round(left + x * unit)
      const sy = Math.round(top + y * unit * 0.7)
      const size = index === 3 || index === 6 ? 2 : 1
      ctx.fillStyle = '#fff2c0'
      ctx.fillRect(sx - size / 2, sy - size / 2, size, size)
    })
    ctx.restore()
  }
})()
