;(() => {
  let context
  let enabled = false
  let hidden = document.hidden
  let current = ''
  let noiseGain
  let noiseFilter
  let windGain
  let fireGain
  let fireTimer
  let season = ''
  let night = false
  let burning = false

  function ramp(param, value, seconds = 0.8) {
    if (!context) return
    const now = context.currentTime
    if (typeof param.cancelAndHoldAtTime === 'function')
      param.cancelAndHoldAtTime(now)
    else {
      param.cancelScheduledValues(now)
      param.setValueAtTime(param.value, now)
    }
    param.setTargetAtTime(value, now, seconds / 3)
  }

  function makeNoise() {
    const length = context.sampleRate * 3
    const buffer = context.createBuffer(1, length, context.sampleRate)
    const samples = buffer.getChannelData(0)
    let low = 0
    for (let i = 0; i < length; i++) {
      low = low * 0.985 + (Math.random() * 2 - 1) * 0.015
      samples[i] = low * 4
    }
    const source = context.createBufferSource()
    source.buffer = buffer
    source.loop = true
    source.connect(noiseFilter)
    source.start()
    return source
  }

  function start() {
    if (context || !enabled) return
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio) return
    try {
      context = new Audio()
      noiseFilter = context.createBiquadFilter()
      noiseFilter.type = 'lowpass'
      noiseFilter.frequency.value = 850
      noiseGain = context.createGain()
      noiseGain.gain.value = 0
      noiseFilter.connect(noiseGain).connect(context.destination)

      const wind = makeNoise()
      const windFilter = context.createBiquadFilter()
      windFilter.type = 'lowpass'
      windFilter.frequency.value = 115
      windGain = context.createGain()
      windGain.gain.value = 0
      wind.connect(windFilter).connect(windGain).connect(context.destination)

      fireGain = context.createGain()
      fireGain.gain.value = 0
      fireGain.connect(context.destination)
      updateAmbience(current.split('|')[0] || 'Clear', night, burning, season)
    } catch {
      context = undefined
    }
  }

  function crackle() {
    if (!context || !enabled || hidden || !burning) return
    const now = context.currentTime
    const duration = 0.035 + Math.random() * 0.09
    const oscillator = context.createOscillator()
    const filter = context.createBiquadFilter()
    const envelope = context.createGain()
    oscillator.type = 'triangle'
    oscillator.frequency.setValueAtTime(180 + Math.random() * 950, now)
    oscillator.frequency.exponentialRampToValueAtTime(
      90 + Math.random() * 130,
      now + duration,
    )
    filter.type = 'bandpass'
    filter.frequency.value = 650 + Math.random() * 1400
    filter.Q.value = 0.55
    envelope.gain.setValueAtTime(0.0001, now)
    envelope.gain.exponentialRampToValueAtTime(
      0.012 + Math.random() * 0.012,
      now + 0.008,
    )
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    oscillator.connect(filter).connect(envelope).connect(fireGain)
    oscillator.start(now)
    oscillator.stop(now + duration + 0.015)
    oscillator.onended = () => {
      oscillator.disconnect()
      filter.disconnect()
      envelope.disconnect()
    }
  }

  function sync() {
    if (!context || !enabled || hidden) {
      if (fireTimer) clearTimeout(fireTimer)
      fireTimer = undefined
      if (context) context.suspend().catch(() => {})
      return
    }
    context.resume().catch(() => {})
    const map = {
      Clear: [620, 0.022, 0.006],
      Fog: [310, 0.034, 0.009],
      Rain: [1900, 0.075, 0.004],
      Storm: [2450, 0.105, 0.014],
      Snow: [1050, 0.028, 0.003],
    }
    const [frequency, noise, wind] = map[current.split('|')[0]] || map.Clear
    ramp(noiseFilter.frequency, frequency, 1.2)
    ramp(noiseGain.gain, noise, 1.3)
    const seasonalWind =
      { Winter: 0.004, Spring: 0, Summer: -0.001, Autumn: 0.003 }[season] || 0
    ramp(
      windGain.gain,
      Math.max(0.001, wind * (night ? 1.2 : 1) + seasonalWind),
      1.4,
    )
    ramp(fireGain.gain, burning ? 0.25 : 0, 0.45)
    if (burning && !fireTimer) {
      const tick = () => {
        if (!enabled || hidden || !burning) {
          fireTimer = undefined
          return
        }
        crackle()
        fireTimer = setTimeout(tick, 450 + Math.random() * 1100)
      }
      fireTimer = setTimeout(tick, 300)
    }
  }

  function setAmbience(value) {
    enabled = Boolean(value)
    if (enabled) start()
    sync()
  }

  function updateAmbience(weatherType, isNight, isBurning, seasonName) {
    night = Boolean(isNight)
    burning = Boolean(isBurning)
    season = seasonName || ''
    const type = ['Clear', 'Fog', 'Rain', 'Storm', 'Snow'].includes(weatherType)
      ? weatherType
      : 'Clear'
    const next = [type, night, burning, season].join('|')
    if (next === current) return
    current = next
    sync()
  }

  document.addEventListener('visibilitychange', () => {
    hidden = document.hidden
    sync()
  })

  window.setAmbience = setAmbience
  window.updateAmbience = updateAmbience
})()
