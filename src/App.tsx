import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowUpRight, Maximize2, Minimize2, X } from 'lucide-react'
import { education, personal, projects, technologies } from './data'
import './App.css'

const CinematicScene = lazy(() => import('./CinematicScene'))
gsap.registerPlugin(ScrollTrigger)

const navItems = [
  ['Work', 'work'], ['About', 'about'], ['Skills', 'stack'], ['Playground', 'playground'], ['Contact', 'contact'],
]

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

function ParticleLoader({ onComplete }: { onComplete: () => void }) {
  const reduceMotion = useReducedMotion()
  const [canvasReady, setCanvasReady] = useState(false)
  const [assetsReady, setAssetsReady] = useState(false)
  const progress = canvasReady ? (assetsReady ? 100 : 65) : 10
  const complete = useRef(onComplete)

  useEffect(() => { complete.current = onComplete }, [onComplete])

  useEffect(() => {
    let mounted = true
    Promise.resolve(document.fonts?.ready).then(() => {
      if (mounted) setAssetsReady(true)
    })
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    if (!reduceMotion || !canvasReady || !assetsReady) return
    complete.current()
  }, [assetsReady, canvasReady, reduceMotion])

  useEffect(() => {
    if (!canvasReady || !assetsReady || reduceMotion) return
    const fallback = window.setTimeout(() => complete.current(), 7200)
    return () => window.clearTimeout(fallback)
  }, [assetsReady, canvasReady, reduceMotion])

  const skipIntro = () => complete.current()

  return (
    <motion.div className="particle-loader" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0.12 : 1.1, ease: [0.22, 1, 0.36, 1] }} role="status" aria-label="Loading portfolio">
      {hasWebGL() ? (
        <Suspense fallback={null}><CinematicScene introMode={!reduceMotion} introProgress={progress} onCanvasReady={() => setCanvasReady(true)} onComplete={() => complete.current()} /></Suspense>
      ) : (
        <div className="webgl-fallback" />
      )}
      <button className="loader-skip" onClick={skipIntro} aria-label="Skip loading animation">Skip intro <span>→</span></button>
      {!hasWebGL() && assetsReady && <button className="lite-enter" onClick={skipIntro}>Enter portfolio <span>→</span></button>}
    </motion.div>
  )
}

function Terminal() {
  const [history, setHistory] = useState(['DEV_SYSTEM 1.0', 'Type “help” to access the archive.'])
  const [command, setCommand] = useState('')
  const answers: Record<string, string[]> = {
    help: ['help / about / projects / skills / education / contact'],
    about: [`${personal.name} — ${personal.role}`],
    projects: projects.map((item) => `${item.number} / ${item.title}`),
    skills: [Object.values(technologies).flat().join(' · ')],
    education: [`${education.degree}`, `${education.school} · CGPA ${education.cgpa}`],
    contact: [personal.email, personal.linkedin],
  }
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const key = command.trim().toLowerCase()
    if (!key) return
    if (key === 'clear') setHistory([])
    else setHistory((current) => [...current, `dev@beyond:$ ${command}`, ...(answers[key] ?? ['Unknown command. Type “help”.'])])
    setCommand('')
  }
  return (
    <div className="terminal-shell">
      <div className="terminal-top"><div><i /><i /><i /></div><span>dev_terminal</span><b>LIVE</b></div>
      <div className="terminal-screen" onClick={() => document.getElementById('cinema-command')?.focus()}>
        {history.map((line, index) => <p key={`${line}-${index}`}>{line}</p>)}
        <form onSubmit={submit}><label htmlFor="cinema-command">$</label><input id="cinema-command" value={command} onChange={(event) => setCommand(event.target.value)} autoComplete="off" spellCheck="false" /></form>
      </div>
    </div>
  )
}

type Point = { x: number; y: number }

function solveLinearSystem(matrix: number[][], vector: number[]) {
  const size = vector.length
  for (let pivot = 0; pivot < size; pivot++) {
    let row = pivot
    for (let i = pivot + 1; i < size; i++) {
      if (Math.abs(matrix[i][pivot]) > Math.abs(matrix[row][pivot])) row = i
    }
    if (row !== pivot) {
      ;[matrix[pivot], matrix[row]] = [matrix[row], matrix[pivot]]
      ;[vector[pivot], vector[row]] = [vector[row], vector[pivot]]
    }
    const divisor = matrix[pivot][pivot] || 1
    for (let column = pivot; column < size; column++) matrix[pivot][column] /= divisor
    vector[pivot] /= divisor
    for (let i = 0; i < size; i++) {
      if (i === pivot) continue
      const factor = matrix[i][pivot]
      for (let column = pivot; column < size; column++) matrix[i][column] -= factor * matrix[pivot][column]
      vector[i] -= factor * vector[pivot]
    }
  }
  return vector
}

