// ============================================================
// Original Clean Hero Look + Precision Smooth 360° Engine
// Pre-decoded ImageBitmap · Zero hair jump · Unified rAF loop
// ============================================================

const nav = document.querySelector('nav'), menu = document.querySelector('#menu')
const header = document.querySelector('header')
const brandLink = header.firstElementChild
const lens = nav.querySelector('.lens')
const tabs = [...nav.querySelectorAll('a'), header.querySelector('.talk')]
const destinations = tabs.map(link => document.querySelector(link.hash))
const journey = document.querySelector('.journey')
const homeEl = document.getElementById('home')
const canvas = homeEl.querySelector('canvas')
const ctx = canvas.getContext('2d')
const waveCanvas = document.getElementById('hero-wave-front')
const wctx = waveCanvas.getContext('2d')
const badge = document.querySelector('#badge')
const portraitCanvas = badge.querySelector('.frame')
const pctx = portraitCanvas.getContext('2d')
const portraitAnchor = document.querySelector('.portrait')
const motion = document.querySelector('#motion')
const flight = document.querySelector('.flight')
const plume = flight.firstElementChild
const aboutCopy = document.querySelector('#about>p')
const introParts = document.querySelectorAll('.intro,.base')
const footer = document.getElementById('contact')
const contactHeading = footer.querySelector('h2')
const cards = [...document.querySelectorAll('article,.paper,.bio-card')]
const entries = [...document.querySelectorAll('.block h2')]
const glass = [...document.querySelectorAll('article,.paper,.skill,.credential,.connect,.bio-card')]
const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)')

const { sin, cos, PI, abs, min, max, hypot, round, floor, exp } = Math
const TAU = PI * 2
const clamp = (n, a = 0, b = 1) => max(a, min(b, n))
const smooth = n => { const t = clamp(n); return t * t * (3 - 2 * t) }
const smoother = n => { const t = clamp(n); return t * t * t * (t * (t * 6 - 15) + 10) }

// C² trapezoidal-velocity ease: zero velocity/accel at endpoints, constant cruise across 180° back pivot
function cruiseEase(x, r = 0.20) {
  const t = clamp(x), s = r / (1 - r)
  if (t < r) { const u = t / r; return u * u * u * (1 - 0.5 * u) * s }
  if (t > 1 - r) { const u = (1 - t) / r; return 1 - u * u * u * (1 - 0.5 * u) * s }
  return (t - 0.5 * r) / (1 - r)
}

// ============================================================
// Header & Mobile Navigation
// ============================================================
function syncHeader(scrollPos = scrollY) {
  const threshold = min(layout.vh * 0.36, 260)
  let current = 0
  for (let i = 1; i < tabs.length; i++) {
    if (layout.destTops[i] - scrollPos <= threshold) current = i
  }
  if (scrollPos + layout.vh >= layout.scrollHeight - 3) current = tabs.length - 1
  tabs.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
  const link = tabs[current]
  const contact = current === tabs.length - 1
  lens.style.opacity = contact ? 0 : 1
  if (!contact && link.offsetWidth) {
    lens.style.width = link.offsetWidth + 'px'
    lens.style.height = link.offsetHeight + 'px'
    lens.style.transform = `translate(${link.offsetLeft}px,${link.offsetTop}px)`
  }
  header.classList.toggle('compact', scrollPos > 45)
}
document.addEventListener('pointerdown', e => {
  if (nav.classList.contains('open') && !header.contains(e.target)) toggle(false)
})
header.addEventListener('click', e => { if (e.target.closest('a')) toggle(false) })
new ResizeObserver(() => syncHeader(scrollPos)).observe(nav)
function toggle(open) {
  if (open) lens.style.transition = 'none'
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', open)
  menu.textContent = open ? '×' : '☰'
  syncHeader(scrollPos)
  if (open) { lens.getBoundingClientRect(); lens.style.transition = '' }
}
menu.onclick = () => toggle(!nav.classList.contains('open'))
nav.onclick = () => toggle(false)
document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false) })

// ============================================================
// Cached Layout Metrics (Zero layout thrashing inside rAF)
// ============================================================
const layout = {
  w: innerWidth, vh: innerHeight, svh: innerHeight, mobile: innerWidth <= 800,
  dpr: min(devicePixelRatio || 1, 2), scrollHeight: 1, maxScroll: 1, journeyHeight: 1,
  portraitLeft: 0, portraitTop: 0, portraitW: 400, portraitH: 400,
  brandCX: 50, brandCY: 50, brandLeft: 23, brandTop: 23, brandSize: 54,
  plumeWidth: 320,
  aboutTop: 0, aboutBot: 0, aboutLeft: 0, aboutRight: 0,
  contactHeadingY: 0, contactHeight: 400,
  destTops: destinations.map(() => 0),
  glassTops: glass.map(() => 0),
  glassHeights: glass.map(() => 0),
  entryTops: entries.map(() => 0),
  stops: [0, 1, 2, 3, 4, 5, 6]
}

function docTop(el) {
  let y = 0
  for (let p = el; p; p = p.offsetParent) y += p.offsetTop
  return y
}

function measureLayout(forceSvh = false) {
  const newW = innerWidth
  const newVh = innerHeight
  const widthChanged = abs(newW - layout.w) > 1
  const newSvh = homeEl.clientHeight || newVh
  if (forceSvh || widthChanged || abs(newSvh - layout.svh) > 120 || !layout.svh) {
    layout.svh = newSvh
  }
  layout.w = newW
  layout.vh = newVh
  layout.mobile = newW <= 800
  layout.dpr = min(devicePixelRatio || 1, 2)
  layout.scrollHeight = document.documentElement.scrollHeight
  layout.maxScroll = max(1, layout.scrollHeight - layout.vh)
  layout.journeyHeight = journey.offsetHeight

  const pRect = portraitAnchor.getBoundingClientRect()
  const hRect = homeEl.getBoundingClientRect()
  layout.portraitW = pRect.width || min(newW * 0.6, layout.svh * 0.92)
  layout.portraitH = pRect.height || layout.portraitW
  layout.portraitLeft = pRect.left - hRect.left
  layout.portraitTop = pRect.top - hRect.top

  const bRect = brandLink.getBoundingClientRect()
  layout.brandSize = round(bRect.width) || (newW <= 870 ? 39 : 54)
  layout.brandLeft = bRect.left
  layout.brandTop = bRect.top
  layout.brandCX = bRect.left + bRect.width * 0.5
  layout.brandCY = bRect.top + bRect.height * 0.5

  layout.plumeWidth = plume.offsetWidth || (layout.mobile ? min(newW * 0.76, layout.svh * 0.42) : min(newW * 0.44, layout.svh * 0.46))

  const cRect = aboutCopy.getBoundingClientRect()
  layout.aboutTop = cRect.top + scrollY
  layout.aboutBot = cRect.bottom + scrollY
  layout.aboutLeft = cRect.left
  layout.aboutRight = cRect.right

  const chRect = contactHeading.getBoundingClientRect()
  layout.contactHeadingY = chRect.top + chRect.height * 0.5 + scrollY
  layout.contactHeight = footer.offsetHeight

  layout.destTops = destinations.map(el => el ? docTop(el) : 0)
  layout.glassTops = glass.map(el => docTop(el))
  layout.glassHeights = glass.map(el => el.offsetHeight)
  layout.entryTops = entries.map(el => docTop(el))
  for (const s of surfaces) s.docMidY = docTop(s.el) + s.el.offsetHeight * 0.5
  if (typeof glassLast !== 'undefined') glassLast.fill('')

  const end = layout.maxScroll
  const anchor = id => document.getElementById(id).offsetTop
  const start = max(0, layout.journeyHeight - layout.svh)
  const skills = anchor('skills') - layout.svh * 0.42
  const projects = anchor('projects') - layout.svh * 0.24
  const research = anchor('research') - layout.svh * 0.35
  const rows = layout.mobile ? 6 : 3
  const stops = [start, skills, projects]
  for (let i = 1; i <= rows; i++) stops.push(projects + (research - projects) * i / rows)
  stops.push(end)
  layout.stops = stops
}

