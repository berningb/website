;(() => {
  const storageKey = 'poe-hidden-keepsakes'
  const keepsakes = [
    {
      project: 'front',
      name: 'Siege crown',
      x: '75%',
      y: '58%',
      shape:
        '<path fill="#ffbd45" d="M1 4l4 3 3-5 3 5 4-3-2 9H3z"/><path fill="#fff7aa" d="M3 10h10v2H3z"/><path fill="#dc3448" d="M7 7h2v2H7z"/>',
    },
    {
      project: 'prison',
      name: 'Warden’s key',
      x: '69%',
      y: '71%',
      shape:
        '<path fill="#ffc54f" fill-rule="evenodd" d="M9 1h5v2h2v5h-2v2h-5l-2 2 2 2-2 2-2-2-2 2-3-3 7-7V3h2zM10 4v3h3V4z"/><path fill="#fff5b5" d="M9 2h5v1H9zM2 12l6-6 1 1-6 6z"/>',
    },
    {
      project: 'colony',
      name: 'Golden acorn',
      x: '73%',
      y: '78%',
      shape:
        '<path fill="#ffbd56" d="M3 6h10v5h-2v2H9v2H7v-2H5v-2H3z"/><path fill="#884039" d="M2 4h4V2h2V0h2v4h4v3H2z"/><path fill="#fff6a5" d="M5 7h2v4H5z"/>',
    },
    {
      project: 'hearth',
      name: 'Ember shard',
      x: '76%',
      y: '77%',
      shape:
        '<path fill="#ffba62" d="M8 1h2v3h2v3h2v4h-2v3H6v-2H4V8h2V5h2z"/><path fill="#fff0a6" d="M8 4h2v3h2v3h-2v2H8v-2H6V8h2z"/>',
    },
    {
      project: 'pixel',
      name: 'Royal crown',
      x: '82%',
      y: '45%',
      shape:
        '<path fill="#df8c29" d="M1 3l4 4 3-6 3 6 4-4-2 11H3z"/><path fill="#ffdc61" d="M2 5l3 3 3-5 3 5 3-3-1 6H3z"/><path fill="#2865cd" d="M7 8h2v2H7z"/>',
    },
    {
      project: 'isles',
      name: 'Clan silver',
      x: '62%',
      y: '80%',
      shape:
        '<path fill="#8396bc" d="M5 1h6v2h2v2h2v6h-2v2h-2v2H5v-2H3v-2H1V5h2V3h2z"/><path fill="#eefaff" d="M5 3h6v2h2v5h-2v2H5v-2H3V5h2z"/><path fill="#7288a5" d="M8 4l3 4-3 3-3-3z"/>',
    },
    {
      project: 'fish',
      name: 'Pond pearl',
      x: '69%',
      y: '66%',
      shape:
        '<path fill="#9881bd" d="M5 2h6v2h2v2h1v5h-2v2H5v-1H3v-2H2V6h1V4h2z"/><path fill="#fae8ec" d="M5 3h5v1h2v5h-2v2H5V9H4V5h1z"/><path fill="white" d="M6 4h3v2H6z"/>',
    },
    {
      project: 'vortex',
      name: 'Star compass',
      x: '21%',
      y: '25%',
      shape:
        '<path fill="#f2d27a" d="M8 0h2v6h2v2h4v2h-4v2h-2v4H8v-4H6v-2H2V8h4V6h2z"/><path fill="#fff6ce" d="M8 3h2v4h2v2H8z"/>',
    },
    {
      project: 'bender',
      name: 'River glass',
      x: '79%',
      y: '78%',
      shape:
        '<path fill="#8ddfe6" d="M8 0h2v2h2v2h2v3h2v4h-2v3h-2v2H6v-2H4v-3H2V7h2V4h2V2h2z"/><path fill="#d9fff1" d="M8 3h2v3h2v3h-2v3H8V9H6V6h2z"/>',
    },
  ]

  let found = new Set()
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]')
    if (Array.isArray(saved))
      found = new Set(
        saved.filter((key) => keepsakes.some((item) => item.project === key)),
      )
  } catch {
    // Keep the collection usable when storage is unavailable.
  }

  const style = document.createElement('style')
  style.textContent = `
    .keepsake {
      position:absolute; z-index:3; left:var(--keepsake-x); top:var(--keepsake-y);
      display:grid; place-items:center; width:44px; height:44px; padding:0;
      background:transparent; translate:-50% -50%; color:var(--accent);
      transition:opacity .2s ease, transform .2s ease;
      animation: keepsake-wink 3.6s ease-in-out infinite;
    }
    .keepsake svg { width:17px; height:17px; image-rendering:pixelated; filter:drop-shadow(0 0 3px currentColor); }
    .keepsake:hover, .keepsake:focus-visible, .keepsake[aria-pressed="true"] {
      opacity:1; transform:scale(1.12);
      filter:drop-shadow(0 0 5px #fff4bf);
    }
    .keepsake:focus-visible {outline:2px solid var(--text)}
    .keepsake[aria-pressed="true"] { animation:none; opacity:.36; transform:scale(.78); }
    #treasures { margin:10px 0 0; color:var(--muted); font-size:14px; line-height:1.5; }
    #treasures strong { color:var(--accent); font-variant-numeric:tabular-nums; }
    @keyframes keepsake-wink { 0%,100% { opacity:.54; } 50% { opacity:.88; } }
    @media (prefers-reduced-motion:reduce) { .keepsake { animation:none; transition:none; } }
  `
  document.head.append(style)

  const progress = document.getElementById('treasures')
  progress.setAttribute('aria-live', 'polite')
  function updateProgress() {
    progress.innerHTML =
      '<strong>' +
      found.size +
      ' of ' +
      keepsakes.length +
      '</strong> keepsakes found. Look closely at each moving scene.'
  }

  for (const item of keepsakes) {
    const cover = document.querySelector('.project.' + item.project + ' .cover')
    if (!cover) continue
    const button = document.createElement('button')
    button.className = 'keepsake'
    button.type = 'button'
    button.style.setProperty('--keepsake-x', item.x)
    button.style.setProperty('--keepsake-y', item.y)
    button.setAttribute('aria-pressed', String(found.has(item.project)))
    button.setAttribute(
      'aria-label',
      found.has(item.project)
        ? item.name + ', collected'
        : 'Find hidden keepsake in ' + item.project,
    )
    button.title = found.has(item.project)
      ? item.name + ' — collected'
      : 'A hidden keepsake'
    button.innerHTML =
      '<svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges">' +
      item.shape +
      '</svg>'
    if (found.has(item.project)) cover.classList.add('keepsake-found')
    button.addEventListener('click', () => {
      if (found.has(item.project)) return
      found.add(item.project)
      try {
        localStorage.setItem(storageKey, JSON.stringify([...found]))
      } catch {
        // The current page still keeps the find for this visit.
      }
      button.setAttribute('aria-pressed', 'true')
      button.setAttribute('aria-label', item.name + ', collected')
      button.title = item.name + ' — collected'
      cover.classList.add('keepsake-found')
      updateProgress()
      if (found.size === keepsakes.length) unlock('treasure')
      else {
        const output = document.querySelector('#discovery')
        if (output) {
          output.textContent = '✦ ' + item.name + ' found'
          clearTimeout(notice)
          notice = setTimeout(() => (output.textContent = ''), 3400)
        }
      }
    })
    cover.setAttribute('role', 'group')
    cover.append(button)
  }
  updateProgress()
})()