function homographyMatrix(sourceWidth: number, sourceHeight: number, target: Point[]) {
  const source: Point[] = [{ x: 0, y: 0 }, { x: sourceWidth, y: 0 }, { x: sourceWidth, y: sourceHeight }, { x: 0, y: sourceHeight }]
  const matrix: number[][] = []
  const vector: number[] = []
  source.forEach((point, index) => {
    const destination = target[index]
    matrix.push([point.x, point.y, 1, 0, 0, 0, -destination.x * point.x, -destination.x * point.y])
    vector.push(destination.x)
    matrix.push([0, 0, 0, point.x, point.y, 1, -destination.y * point.x, -destination.y * point.y])
    vector.push(destination.y)
  })
  const h = solveLinearSystem(matrix, vector)
  return [h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, 1]
}

function App() {
  const reduceMotion = useReducedMotion()
  const [loading, setLoading] = useState(true)
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('work')
  const [progress, setProgress] = useState(0)
  const [screenProjection, setScreenProjection] = useState<number[] | null>(null)
  const [shutdown, setShutdown] = useState(false)
  const [computerPowered, setComputerPowered] = useState(true)
  const [booting, setBooting] = useState(false)
  const [bootProgress, setBootProgress] = useState(0)
  const [screenZoomed, setScreenZoomed] = useState(false)
  const bootIntervalRef = useRef<number | null>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const monitorOverlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!loading) document.body.style.overflow = ''
  }, [loading])

  useEffect(() => {
    if (loading) document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [loading])

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? window.scrollY / max * 100 : 0)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('main section[id]')
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)), { rootMargin: '-35% 0px -55%' })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (reduceMotion) return
    gsap.utils.toArray<HTMLElement>('.cinema-reveal').forEach((element) => {
      gsap.fromTo(element, { y: 64, opacity: 0 }, { y: 0, opacity: 1, duration: 1.05, ease: 'power3.out', scrollTrigger: { trigger: element, start: 'top 88%', once: true } })
    })

    gsap.to('.hero-universe', { yPercent: 9, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.2 } })
    gsap.to('.hero-copy', { yPercent: 12, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } })
    return () => ScrollTrigger.getAll().forEach((trigger) => trigger.kill())
  }, [reduceMotion])

  const scrollTo = (id: string) => {
    setMenuOpen(false)
    setActive(id)
    const monitorMain = document.querySelector<HTMLElement>('.monitor-overlay main')
    const target = document.getElementById(id)
    if (monitorMain && target) {
      const mainRect = monitorMain.getBoundingClientRect()
      const targetRect = target.getBoundingClientRect()
      const navOffset = screenZoomed || hasWebGL() ? 64 : 0
      const top = monitorMain.scrollTop + targetRect.top - mainRect.top - navOffset
      monitorMain.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' })
      return
    }
    target?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  const exitExperience = () => {
    setShutdown(true)
    setScreenProjection(null)
    window.setTimeout(() => {
      setLoading(true)
      setShutdown(false)
    }, reduceMotion ? 100 : 900)
  }

  const enterMonitor = () => {
    if (!computerPowered || booting) return
    setScreenZoomed(true)
  }

  const closeBrowserWindow = () => {
    setScreenZoomed(false)
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined)
  }

  const toggleComputerPower = () => {
    if (computerPowered) {
      if (bootIntervalRef.current !== null) window.clearInterval(bootIntervalRef.current)
      setComputerPowered(false)
      setBooting(false)
      setScreenProjection(null)
      return
    }

    setComputerPowered(true)
    setBooting(true)
    setBootProgress(0)
    setLoading(false)

    let value = 0
    bootIntervalRef.current = window.setInterval(() => {
      value = Math.min(100, value + 2)
      setBootProgress(value)
      if (value >= 100) {
        window.clearInterval(bootIntervalRef.current!)
        bootIntervalRef.current = null
        window.setTimeout(() => setBooting(false), 220)
      }
    }, 100)
  }

  const toggleBrowserFullscreen = async () => {
    if (screenZoomed) {
      setScreenZoomed(false)
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => undefined)
      return
    }

    setScreenZoomed(true)
    if (!document.fullscreenElement) {
      try { await document.documentElement.requestFullscreen() } catch { /* Native fullscreen may be blocked by browser policy. */ }
    }
  }

  const moveCursorLight = (event: React.PointerEvent<HTMLDivElement>) => {
    const overlay = monitorOverlayRef.current
    if (!overlay || reduceMotion) return
    const rect = overlay.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    overlay.style.setProperty('--cursor-x', `${x}px`)
    overlay.style.setProperty('--cursor-y', `${y}px`)
    overlay.style.setProperty('--cursor-opacity', '1')
  }

  const hideCursorLight = () => {
    monitorOverlayRef.current?.style.setProperty('--cursor-opacity', '0')
  }

  useEffect(() => {
    return () => {
      if (bootIntervalRef.current) {
        window.clearInterval(bootIntervalRef.current)
        bootIntervalRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (loading) return
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    const frame = window.requestAnimationFrame(() => {
      document.querySelector('.monitor-overlay main')?.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [loading])

  useEffect(() => {
    if (!screenZoomed) return
    const frame = window.requestAnimationFrame(() => {
      document.querySelector('.monitor-overlay main')?.scrollTo({ top: 0, behavior: 'auto' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [screenZoomed])

  useEffect(() => {
    if (loading || reduceMotion) return
    const monitorMain = document.querySelector<HTMLElement>('.monitor-overlay main')
    if (!monitorMain) return

    let frame = 0
    const updateDepth = () => {
      frame = 0
      const bounds = monitorMain.getBoundingClientRect()
      const center = bounds.top + bounds.height / 2

      monitorMain.querySelectorAll<HTMLElement>(
        '.section, .project-card, .tech-object, .timeline article, .terminal-shell, .profile-orb'
      ).forEach((element) => {
        const rect = element.getBoundingClientRect()
        const elementCenter = rect.top + rect.height / 2
        const depth = Math.max(-1, Math.min(1, (elementCenter - center) / (bounds.height * 0.72)))
        const distance = Math.abs(depth)

        if (element.classList.contains('project-card')) {
          element.style.transform = `translateY(${depth * 8}px) rotateX(${depth * -2.2}deg) scale(${1 - distance * 0.018})`
          element.style.opacity = `${1 - distance * 0.12}`
        } else if (element.classList.contains('section')) {
          element.style.setProperty('--section-depth', depth.toFixed(3))
        } else {
          element.style.transform = `translateY(${depth * 5}px) rotateX(${depth * -1.4}deg) scale(${1 - distance * 0.012})`
        }
      })
    }

    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateDepth)
    }

    updateDepth()
    monitorMain.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      monitorMain.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
    }
  }, [loading, reduceMotion, screenZoomed])

  return (
    <div
      className={`beyond-app ${shutdown ? 'is-shutdown' : ''}`}
      ref={mainRef}
    >
      {!loading && hasWebGL() && (
        <div className="monitor-frame" aria-hidden="true">
          <Suspense fallback={<div className="webgl-fallback" />}>
            <CinematicScene
              websiteMode
              powered={computerPowered}
              booting={booting}
              bootProgress={bootProgress}
              onPower={toggleComputerPower}
              onEnterScreen={enterMonitor}
              onScreenProjection={(points) => {
                const matrix = homographyMatrix(1126, 634, points)
                setScreenProjection((current) => {
                  if (current && current.every((value, index) => Math.abs(value - matrix[index]) < 0.01)) return current
                  return matrix
                })
              }}
              screenZoomed={screenZoomed}
            />
          </Suspense>
        </div>
      )}
      <AnimatePresence>{loading && <ParticleLoader onComplete={() => setLoading(false)} />}</AnimatePresence>
      {!loading && computerPowered && !booting && (
        <div
          ref={monitorOverlayRef}
          className={`monitor-overlay ${hasWebGL() ? 'is-monitor-mapped' : ''} ${screenZoomed ? 'is-browser-zoomed' : ''}`}
          style={hasWebGL() && screenProjection && !screenZoomed ? { transform: `matrix3d(${screenProjection.join(',')})` } : undefined}
          onPointerMove={moveCursorLight}
          onPointerLeave={hideCursorLight}
          onPointerEnter={moveCursorLight}
        >
          <div className="cursor-light" aria-hidden="true" />
          <div className="scroll-rail" aria-hidden="true"><i style={{ transform: `scaleY(${progress / 100})` }} /><span>{Math.round(progress).toString().padStart(3, '0')}</span></div>
          <header className="nav-shell">
            <button className="identity" onClick={() => scrollTo('top')} aria-label="Return to top"><span>DS</span><b>DEVAKKUMAR</b></button>
            <nav className={menuOpen ? 'open' : ''} aria-label="Primary navigation">
              {navItems.map(([label, id]) => <button key={id} className={active === id ? 'active' : ''} onClick={() => scrollTo(id)}>{label}</button>)}
            </nav>
            <div className="nav-actions">
              <a className="resume-link" href={personal.resume} target="_blank" rel="noreferrer">RÉSUMÉ <ArrowUpRight size={13} /></a>
              <button className="browser-close" onClick={closeBrowserWindow} aria-label="Close browser window"><X size={14} /></button>
              <button className="exit-experience" onClick={exitExperience}>Exit</button>
              <button className="browser-fullscreen" onClick={toggleBrowserFullscreen} aria-label={screenZoomed ? 'Exit zoomed view' : 'Zoom website fullscreen'}>
                {screenZoomed ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>
            </div>
          </header>

          <main>
            <section className="hero" id="top">
              <div className="hero-universe">
                <div className="hero-particle-field" aria-hidden="true">
                  {Array.from({ length: 42 }).map((_, index) => {
                    const angle = index * 51
                    const radius = 72 + (index % 7) * 31
                    return <i key={index} style={{ '--angle': `${angle}deg`, '--radius': `${radius}px`, '--duration': `${9 + (index % 5) * 1.2}s`, '--particle-opacity': .35 + (index % 5) * .12, '--particle-size': `${2 + (index % 3)}px` } as React.CSSProperties} />
                  })}
                  <div className="particle-orbit particle-orbit-a" />
                  <div className="particle-orbit particle-orbit-b" />
                  <div className="particle-core"><span>DS</span></div>
                </div>
                <div className="webgl-fallback" />
              </div>
              <div className="hero-copy">
                <p className="system-label"><i /> SYSTEM ONLINE · INDIA</p>
                <h1><span>DEVAKKUMAR</span><em>S N</em></h1>
                <p className="hero-role">Java backend developer<br />building beyond the interface.</p>
                <div className="hero-actions"><button onClick={() => scrollTo('work')}>Explore work <ArrowDown size={16} /></button><button onClick={() => scrollTo('about')}>About me</button></div>
              </div>
              <div className="hero-coordinate">01 / <b>BEYOND THE SCREEN</b></div>
            </section>

            <section className="work section" id="work">
              <div className="section-index cinema-reveal"><span>01</span><p>SELECTED WORK</p></div>
              <div className="work-heading cinema-reveal"><h2>Systems shaped<br /><em>into experience.</em></h2></div>
              <div className="project-stream">
                {projects.map((project, index) => (
                  <article className="project-card cinema-reveal" key={project.title}>
                    <div className="project-stage">
                      <div className="project-orbit" /><div className="project-light" />
                      <div className="interface-frame">
                        <div className="interface-bar"><i /><i /><i /><span>{index === 0 ? 'BANKING_CORE / API' : 'STUDENT_CORE / ADMIN'}</span></div>
                        <div className="interface-grid"><aside><b>{index === 0 ? 'BMS' : 'SMS'}</b><span /><span /><span /></aside><div><header><b>{index === 0 ? 'Account overview' : 'Student records'}</b><i>NEW</i></header><div className="metric-row"><div><small>{index === 0 ? 'BALANCE' : 'STUDENTS'}</small><strong>{index === 0 ? '84.2K' : '1.248K'}</strong></div><div><small>STATUS</small><strong>ACTIVE</strong></div></div><div className="data-lines">{[0, 1, 2, 3].map((row) => <div key={row}><i /><i /><i /></div>)}</div></div></div>
                      </div>
                    </div>
                    <div className="project-copy"><span>0{index + 1} / CASE</span><h3>{project.title}</h3><p>{project.description}</p><div className="tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div><a href={project.github} target="_blank" rel="noreferrer">View repository <ArrowUpRight /></a></div>
                  </article>
                ))}
              </div>
            </section>

            <section className="about section" id="about">
              <div className="section-index cinema-reveal"><span>02</span><p>ABOUT THE DEVELOPER</p></div>
              <div className="about-grid">
                <div className="about-visual cinema-reveal"><div className="profile-orb"><div className="profile-glow" aria-hidden="true" /><img className="profile-photo" src={personal.photo} alt={`${personal.name}, ${personal.role}`} /><i /><i /><i /></div><p>DEV / 001</p></div>
                <div className="about-copy cinema-reveal"><p className="lead">I build with structure, studying how scalable systems behave beneath the surface.</p><p>I am a B.Tech Information Technology student focused on Java, backend architecture, clean code, SQL optimization, and REST API design.</p><p>My approach combines object-oriented programming, separation of responsibilities, and careful validation to turn real requirements into maintainable applications.</p><dl><div><dt>EDUCATION</dt><dd>{education.degree}</dd></div><div><dt>INSTITUTE</dt><dd>{education.school}</dd></div><div><dt>PERIOD</dt><dd>{education.years}</dd></div><div><dt>CGPA</dt><dd>{education.cgpa}</dd></div></dl></div>
              </div>
            </section>

            <section className="stack section" id="stack">
              <div className="section-index cinema-reveal"><span>03</span><p>THINGS I BUILD WITH</p></div>
              <div className="stack-heading cinema-reveal"><h2>Technology<br /><em>as a creative tool.</em></h2></div>
              <div className="tech-orbits cinema-reveal">
                {Object.entries(technologies).map(([category, items], index) => <div className="tech-object" key={category}><span>0{index + 1}</span><h3>{category}</h3><div>{items.map((item) => <b key={item}>{item}</b>)}</div></div>)}
              </div>
            </section>

            <section className="journey section">
              <div className="section-index cinema-reveal"><span>04</span><p>LEARNING JOURNEY</p></div>
              <div className="timeline cinema-reveal">
                <article><span>2023—27</span><div><small>ACADEMICS</small><h3>B.Tech in Information Technology</h3><p>{education.school}</p></div></article>
                <article><span>2025</span><div><small>CERTIFICATION</small><h3>OCI Certified Data Science Professional</h3><p>Oracle Cloud Infrastructure</p></div></article>
                <article><span>2025</span><div><small>CERTIFICATION</small><h3>OCI AI Foundations Associate</h3><p>Oracle</p></div></article>
                <article><span>2025</span><div><small>LEARNING</small><h3>Python for Data Science</h3><p>NPTEL</p></div></article>
              </div>
            </section>

            <section className="playground section" id="playground">
              <div className="playground-copy cinema-reveal"><div className="section-index"><span>05</span><p>DEVELOPER PLAYGROUND</p></div><h2>Enter the<br /><em>terminal.</em></h2><p>Run a command and explore the developer archive.</p><div className="command-list"><span>about</span><span>projects</span><span>skills</span><span>education</span><span>contact</span></div></div>
              <div className="cinema-reveal"><Terminal /></div>
            </section>

            <section className="contact section" id="contact">
              <div className="portal cinema-reveal"><div className="portal-ring"><i /><i /><i /></div></div>
              <div className="contact-copy cinema-reveal"><p>OPEN CHANNEL</p><h2>Let’s build<br /><em>beyond limits.</em></h2><a href={`mailto:${personal.email}`}>{personal.email}<ArrowUpRight /></a></div>
              <div className="contact-links cinema-reveal"><a href={personal.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight /></a><a href={personal.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight /></a><a href={`mailto:${personal.email}`}>Email <ArrowUpRight /></a><a href={`tel:+918610266479`}>Call <ArrowUpRight /></a></div>
            </section>
          </main>

          <footer><button className="identity" onClick={() => scrollTo('top')}><span>DS</span><b>{personal.name}</b></button><p>© {new Date().getFullYear()} · TAMIL NADU, INDIA</p><button onClick={() => scrollTo('top')}>Back to top <ArrowUpRight size={14} /></button></footer>
        </div>
      )}
    </div>
  )
}

export default App