// ============================================================
// Valid 360° Frame Sequence & True Face-Axis Alignment
// Skips broken optical-flow smear frame 39 (diff spike 5.97)
// Eliminates the 73→80 double-face / left-to-right hair flip!
// ============================================================
const VALID_FRAMES = []
for (let i = 0; i <= 38; i++) VALID_FRAMES.push(i)
VALID_FRAMES.push(40) // 40 clean unique frames
const LAST_UNIQUE = VALID_FRAMES.length - 1 // 39
const TOTAL_STEPS = LAST_UNIQUE * 2         // 78 continuous steps

// Smooth gentle face-axis offset (px in 1080 space): p00 nose center (-14px) -> p40 (0px)
const ANCHOR = Array.from({ length: 41 }, (_, i) => {
  const u = i / 40
  const dx = -14.0 * cos(u * PI * 0.5) * (1 - 0.15 * sin(u * PI))
  return [i === 40 ? 0 : +dx.toFixed(1), 0]
})

// Measured perceptual arc-length curve across VALID_FRAMES [0..38, 40] (eliminates 1.41× speed unevenness!)
const NORM_ARC = [
  0.0,0.0218,0.0445,0.0639,0.0834,0.1105,0.1369,0.1595,0.1818,0.2071,
  0.2319,0.2594,0.287,0.3145,0.342,0.3696,0.3971,0.4246,0.4521,0.4797,
  0.5072,0.5347,0.5622,0.588,0.6141,0.6416,0.6692,0.694,0.7186,0.7455,
  0.7721,0.7996,0.8272,0.8511,0.8739,0.9014,0.9288,0.9507,0.9725,1.0
]
function arcToSeqIndex(u) {
  const t = clamp(u)
  let lo = 0, hi = LAST_UNIQUE
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1
    if (NORM_ARC[mid] <= t) lo = mid; else hi = mid
  }
  const span = max(0.0001, NORM_ARC[hi] - NORM_ARC[lo])
  return lo + (t - NORM_ARC[lo]) / span
}
function phaseToFrameFloat(phase) {
  const p = clamp(phase)
  if (p <= 0.5) return arcToSeqIndex(p * 2)
  return TOTAL_STEPS - arcToSeqIndex((1 - p) * 2)
}

// ============================================================
// Native 1080×1080 HQ Pre-Decoder & Pixel-Snapped Crossfader
// Preserves full native pixels, suit, white shirt & dark tie!
// ============================================================
const portraitDecodeSize = () => 1080 // ALWAYS full native 1080×1080 on every device (never downsample to 640!)
const frameBitmaps = new Array(41).fill(null)
const frameLoading = new Array(41).fill(false)
let lastRenderKey = ''
let currentPortraitSize = 0

// Original clean vertical feather mask (keeps full suit, shirt & tie visible just like screenshot!)
const maskCanvas = document.createElement('canvas')
const mctx = maskCanvas.getContext('2d')

function buildPortraitMask(sz) {
  maskCanvas.width = maskCanvas.height = sz
  mctx.clearRect(0, 0, sz, sz)
  mctx.globalCompositeOperation = 'source-over'
  // Matches original linear-gradient(transparent 0%, black 5% 80%, transparent 100%)
  const vert = mctx.createLinearGradient(0, 0, 0, sz)
  vert.addColorStop(0, 'rgba(0,0,0,0)')
  vert.addColorStop(0.05, 'rgba(0,0,0,1)')
  vert.addColorStop(0.80, 'rgba(0,0,0,1)')
  vert.addColorStop(1, 'rgba(0,0,0,0)')
  mctx.fillStyle = vert
  mctx.fillRect(0, 0, sz, sz)

  // Whisper-soft outer side fade (prevents any hard shifted edge without touching shoulders)
  mctx.globalCompositeOperation = 'destination-in'
  const horiz = mctx.createLinearGradient(0, 0, sz, 0)
  horiz.addColorStop(0, 'rgba(0,0,0,0)')
  horiz.addColorStop(0.035, 'rgba(0,0,0,1)')
  horiz.addColorStop(0.965, 'rgba(0,0,0,1)')
  horiz.addColorStop(1, 'rgba(0,0,0,0)')
  mctx.fillStyle = horiz
  mctx.fillRect(0, 0, sz, sz)
  mctx.globalCompositeOperation = 'source-over'
}

function ensurePortraitBuffers(sz) {
  if (currentPortraitSize === sz && portraitCanvas.width === sz) return
  currentPortraitSize = sz
  portraitCanvas.width = portraitCanvas.height = sz
  buildPortraitMask(sz)
  lastRenderKey = ''
}

function resolveReadyFrame(seqIdx) {
  const real = VALID_FRAMES[clamp(seqIdx, 0, LAST_UNIQUE)]
  if (frameBitmaps[real]) return real
  for (let d = 1; d <= LAST_UNIQUE; d++) {
    if (seqIdx - d >= 0 && frameBitmaps[VALID_FRAMES[seqIdx - d]]) return VALID_FRAMES[seqIdx - d]
    if (seqIdx + d <= LAST_UNIQUE && frameBitmaps[VALID_FRAMES[seqIdx + d]]) return VALID_FRAMES[seqIdx + d]
  }
  return -1
}

async function decodePose(i) {
  if (i === 39 || frameBitmaps[i] || frameLoading[i]) return
  frameLoading[i] = true
  try {
    const img = new Image()
    img.decoding = 'async'
    img.src = 'poses_hq/' + String(i).padStart(2, '0') + '.webp'
    if (img.decode) await img.decode()
    else await new Promise((res, rej) => { img.onload = res; img.onerror = rej })
    // Decode at full native 1080×1080 with ZERO lossy resampling
    const bmp = typeof createImageBitmap === 'function'
      ? await createImageBitmap(img, { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'default' })
      : img
    frameBitmaps[i] = bmp
    const seqPos = min(round(poseState.frameFloat), TOTAL_STEPS - round(poseState.frameFloat))
    const curReal = VALID_FRAMES[clamp(seqPos, 0, LAST_UNIQUE)]
    if (abs(curReal - i) <= 3 || i === 0) {
      lastRenderKey = ''
      renderPortraitCanvas(poseState)
    }
  } catch {
    frameLoading[i] = false
  }
}

async function startPosePreload() {
  await decodePose(0)
  const coarse = [4, 8, 12, 16, 20, 24, 28, 32, 36, 38, 40]
  await Promise.all(coarse.map(decodePose))
  const rest = []
  for (const i of VALID_FRAMES) if (i !== 0 && !coarse.includes(i)) rest.push(i)
  let next = 0
  const worker = async () => { while (next < rest.length) await decodePose(rest[next++]) }
  await Promise.all([worker(), worker(), worker(), worker()])
}

function drawAlignedPose(c, sz, srcIdx, mirror, alpha) {
  const bmp = frameBitmaps[srcIdx]
  if (!bmp || alpha <= 0.002) return
  const scale = sz / 1080
  const [adx, ady] = ANCHOR[srcIdx]
  // Snap to exact integer texel boundaries to eliminate sub-pixel eye/hair smear!
  const offX = round((mirror ? -adx : adx) * scale)
  const offY = round(ady * scale)
  c.save()
  c.imageSmoothingEnabled = true
  c.imageSmoothingQuality = 'high'
  c.globalAlpha = alpha
  if (mirror) {
    c.translate(sz + offX, offY)
    c.scale(-1, 1)
    c.drawImage(bmp, 0, 0, sz, sz)
  } else {
    c.drawImage(bmp, offX, offY, sz, sz)
  }
  c.restore()
}

function renderPortraitCanvas(s) {
  // Supersampled crisp docked avatar buffer on Retina/HiDPI; full native 1080×1080 on hero & scroll!
  const sz = s.docked ? min(256, max(128, round(layout.brandSize * layout.dpr * 2))) : 1080
  ensurePortraitBuffers(sz)

  const ff = s.paused ? 0 : clamp(s.frameFloat, 0, TOTAL_STEPS)
  const i0 = floor(ff)
  const i1 = min(TOTAL_STEPS, i0 + 1)
  const t = ff - i0

  // Continuous clean 360° sequence (00→38→40→mirrored 38→mirrored 00) — ZERO left→right hair jump!
  const seq0 = i0 <= LAST_UNIQUE ? i0 : TOTAL_STEPS - i0
  const seq1 = i1 <= LAST_UNIQUE ? i1 : TOTAL_STEPS - i1
  const m0 = i0 > LAST_UNIQUE
  const m1 = i1 > LAST_UNIQUE
  const s0 = resolveReadyFrame(seq0)
  const s1 = resolveReadyFrame(seq1)
  if (s0 < 0) return

  const dKey = `${sz}|${s0}|${m0 ? 1 : 0}|${s1}|${m1 ? 1 : 0}|${round(t * 255)}|${round(s.dissolve * 300)}|${s.docked ? 1 : 0}`
  if (dKey === lastRenderKey) return
  lastRenderKey = dKey

  // Sharp-hold micro-crossfade: locks onto razor-sharp unblended single-frame pixels at rest/slow scroll,
  // while gliding smoothly through the middle of each step during active scrolling!
  const isBackPivot = ff >= LAST_UNIQUE - 1 && ff <= LAST_UNIQUE + 1
  const tb = isBackPivot ? smooth((t - 0.16) / 0.68) : smooth((t - 0.18) / 0.64)

  pctx.imageSmoothingEnabled = true
  pctx.imageSmoothingQuality = 'high'
  pctx.globalCompositeOperation = 'source-over'
  pctx.clearRect(0, 0, sz, sz)
  if (s1 >= 0 && tb > 0.004 && (s1 !== s0 || m1 !== m0)) {
    drawAlignedPose(pctx, sz, s0, m0, 1 - tb)
    pctx.globalCompositeOperation = 'lighter'
    drawAlignedPose(pctx, sz, s1, m1, tb)
    pctx.globalCompositeOperation = 'source-over'
  } else {
    drawAlignedPose(pctx, sz, s0, m0, 1)
  }

  // Original soft vertical fade preserving full suit, shirt & tie
  if (!s.docked) {
    pctx.globalCompositeOperation = 'destination-in'
    pctx.globalAlpha = 1
    pctx.drawImage(maskCanvas, 0, 0, sz, sz)
    pctx.globalCompositeOperation = 'source-over'
  }

  // Exact radial lapel dissolve wipe
  if (s.dissolve > 0.004 && s.dissolve < 0.996 && !s.docked) {
    const ex = sz * 0.67, ey = sz * 0.82
    const holeR = s.dissolve * 0.74124 * sz
    const soft = sz * 0.16
    pctx.globalCompositeOperation = 'destination-out'
    const wipe = pctx.createRadialGradient(ex, ey, max(0, holeR - soft * 0.25), ex, ey, max(1, holeR + soft))
    wipe.addColorStop(0, 'rgba(0,0,0,1)')
    wipe.addColorStop(0.6, 'rgba(0,0,0,0.85)')
    wipe.addColorStop(1, 'rgba(0,0,0,0)')
    pctx.fillStyle = wipe
    pctx.fillRect(0, 0, sz, sz)
    pctx.globalCompositeOperation = 'source-over'
  }
}

// ============================================================
// Unified State Contract
// ============================================================
let paused = reducedMQ.matches
let scrollPos = scrollY, poseScroll = scrollY, scrollVelocity = 0, prevScrollForVel = scrollY
let leanAngle = 0, waveEnergy = 0
let tx = 0, ty = 0, ptrX = 0, ptrY = 0
let simTime = 0, shapeClock = 0, rafId = 0, lastNow = 0
let heroVisible = true, shapesVisible = false

const poseState = {
  q: 0, turn: 0, posePhase: 0, yawRad: 0, frameFloat: 0,
  cx: 0, cy: 0, renderedSize: 400, radius: 200,
  center: 0, push: 0, ignite: 0, dissolve: 0, lift: 0, fall: 0, depart: 0,
  dockFade: 0, docked: false, backFactor: 0,
  lean: 0, energy: 0,
  vx: 0, vy: 0, scrollVelocity: 0, scroll: 0,
  paused, w: innerWidth, h: innerHeight, dpr: 1, time: 0,
  readPct: 0
}

function computePoseState(scroll, turntableScroll, dt) {
  const { w, svh, maxScroll } = layout
  const span = max(1, layout.journeyHeight - svh)
  const q = paused ? (scroll > svh * 0.72 ? 1 : 0) : clamp(turntableScroll / span)

  // Arc-length-calibrated constant angular velocity across 0° → 360° (no 1.41× speed wobble!)
  const turn = paused ? 0 : clamp((q - 0.08) / 0.61)
  const posePhase = paused ? 0 : cruiseEase(turn, 0.22)
  const yawRad = posePhase * TAU
  const frameFloat = phaseToFrameFloat(posePhase)
  const backFactor = smooth((1 - cos(yawRad)) * 0.5)

  const center = smooth(q / 0.29)
  const push = smooth((q - 0.69) / 0.19)
  const ignite = smooth((q - 0.755) / 0.135)
  const dissolve = smooth((q - 0.778) / 0.093)
  const lift = smooth((q - 0.802) / 0.09)
  const fall = smooth((q - 0.89) / 0.11)
  const depart = smoother((q - 0.91) / 0.065)
  const dockFade = smooth((q - 0.975) / 0.025)
  const docked = paused ? q === 1 : q >= 0.96

  // Velocity-coupled inertial physics (subtle physical lean + wave energy surge)
  const rawVel = dt > 0.001 ? (scroll - prevScrollForVel) / dt : 0
  prevScrollForVel = scroll
  scrollVelocity += (rawVel - scrollVelocity) * (1 - exp(-dt / 0.06))
  const targetLean = paused ? 0 : clamp(scrollVelocity / 1600, -1, 1) * 1.75 * (1 - depart) * smooth(q / 0.12)
  leanAngle += (targetLean - leanAngle) * (1 - exp(-dt / 0.10))
  const targetEnergy = paused ? 0 : min(1.5, abs(scrollVelocity) / 950)
  waveEnergy += (targetEnergy - waveEnergy) * (1 - exp(-dt / 0.11))

  // Original clean framing + subtle living mouse parallax & micro-breath
  const breath = paused ? 0 : sin(simTime * 1.15) * 2.2 * (1 - depart)
  const pShiftX = paused ? 0 : ptrX * (10 + 6 * center) * (1 - depart)
  const pShiftY = paused ? 0 : ptrY * (7 + 4 * center) * (1 - depart) + breath
  const startX = layout.portraitLeft + layout.portraitW * 0.455
  const startY = layout.portraitTop + layout.portraitH * 0.359
  const startDia = layout.portraitW * 0.835
  const baseDia = min(w * 0.79, svh * 0.65, 565)
  const heroDia = baseDia * (1 + 0.18 * smooth(turn) + 0.88 * push)
  const renderedSize = (startDia * (1 - center) + heroDia * center) * (1 - depart) + layout.brandSize * depart

  const cx = (startX * (1 - center) + w * (0.5 - 0.036 * sin(yawRad)) * center) * (1 - depart) + layout.brandCX * depart + pShiftX
  const cy = (startY * (1 - center) + svh * (0.47 - 0.092 * push) * center) * (1 - depart) + layout.brandCY * depart + pShiftY

  poseState.q = q
  poseState.turn = turn
  poseState.posePhase = posePhase
  poseState.yawRad = yawRad
  poseState.frameFloat = frameFloat
  poseState.cx = cx
  poseState.cy = cy
  poseState.renderedSize = renderedSize
  poseState.radius = renderedSize * 0.5
  poseState.center = center
  poseState.push = push
  poseState.ignite = ignite
  poseState.dissolve = dissolve
  poseState.lift = lift
  poseState.fall = fall
  poseState.depart = depart
  poseState.dockFade = dockFade
  poseState.docked = docked
  poseState.backFactor = backFactor
  poseState.lean = leanAngle
  poseState.energy = waveEnergy
  poseState.vx = ptrX
  poseState.vy = ptrY
  poseState.scrollVelocity = paused ? 0 : scrollVelocity
  poseState.scroll = scroll
  poseState.paused = paused
  poseState.w = w
  poseState.h = svh
  poseState.dpr = layout.dpr
  poseState.time = simTime
  poseState.readPct = 100 * scroll / maxScroll
  return poseState
}

// Pre-baked offscreen glow sprites (zero per-frame gradient allocations!)
function makeGlow(stops, size = 128) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const r = size / 2
  const grad = g.createRadialGradient(r, r, 0, r, r, r)
  for (const [offset, color] of stops) grad.addColorStop(offset, color)
  g.fillStyle = grad
  g.fillRect(0, 0, size, size)
  return c
}
const GLOW_WARM = makeGlow([[0, '#ff9c5a62'], [0.45, '#ff713226'], [1, '#ff6a2000']])
const GLOW_COOL = makeGlow([[0, '#83a8ff48'], [0.55, '#4b6ed618'], [1, '#4b6ed600']])

// Cached per-resize vertical curtain gradients
let beamWarm = null, beamCool = null, beamH = 0
function ensureBeamGradients(c, h) {
  if (beamH === h && beamWarm && beamCool) return
  beamH = h
  beamWarm = c.createLinearGradient(0, h * 0.10, 0, h * 0.90)
  beamWarm.addColorStop(0, '#ffc07800'); beamWarm.addColorStop(0.5, '#ffc078b8'); beamWarm.addColorStop(1, '#ffc07800')
  beamCool = c.createLinearGradient(0, h * 0.10, 0, h * 0.90)
  beamCool.addColorStop(0, '#839dff00'); beamCool.addColorStop(0.5, '#839dffb8'); beamCool.addColorStop(1, '#839dff00')
}

// ============================================================
// Original Glittering Orange 3D Dot Wave + Rich Kinetic Motion
// 60fps-optimized: cached sprites, batched rows, single-pass wave
// ============================================================
const dust = Array.from({ length: 300 }, () => [Math.random(), Math.random(), Math.random()])
const helixSparks = Array.from({ length: 56 }, (_, i) => ({
  a: i * 0.6180339 * TAU,
  band: (i / 56) * 2 - 1,
  spd: 0.45 + (i % 7) * 0.14,
  rMul: 0.56 + (i % 5) * 0.11,
  sz: 1.1 + (i % 3) * 0.75,
  warm: i % 3 !== 0
}))

function drawBacklight(c, s) {
  const { q, w, h, cx, cy, yawRad, push, paused, time, energy, backFactor } = s
  if (!q || paused) return
  const reveal = min(1, q / 0.18, max(0, (0.95 - q) / 0.2))
  if (reveal <= 0.004) return
  const size = min(w, h) * (1 + s.center * 0.05 + push * 0.16)
  const x0 = cx, y0 = cy
  ensureBeamGradients(c, h)

  c.save()
  c.globalCompositeOperation = 'lighter'

  // Pre-baked warm & cool studio auras (zero per-frame gradient allocation)
  const rWarm = size * 0.58
  c.globalAlpha = reveal * (1 + backFactor * 0.28)
  c.drawImage(GLOW_WARM, x0 - rWarm, y0 - rWarm, rWarm * 2, rWarm * 2)

  const keyOffX = cos(yawRad) * size * 0.24
  const rCool = size * 0.46
  c.globalAlpha = reveal * (0.45 + 0.55 * backFactor)
  c.drawImage(GLOW_COOL, x0 - keyOffX - rCool, y0 - size * 0.06 - rCool, rCool * 2, rCool * 2)

  // Anamorphic horizontal light sweep peaking cleanly at 90°, 180°, 270° & ignition
  const cardinalPulse = Math.pow(abs(sin(yawRad * 2)), 4) * 0.55 + sin(s.ignite * PI) * 0.9
  if (cardinalPulse > 0.04) {
    const flare = c.createLinearGradient(x0 - size * 0.65, y0, x0 + size * 0.65, y0)
    flare.addColorStop(0, 'rgba(255,148,72,0)')
    flare.addColorStop(0.5, 'rgba(255,214,158,.42)')
    flare.addColorStop(1, 'rgba(131,168,255,0)')
    c.globalAlpha = reveal * min(1, cardinalPulse)
    c.fillStyle = flare
    c.fillRect(x0 - size * 0.65, y0 - 2.5 - energy * 1.5, size * 1.3, 5 + energy * 3)
  }

  // Flowing volumetric light curtains (36 segments + cached gradients = 2× faster)
  for (const sign of [-1, 1]) {
    c.strokeStyle = sign === 1 ? beamWarm : beamCool
    for (let j = 0; j < 11; j++) {
      const depth = (j / 11 + s.posePhase * 0.42 + time * 0.025) % 1
      const phase = yawRad + sign * 0.8 + depth * 0.58 + time * 0.18
      c.beginPath()
      for (let i = 0; i <= 36; i++) {
        const u = i / 36
        const sway = (0.11 + energy * 0.03) * sin(phase + u * 4.5) + 0.1 * cos(u * TAU + phase)
        const x = x0 + sign * size * (0.20 + depth * 0.17 + sway)
        const y = h * (0.08 + u * 0.84)
        if (i === 0) c.moveTo(x, y); else c.lineTo(x, y)
      }
      c.lineWidth = 0.7 + depth * 1.1
      c.globalAlpha = reveal * (0.09 + 0.34 * depth)
      c.stroke()
    }
  }

  // Kinetic radial burst rays (batched into 2 strokes by color for crisp 60fps!)
  const warmRays = [], coolRays = []
  const rayBoost = 4 + 20 * smooth((q - 0.42) / 0.38) + 12 * energy
  for (let i = 0; i < 108; i++) {
    const a = i * 2.4 + yawRad * 0.32 + time * 0.06
    const depth = (i * 0.618 + q * 0.92 + time * 0.03) % 1
    const r = size * (0.19 + 0.62 * depth * depth)
    const end = r + depth * depth * rayBoost
    const bucket = i % 3 ? warmRays : coolRays
    bucket.push(x0 + cos(a) * r, y0 + sin(a) * r, x0 + cos(a) * end, y0 + sin(a) * end)
  }
  c.lineWidth = 1.05
  c.globalAlpha = reveal * (0.36 + min(0.24, energy * 0.18))
  for (const [arr, col] of [[warmRays, '#ffb980'], [coolRays, '#a7cfff']]) {
    if (!arr.length) continue
    c.strokeStyle = col
    c.beginPath()
    for (let i = 0; i < arr.length; i += 4) { c.moveTo(arr[i], arr[i + 1]); c.lineTo(arr[i + 2], arr[i + 3]) }
    c.stroke()
  }
  c.restore()
}

// 3D spiraling ember helix orbiting portrait during the turn (behind on -z, subtle wrap on +z)
function drawHelixSparks(backCtx, frontCtx, s) {
  const { q, cx, cy, radius, yawRad, time, energy, dissolve, paused } = s
  if (paused || q < 0.06 || dissolve > 0.92) return
  const alphaBase = smooth((q - 0.06) / 0.14) * (1 - smooth((q - 0.84) / 0.12))
  if (alphaBase <= 0.01) return
  const R = max(radius, 90)
  const stretch = min(22, abs(s.scrollVelocity) * 0.013)

  backCtx.save(); backCtx.globalCompositeOperation = 'lighter'
  frontCtx.save(); frontCtx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < helixSparks.length; i++) {
    const sp = helixSparks[i]
    const theta = sp.a + yawRad * 1.15 + time * sp.spd * 0.55
    const z = cos(theta)
    const rx = R * (sp.rMul + energy * 0.09)
    const x = cx + sin(theta) * rx
    const y = cy + sp.band * R * 0.78 + sin(theta * 2 + time * 0.8) * R * 0.08 + z * R * 0.14
    const target = z >= 0 ? frontCtx : backCtx
    const a = alphaBase * (0.28 + 0.58 * (0.5 + 0.5 * z)) * (0.65 + 0.35 * sin(time * 3 + sp.a))
    target.globalAlpha = a
    target.fillStyle = sp.warm ? '#ffc078' : '#a2c8ff'
    target.strokeStyle = target.fillStyle
    if (stretch > 2.2) {
      const dir = s.scrollVelocity >= 0 ? -1 : 1
      target.lineWidth = sp.sz * 0.65
      target.beginPath()
      target.moveTo(x, y)
      target.lineTo(x + sin(theta) * stretch * 0.14, y + dir * stretch * (0.45 + sp.spd * 0.4))
      target.stroke()
    } else {
      target.beginPath()
      target.arc(x, y, sp.sz * (0.75 + 0.35 * z), 0, TAU)
      target.fill()
    }
  }
  backCtx.restore()
  frontCtx.restore()
}

// High-speed 60fps glittering orange 3D dot wave (batched row paths, ~4× faster with identical lush glow!)
function drawDotWave(c, s, alphaMult) {
  if (alphaMult <= 0.005) return
  const { w, h, time, vx, vy, scroll, energy } = s
  const mobile = layout.mobile
  const t = time * (0.68 + energy * 0.45)
  const ampBoost = 1 + energy * 0.28
  const rows = mobile ? 26 : 34
  const step = mobile ? 6.5 : 7.5
  const yScroll = scroll * 0.14
  const xStart = -w * 0.14, xEnd = w * 1.14
  const frac = t % 1

  c.save()
  c.globalCompositeOperation = 'lighter'
  for (let j = 0; j < rows; j++) {
    const z = j / (rows - 1) - 0.5
    const scale = 1 / (1 - 0.38 * z)
    const bright = j % 6 === 0
    const dotSize = scale * (bright ? 2.2 : 1.65)
    const baseRowY = (mobile ? 0.49 : 0.79) + z * 0.12
    const rowAlpha = alphaMult * (0.50 + 0.32 * cos(z * 6)) * (bright ? 1.0 : 0.78)
    const z24 = z * 2.4, z2 = z * 2, zvx = z * 0.09 * vx, yPar = scale * vy * 44 + yScroll

    c.fillStyle = bright ? '#ffb86b' : '#ff5a1c'
    c.globalAlpha = rowAlpha
    c.beginPath()
    for (let k = xStart; k < xEnd; k += step) {
      const u = (k + step * frac) / w
      const a = (u - 0.5 + zvx) * scale + 0.5
      if (!mobile && a < 0.32) continue
      const wave = (0.085 * sin(9 * u + t + z24) + 0.046 * cos(15 * u - t + z2) + z * 0.13 * sin(8 * u - t * 0.6)) * ampBoost
      const b = baseRowY + (mobile ? wave * 0.55 : wave - 0.1 * (a - 0.7))
      c.rect(a * w, b * h + yPar, dotSize, dotSize)
    }
    c.fill()
  }
  c.restore()
}

function renderHeroVFX(s) {
  const { w, h, time, vx, vy, scrollVelocity } = s
  ctx.clearRect(0, 0, w, h)
  wctx.clearRect(0, 0, w, h)
  const rawQ = s.scroll / max(1, layout.journeyHeight - layout.svh)
  if (rawQ > 1.02) return

  // Background canvas: backlight glow + volumetric curtains + anamorphic sweep + batched radial rays
  drawBacklight(ctx, s)

  // Original ambient orange dust motes (batched dots when resting, crisp streaks when scrolling!)
  const t = time * 0.68
  const mobile = layout.mobile
  const streak = min(20, abs(scrollVelocity) * 0.012)
  ctx.save()
  ctx.fillStyle = '#ff7935'
  ctx.strokeStyle = '#ffa35e'
  if (streak > 2.2) {
    const dir = scrollVelocity >= 0 ? -1 : 1
    ctx.globalAlpha = 0.55
    ctx.lineWidth = 1.15
    ctx.beginPath()
    for (const [a, b, c] of dust) {
      const u = (a + t * 0.008 * c) % 1, v = (b + 1 - t * 0.013 * c % 1) % 1
      if (mobile ? v < 0.45 && u > 0.22 && u < 0.78 : u > 0.59 && u < 0.88 && v < 0.68) continue
      const dx = u * w + vx * c * 32, dy = v * h + vy * c * 26
      ctx.moveTo(dx, dy); ctx.lineTo(dx, dy + dir * streak * c)
    }
    ctx.stroke()
  } else {
    ctx.globalAlpha = 0.52
    ctx.beginPath()
    for (const [a, b, c] of dust) {
      const u = (a + t * 0.008 * c) % 1, v = (b + 1 - t * 0.013 * c % 1) % 1
      if (mobile ? v < 0.45 && u > 0.22 && u < 0.78 : u > 0.59 && u < 0.88 && v < 0.68) continue
      const sz = c * 2.1
      ctx.rect(u * w + vx * c * 32, v * h + vy * c * 26, sz, sz)
    }
    ctx.fill()
  }
  ctx.restore()

  // Single-pass glittering orange 3D dot wave (zero double-draw penalty during transition!)
  const waveAlpha = s.paused ? 1 : (1 - smooth((s.q - 0.65) / 0.25))
  if (s.paused || s.q < 0.13) {
    drawDotWave(wctx, s, waveAlpha * (s.paused ? 1 : (1 - smooth((s.q - 0.07) / 0.06))))
  } else {
    drawDotWave(ctx, s, waveAlpha * smooth((s.q - 0.13) / 0.06))
  }

  // 3D spiraling ember helix wrapping smoothly around the turning portrait
  drawHelixSparks(ctx, wctx, s)
}

function resizeHeroCanvases() {
  const { w, svh, dpr } = layout
  if (!w || !svh) return
  for (const [el, c] of [[canvas, ctx], [waveCanvas, wctx]]) {
    const rw = round(w * dpr), rh = round(svh * dpr)
    if (el.width !== rw || el.height !== rh) { el.width = rw; el.height = rh }
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
}

// ============================================================
// Badge Chrome, Feather Flight & Glass Depth Choreography
// ============================================================
const sparks = Array.from({ length: 24 }, () => {
  const dot = document.createElement('i')
  dot.className = 'spark'
  flight.append(dot)
  return dot
})
const NS = 'http://www.w3.org/2000/svg'
const trail = document.createElementNS(NS, 'svg')
flight.append(trail)
const filaments = Array.from({ length: 5 }, (_, i) => {
  const path = document.createElementNS(NS, 'path')
  path.setAttribute('fill', 'none')
  path.setAttribute('stroke', i === 2 ? '#ffd297' : '#ff7831')
  path.setAttribute('stroke-width', i === 2 ? '1.5' : '.85')
  trail.append(path)
  return path
})
let lastFlame = -1
function scrubFlame(distance) {
  const step = round(max(0, distance) * 59) % 118
  const cell = min(step, 118 - step)
  if (cell === lastFlame) return
  lastFlame = cell
  plume.style.backgroundPosition = (cell % 10) * 100 / 9 + '% ' + floor(cell / 10) * 20 + '%'
}
function traceFeather(px, py, arc, travel, fall) {
  const tailX = sin(arc) * travel * layout.w * 0.18
  const tailY = -(layout.mobile ? 78 : 150) * (1 - 0.6 * sin(arc) * travel)
  filaments.forEach((path, i) => {
    const spread = (i - 2) * 8
    const d = `M${px} ${py} c${tailX * 0.26 + spread} ${tailY * 0.5} ${tailX * 0.68 + spread + 38 * cos(arc)} ${tailY * 0.72 + spread} ${tailX + spread + 28 * cos(arc)} ${tailY + spread}`
    path.setAttribute('d', d)
    path.setAttribute('opacity', (0.45 - 0.1 * abs(i - 2)) * fall)
  })
}

const BOX_HERO = 1080
let badgeMode = ''
function updateBadgeAndChrome(s) {
  const { q, cx, cy, renderedSize, backFactor, dissolve, dockFade, docked, readPct } = s

  // Gentle luminance lift on back-of-head frames so hair stays crisp during 180° turn
  badge.style.setProperty('--exposure', (1 + 0.12 * (1 - smooth(s.turn / 0.16)) + 0.16 * backFactor).toFixed(3))

  // Zero-snap badge dock switch (occurs invisibly while dissolve === 1!)
  const nextMode = docked ? 'dock' : 'hero'
  if (nextMode !== badgeMode) {
    badgeMode = nextMode
    badge.classList.toggle('small', docked)
    badge.style.setProperty('--badge-size', (docked ? layout.brandSize : BOX_HERO) + 'px')
    badge.style.setProperty('--dock', docked ? '1' : '0')
    badge.style.zIndex = docked ? '24' : '3'
    badge.style.pointerEvents = docked ? 'auto' : 'none'
    badge.tabIndex = docked ? 0 : -1
    badge.setAttribute('aria-hidden', docked ? 'false' : 'true')
    brandLink.style.pointerEvents = docked ? 'none' : 'auto'
    brandLink.tabIndex = docked ? -1 : 0
  }

  if (docked) {
    badge.style.transform = `translate3d(${layout.brandLeft}px,${layout.brandTop}px,0)`
    badge.style.setProperty('--ring', dockFade.toFixed(3))
    badge.style.opacity = s.paused ? 1 : dockFade
    brandLink.style.opacity = s.paused ? 0 : (1 - dockFade)
  } else {
    const scale = renderedSize / BOX_HERO
    const leanDeg = s.paused ? 0 : s.lean
    // Pivot strictly around the portrait center (not top-left origin)
    badge.style.transform = `translate3d(${cx}px,${cy}px,0) rotate(${leanDeg.toFixed(2)}deg) scale(${scale}) translate3d(${-BOX_HERO * 0.5}px,${-BOX_HERO * 0.5}px,0)`
    badge.style.setProperty('--ring', '0')
    badge.style.opacity = s.paused ? 1 : (1 - smooth((dissolve - 0.85) / 0.15))
    brandLink.style.opacity = 1
  }
  badge.style.setProperty('--read', readPct.toFixed(2) + '%')

  for (const el of introParts) {
    el.style.opacity = s.paused ? 1 : (1 - smooth(q / 0.19))
    el.inert = !s.paused && q > 0.19
  }
  motion.classList.toggle('docked', s.scroll > layout.svh * 0.08)

  for (let i = 0; i < entries.length; i++) {
    const el = entries[i]
    const topVp = layout.entryTops[i] - s.scroll
    const n = s.paused ? 0 : clamp((topVp / layout.vh - 0.72) * 3.7)
    el.style.transform = `translateX(${-42 * n}px)`
    el.style.opacity = 1 - n * 0.8
  }
}

let flightVisible = false
function renderFlight(s) {
  const { w, svh, stops, plumeWidth, mobile } = layout
  const span = max(1, layout.journeyHeight - svh)
  const { q, push, ignite, lift, fall, scroll } = s
  // Skip 100% of DOM spark & SVG filament writes while hero/360° portrait is active (before q=0.74)!
  if (s.paused || (q < 0.74 && scroll < span * 0.74)) {
    if (flightVisible) { flight.style.opacity = 0; flightVisible = false }
    return
  }
  flightVisible = true
  const diameter = min(w * 0.79, svh * 0.65, 565) * (1 + 0.18 * smooth(s.turn) + 0.88 * push)

  scrubFlame((scroll - span * 0.755) / max(1, svh * 0.68))
  const travel = smooth((scroll - span) / max(1, stops[1] - span))
  let phase = 0
  for (let i = 1; i < stops.length; i++) {
    const t = clamp((scroll - stops[i - 1]) / max(1, stops[i] - stops[i - 1]))
    phase += i === 1 ? 0 : t * (mobile && i === stops.length - 1 ? 2 : 1)
  }
  const arc = phase * PI
  const bank = sin(arc)
  const finish = smooth((scroll - stops.at(-2)) / max(1, stops.at(-1) - stops.at(-2)))
  const side = 0.5 + cos(arc) * (mobile ? 0.395 : 0.415)
  const landing = smooth((finish - 0.26) / 0.74)
  const target = side + ((mobile ? 0.77 : 0.755) - side) * landing
  const finalY = svh - min(svh * 0.49, layout.contactHeight * 0.49)
  const focus = mobile ? layout.contactHeadingY - stops.at(-1) : finalY
  const endZoom = mobile ? min(w * 0.235, 106) / plumeWidth : min(svh * 0.37, w * 0.225) / plumeWidth
  const px = (w * (0.5 + 0.13 * sin(fall * 5)) + 0.17 * diameter * (1 - lift)) * (1 - travel) + w * target * travel
  const py = ((svh * (0.47 - 0.092 * push) + diameter * 0.32) * (1 - lift) + svh * (0.48 + fall * 0.1) * lift) * (1 - travel) + (svh * (0.48 + 0.24 * sin(arc * 2 + 0.35)) * (1 - landing) + focus * landing) * travel
  const zoom = (0.045 + 1.39 * ignite - 0.585 * fall) * (1 - travel) + travel * (((mobile ? 0.41 : 0.56) + 0.16 * bank * bank) * (1 - landing) + endZoom * landing)
  const roll = -31 * (1 - ignite) + 32 * sin(fall * 6) * (1 - travel) + travel * ((44 * bank + 12 * cos(arc)) * (1 - landing) + landing * (mobile ? 18 : 13))
  const yaw = sin(fall * 6) * 34 * (1 - travel) + travel * bank * 49 * (1 - landing) + landing * 18 * sin(PI * landing)
  const crossing = bank * bank * (1 - finish)
  const copyTop = layout.aboutTop - scroll, copyBot = layout.aboutBot - scroll
  const overlap = min(py - copyTop, copyBot - py, layout.aboutRight - px, px - layout.aboutLeft)
  const clearance = 1 - 0.83 * smooth((overlap + 120) / 120)
  flight.style.opacity = clearance * smooth((q - 0.755) / 0.049) * (1 - travel * ((mobile ? 0.28 : 0.12) + 0.55 * crossing) * (1 - landing))
  plume.style.transform = `translate3d(${px}px,${py}px,0) translate(-50%,-50%) rotateZ(${roll}deg) rotateY(${yaw}deg) rotateX(${12 * bank}deg) scale(${zoom})`
  const flare = sin(ignite * PI)
  flight.style.setProperty('--fire', flare)
  flight.style.setProperty('--origin', `${px}px ${py}px`)
  flight.style.setProperty('--landing', landing)
  flight.style.setProperty('--radius', (plumeWidth * endZoom * 0.68) + 'px')
  traceFeather(px, py, arc, travel, fall * (1 - landing))
  for (let i = 0; i < sparks.length; i++) {
    const dot = sparks[i]
    const age = i / sparks.length
    const dx = flare * age * 165 * cos(i * 2.4) + age * (bank * 205 * travel + 30 * sin(i * 43 + arc))
    const dy = flare * age * 145 * sin(i * 2.4) + age * (-150 + 36 * cos(i * 8 + arc))
    const reach = plumeWidth * endZoom * (0.39 + 0.26 * age)
    const orbit = i * 2.4 + landing * 3.2
    dot.style.transform = `translate3d(${px + dx * (1 - landing) + landing * reach * cos(orbit)}px,${py + dy * (1 - landing) + landing * reach * sin(orbit)}px,0) scale(${1.2 - age})`
    dot.style.opacity = (1 - age) * (0.55 + 0.44 * sin(i * 6 + arc * 5))
  }
}

const glassLast = glass.map(() => '')
function moveGlass(scroll) {
  const vh = layout.vh, mobile = layout.mobile
  for (let i = 0; i < glass.length; i++) {
    const el = glass[i]
    if (el.matches('.credential') && !el.closest('details').open) continue
    if (paused) {
      if (glassLast[i] !== 'off') { glassLast[i] = 'off'; el.style.transform = ''; el.style.rotate = '' }
      continue
    }
    const y = (layout.glassTops[i] + layout.glassHeights[i] * 0.5 - scroll) / vh
    // Strict viewport cull: never touch GPU transform / backdrop-filter on offscreen cards!
    if (y < -0.55 || y > 1.55) continue
    const side = i % 2 ? 1 : -1
    const entering = smooth((y - 0.52) / 0.74)
    const leaving = smooth((0.44 - y) / 0.68)
    const amount = el.matches('.connect') ? smooth((y - 0.8) / 0.44) : entering - leaving
    const depth = abs(amount)
    const scale = el.matches('article,.credential') ? 1 : 0.55
    const tilt = amount * scale
    const tx = (side * tilt * (mobile ? 13 : 36)).toFixed(1)
    const ty = (tilt * 38).toFixed(1)
    const tz = (-depth * scale * 165).toFixed(1)
    const rx = (tilt * 22).toFixed(1)
    const ry = (-side * tilt * 15).toFixed(1)
    const rz = (side * tilt * 2).toFixed(1)
    const key = `${tx},${ty},${tz},${rx},${ry},${rz}`
    if (key === glassLast[i]) continue
    glassLast[i] = key
    el.style.transform = `perspective(1250px) translate3d(${tx}px,${ty}px,${tz}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`
    el.style.setProperty('--lift', (18 * depth).toFixed(1) + 'px')
    if (!el.matches(':hover')) el.style.setProperty('--glint', (50 + side * amount * 56).toFixed(1) + '%')
  }
}

// ============================================================
// Skills Globe & Project / Research / Bio 3D Canvases
// ============================================================
const surfaces = [...document.querySelectorAll('.orb,.art,.engraving'), ...document.querySelectorAll('.bio-art')].map((el, index) => ({
  el, pen: el.getContext('2d'), index, mx: 0, my: 0, dx: 0, dy: 0, scroll: 0, visible: false, docMidY: 0
}))
const globe = surfaces[0]
const technologies = [...document.querySelectorAll('.tech')].map((button, i) => {
  const group = i < 4 ? 0 : i < 7 ? 1 : 2
  const longitude = (i - [0, 4, 7][group]) * TAU / [4, 3, 4][group] + [0.4, 0, 1.05][group]
  return {
    button, image: button.querySelector('img'), longitude, latitude: (group - 1) * 0.81,
    hue: ['#ff9a58', '#61df90', '#78bbff', '#ff685e', '#69e5ff', '#ffda44', '#38dfff', '#ffc154', '#ff904d', '#79efd9', '#ba9aff'][i]
  }
})
let selected = null, preview = null, azimuth = 0.4, elevation = 0.14
function selectLogo(tech) {
  selected = selected === tech ? null : tech
  technologies.forEach(item => item.button.setAttribute('aria-pressed', item === selected))
  preview = null
  renderOnce()
  wakeLoop()
}
for (const item of technologies) {
  item.button.onpointerenter = e => { if (e.pointerType === 'mouse') { preview = item; wakeLoop() } }
  item.button.onpointerleave = () => { preview = null; wakeLoop() }
  item.button.onclick = () => selectLogo(item)
  item.image.addEventListener('load', () => renderOnce())
}
globe.el.onpointermove = e => {
  const r = globe.el.getBoundingClientRect()
  globe.dx = ((e.clientX - r.left) / r.width - 0.5) * 3
  globe.dy = ((e.clientY - r.top) / r.height - 0.5) * 1.7
  wakeLoop()
}
globe.el.onpointerleave = () => { globe.dx = globe.dy = 0 }
globe.el.onclick = e => {
  const r = globe.el.getBoundingClientRect()
  const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2
  const hit = globe.tiles?.slice().reverse().find(tile => hypot(tile.x - x, tile.y - y) < tile.size * 0.6)
  if (hit) selectLogo(hit.item)
}
function renderSkills(shape, angle, width) {
  const p = shape.pen, active = preview || selected
  const target = active ? -active.longitude : angle * 0.69 + shape.mx + shape.scroll * 0.8
  const pitch = active ? active.latitude : 0.19 * sin(angle) + shape.my + shape.scroll * 0.32
  const difference = target - azimuth
  azimuth += Math.atan2(sin(difference), cos(difference)) * (paused ? 1 : 0.105)
  elevation += (pitch - elevation) * (paused ? 1 : 0.105)
  const radius = width * 0.345
  function locate(lon, lat) {
    const z = cos(lat) * cos(lon + azimuth), x = cos(lat) * sin(lon + azimuth), y = sin(lat)
    const depth = y * sin(elevation) + z * cos(elevation)
    const k = radius / (1 - depth * 0.24)
    return { x: x * k, y: (y * cos(elevation) - z * sin(elevation)) * k, depth }
  }
  p.save()
  p.globalAlpha = 1
  const aura = p.createRadialGradient(0, 0, 0, 0, 0, width * 0.49)
  aura.addColorStop(0, '#523d8380'); aura.addColorStop(0.62, '#22447e44'); aura.addColorStop(1, '#18203100')
  p.fillStyle = aura; p.fillRect(-width / 2, -width / 2, width, width)
  for (let i = 0; i < 10; i++) {
    p.beginPath()
    for (let k = 0; k <= 80; k++) {
      const a = k * PI / 40
      const pt = i < 3 ? locate(a, (i - 1) * 0.81) : locate(i * PI / 7, a)
      p.lineTo(pt.x, pt.y)
    }
    p.lineWidth = i < 3 ? 1.35 : 0.8
    p.strokeStyle = ['#ffab645e', '#66ddff73', '#bda2ff6b'][i] || '#aeceff29'
    p.stroke()
  }
  const tiles = technologies.map(item => {
    const pt = locate(item.longitude, item.latitude)
    return { ...pt, item, size: width * (0.165 + 0.052 * pt.depth) * (active === item ? 1.2 : 1) }
  }).sort((a, b) => a.depth - b.depth)
  shape.tiles = tiles
  for (const { x, y, depth, size, item } of tiles) {
    p.save()
    p.translate(x, y)
    const a = x / width
    p.transform(1 - 0.52 * abs(a), a * 0.26, -a * 0.12, 1 - abs(y / width) * 0.3, 0, 0)
    p.globalAlpha = active && item !== active ? 0.55 : 0.87 + 0.13 * depth
    const half = size / 2
    const fill = p.createLinearGradient(-half, -half, half, half)
    fill.addColorStop(0, item.hue); fill.addColorStop(0.12, '#364159'); fill.addColorStop(0.58, '#1c2236'); fill.addColorStop(1, '#111622')
    p.shadowColor = item.hue + '66'; p.shadowBlur = width * 0.036
    p.beginPath(); p.roundRect(-half, -half, size, size, size * 0.28)
    p.fillStyle = fill; p.fill()
    p.shadowBlur = 0; p.lineWidth = max(1, width * 0.003); p.strokeStyle = item.hue; p.stroke()
    const sheen = p.createLinearGradient(-half, 0, half, half)
    sheen.addColorStop(0, '#ffffff45'); sheen.addColorStop(0.5, '#ffffff03'); sheen.addColorStop(1, '#00000055')
    p.fillStyle = sheen; p.fill()
    p.shadowColor = '#030611'; p.shadowBlur = size * 0.07; p.shadowOffsetY = size * 0.05
    if (item.image.naturalWidth) p.drawImage(item.image, -size * 0.32, -size * 0.32, size * 0.64, size * 0.64)
    p.restore()
  }
  p.restore()
}
function renderShape(shape, angle) {
  const { el, pen, index } = shape
  const width = el.clientWidth, height = el.clientHeight
  if (!width || !height) return
  const d = layout.dpr
  const rw = round(width * d), rh = round(height * d)
  if (el.width !== rw || el.height !== rh) { el.width = rw; el.height = rh }
  pen.setTransform(d, 0, 0, d, width * d / 2, height * d / 2)
  pen.clearRect(-width / 2, -height / 2, width, height)
  if (el.dataset.bio) return biographyScene(shape, angle, width, height)
  if (el.dataset.topic) return researchScene(shape, angle, width, height)
  if (index) return projectScene(pen, index - 1, angle, width, height, shape.mx, shape.my, shape.scroll)
  renderSkills(shape, angle, width)
}
function renderVisibleShapes(dt) {
  const ease = 1 - exp(-min(65, dt * 1000) / 115)
  let anyVisible = false
  // Zero getBoundingClientRect() calls inside rAF — driven purely by IntersectionObserver + cached docMidY!
  for (let i = 0; i < surfaces.length; i++) {
    const shape = surfaces[i]
    if (!shape.visible) continue
    anyVisible = true
    shape.mx = paused ? 0 : shape.mx + (shape.dx - shape.mx) * ease
    shape.my = paused ? 0 : shape.my + (shape.dy - shape.my) * ease
    const target = max(-1, min(1, (shape.docMidY - scrollPos) / layout.vh * 2 - 1))
    shape.scroll = paused ? 0 : shape.scroll + (target - shape.scroll) * ease
    renderShape(shape, shapeClock + (paused ? 0 : scrollPos * 0.002))
  }
  shapesVisible = anyVisible
}

// ============================================================
// SINGLE UNIFIED rAF LOOP (Silky Dual-Damper Scrolling)
// ============================================================
function wakeLoop() {
  if (paused || rafId) return
  lastNow = performance.now()
  rafId = requestAnimationFrame(renderLoop)
}

function renderOnce(dt = 0.016) {
  const s = computePoseState(scrollPos, poseScroll, dt)
  syncHeader(scrollPos)
  renderPortraitCanvas(s)
  const rawQ = s.scroll / max(1, layout.journeyHeight - layout.svh)
  if (heroVisible || rawQ <= 1.02) renderHeroVFX(s)
  else {
    ctx.clearRect(0, 0, s.w, s.h)
    wctx.clearRect(0, 0, s.w, s.h)
  }
  updateBadgeAndChrome(s)
  renderFlight(s)
  moveGlass(scrollPos)
  renderVisibleShapes(dt)
}

function renderLoop(now) {
  rafId = 0
  const dt = clamp((now - lastNow) / 1000, 0.001, 0.05)
  lastNow = now

  // Crisp page scroll (85ms) + liquid-smooth motorized gimbal damper (135ms) for constant-velocity 360° turn
  const delta = scrollY - scrollPos
  scrollPos += delta * (1 - exp(-dt / 0.085))
  const pDelta = scrollY - poseScroll
  poseScroll += pDelta * (1 - exp(-dt / 0.135))
  const settled = abs(delta) < 0.18 && abs(pDelta) < 0.18 && abs(scrollVelocity) < 4 && abs(leanAngle) < 0.05 && waveEnergy < 0.02
  if (settled) { scrollPos = scrollY; poseScroll = scrollY }

  simTime += dt
  shapeClock += dt * 0.48
  const pEase = 1 - exp(-dt / 0.16)
  ptrX += (tx - ptrX) * pEase
  ptrY += (ty - ptrY) * pEase

  renderOnce(dt)

  const keepRunning = !paused && (heroVisible || shapesVisible || !settled)
  if (keepRunning) rafId = requestAnimationFrame(renderLoop)
}

const entrance = []
function setPaused(next, adjustScroll = true) {
  const oldHeight = journey.offsetHeight
  const below = scrollY >= oldHeight - layout.svh
  const oldScroll = scrollY
  paused = !!next
  cancelAnimationFrame(rafId)
  rafId = 0
  if (paused) entrance.forEach(anim => anim.cancel())

  document.body.classList.toggle('still', paused)
  motion.textContent = paused ? '▶' : 'Ⅱ'
  motion.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation')
  flight.hidden = paused

  if (adjustScroll) {
    scrollTo({ top: below ? oldScroll + journey.offsetHeight - oldHeight : 0, behavior: 'instant' })
  }
  measureLayout(true)
  resizeHeroCanvases()
  scrollPos = poseScroll = prevScrollForVel = scrollY
  scrollVelocity = 0
  if (paused) tx = ty = ptrX = ptrY = 0
  lastRenderKey = ''
  renderOnce(0.016)
  if (!paused) wakeLoop()
}

motion.onclick = () => setPaused(!paused, true)
reducedMQ.addEventListener('change', e => setPaused(e.matches, false))

let measurePending = false
function scheduleMeasure(forceSvh = false) {
  if (measurePending) return
  measurePending = true
  requestAnimationFrame(() => {
    measurePending = false
    measureLayout(forceSvh)
    resizeHeroCanvases()
    if (paused) renderOnce(0.016)
    else wakeLoop()
  })
}

const io = new IntersectionObserver(list => {
  for (const entry of list) {
    if (entry.target === journey) heroVisible = entry.isIntersecting
    else {
      const s = surfaces.find(item => item.el === entry.target)
      if (s) s.visible = entry.isIntersecting
      if (entry.isIntersecting) shapesVisible = true
    }
  }
  if (heroVisible || shapesVisible) wakeLoop()
}, { rootMargin: '80px 0px' })
io.observe(journey)
surfaces.forEach(s => io.observe(s.el))
new ResizeObserver(() => scheduleMeasure(false)).observe(document.querySelector('main'))
addEventListener('resize', () => scheduleMeasure(false))
addEventListener('scroll', wakeLoop, { passive: true })
addEventListener('pointermove', e => {
  if (paused) return
  tx = e.clientX / max(1, layout.w) - 0.5
  ty = e.clientY / max(1, layout.vh) - 0.5
}, { passive: true })
document.querySelector('details').addEventListener('toggle', () => scheduleMeasure(false))
document.fonts.ready.then(() => scheduleMeasure(false))

for (const card of cards) {
  const scene = surfaces.find(item => item.el === card.querySelector('.art,.engraving,.bio-art'))
  card.onpointermove = e => {
    if (paused || e.pointerType === 'touch') return
    const rect = card.getBoundingClientRect()
    const dx = (e.clientX - rect.left) / rect.width - 0.5, dy = 0.5 - (e.clientY - rect.top) / rect.height
    if (scene) { scene.dx = dx; scene.dy = dy }
    card.style.setProperty('--glint', ((dx + 0.5) * 100) + '%')
    card.style.rotate = [dy, dx, 0, hypot(dx, dy) * (card.matches('.paper') ? 6 : 14) + 'deg'].join(' ')
    wakeLoop()
  }
  card.onpointerleave = () => { if (scene) scene.dx = scene.dy = 0; card.style.rotate = '' }
}

for (const link of document.querySelectorAll('.connect')) {
  link.addEventListener('pointermove', event => {
    if (paused || event.pointerType === 'touch') return
    const r = link.getBoundingClientRect()
    const x = (event.clientX - r.left) / r.width - 0.5, y = (event.clientY - r.top) / r.height - 0.5
    link.style.setProperty('--glint', (50 + x * 100) + '%')
    link.style.rotate = [-y, x, 0, hypot(x, y) * 13 + 'deg'].join(' ')
    link.style.setProperty('--turn', x * 38 + 'deg')
  })
  link.addEventListener('pointerleave', () => { link.style.rotate = ''; link.style.removeProperty('--turn') })
}

if (!paused && scrollY === 0 && ['', '#start', '#home'].includes(location.hash)) {
  const reveal = (el, delay, rise, angle = 0) => {
    const anim = el.animate([
      { opacity: 0, transform: `perspective(850px) translateY(${rise}px) rotateX(${angle}deg)`, clipPath: 'inset(-20% -10% 100% -10%)' },
      { opacity: 1, transform: 'perspective(850px) translateY(0) rotateX(0deg)', clipPath: 'inset(-25% -10% -40% -10%)' }
    ], { duration: 760, delay, easing: 'cubic-bezier(.18,.8,.22,1)', fill: 'backwards' })
    entrance.push(anim)
  }
  reveal(document.querySelector('.available'), 0, 14)
  document.querySelectorAll('.intro h1 span').forEach((line, i) => reveal(line, 65 + 115 * i, 40, 28))
  reveal(document.querySelector('.role'), 300, 18)
  reveal(document.querySelector('.actions'), 390, 16)
  document.querySelectorAll('.social a').forEach((icon, i) => reveal(icon, 480 + 65 * i, 10, 25))
}

for (const button of document.querySelectorAll('.actions .btn')) {
  button.addEventListener('pointermove', e => {
    if (paused || e.pointerType === 'touch') return
    const box = button.getBoundingClientRect()
    const u = (e.clientX - box.left) / box.width, v = (e.clientY - box.top) / box.height
    button.style.setProperty('--rx', (0.5 - v) * 16 + 'deg')
    button.style.setProperty('--ry', (u - 0.5) * 20 + 'deg')
    button.style.setProperty('--hx', 100 * u + '%')
    button.style.setProperty('--hy', 100 * v + '%')
  })
  button.addEventListener('pointerleave', () => ['--rx', '--ry', '--hx', '--hy'].forEach(key => button.style.removeProperty(key)))
}

if (location.protocol === 'file:') {
  const offlineCV = document.createElement('script')
  offlineCV.src = 'offline-cv.js'
  document.head.append(offlineCV)
}

// Boot
document.body.classList.toggle('still', paused)
motion.textContent = paused ? '▶' : 'Ⅱ'
motion.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation')
flight.hidden = paused
measureLayout(true)
resizeHeroCanvases()
renderOnce(0.016)
startPosePreload()
if (!paused) wakeLoop()
