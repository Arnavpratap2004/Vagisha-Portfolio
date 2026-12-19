import { useEffect, useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { Artwork, DelhiNote, Icon, KitNote, MarketSeal, Rays, Spark, Symbols } from './graphics'

const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`
const resume = `${import.meta.env.BASE_URL}Vagisha-Pratap-Resume.pdf`
const email = 'vagisha952@gmail.com'
const links = ['About', 'Work', 'Experience', 'Skills', 'Education']
const mobile = '(max-width: 800px)'

function Monogram({ onClick }: { onClick?: () => void }) {
  return (
    <a href="#home" className="mark" aria-label="Vagisha Pratap home" onClick={onClick}>
      V<i>P</i>
      <span>.</span>
    </a>
  )
}

function ResumeLink({ short = false }: { short?: boolean }) {
  return (
    <a className="textlink" href={resume} download>
      {short ? 'Résumé' : 'Download résumé'}
      <Icon name="download" />
    </a>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const menu = useRef<HTMLButtonElement>(null)
  const nav = useRef<HTMLElement>(null)
  const focusFirst = useRef(false)

  useEffect(() => {
    if (!open) return
    if (focusFirst.current) nav.current?.querySelector('a')?.focus({ preventScroll: true })
    const breakpoint = matchMedia(mobile)
    const closeOnResize = () => {
      if (!breakpoint.matches) setOpen(false)
    }
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      menu.current?.focus({ preventScroll: true })
    }
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('click', closeOutside)
    document.addEventListener('focusin', closeOutside)
    document.addEventListener('keydown', onEscape)
    breakpoint.addEventListener('change', closeOnResize)
    return () => {
      document.removeEventListener('click', closeOutside)
      document.removeEventListener('focusin', closeOutside)
      document.removeEventListener('keydown', onEscape)
      breakpoint.removeEventListener('change', closeOnResize)
    }
  }, [open])

  return (
    <div className="site-header">
      {open && <div className="menu-shade" aria-hidden="true" />}
      <header className="wrap" ref={header}>
        <Monogram onClick={() => setOpen(false)} />
        <nav className={open ? 'show' : undefined} id="navigation" aria-label="Main" ref={nav}>
          {links.map((link) => (
            <a key={link} href={`#${link.toLowerCase()}`} onClick={() => setOpen(false)}>
              {link}
            </a>
          ))}
        </nav>
        <a className="pill contactbutton" href="#contact" onClick={() => setOpen(false)}>
          Let’s talk
          <Icon name="diag" />
        </a>
        <button
          type="button"
          className="menu"
          aria-controls="navigation"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          ref={menu}
          onClick={(event) => {
            focusFirst.current = event.detail === 0
            setOpen(!open)
          }}
        >
          <Icon name={open ? 'plus' : 'menu'} />
        </button>
      </header>
    </div>
  )
}

function Ribbon() {
  const ref = useRef<HTMLDivElement>(null)
  const words = [
    'Territory sales',
    'Product launches',
    'Retail partnerships',
    'Market insights',
    'Team coaching',
  ]

  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    const update = () => {
      frame = 0
      if (ref.current)
        ref.current.style.transform = `translateX(${-Math.min(190, Math.max(0, window.scrollY) * 0.18)}px)`
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const syncMotion = () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
      frame = 0
      if (reduce.matches) {
        if (ref.current) ref.current.style.transform = ''
      } else {
        update()
        window.addEventListener('scroll', onScroll, { passive: true })
      }
    }
    syncMotion()
    reduce.addEventListener('change', syncMotion)
    return () => {
      window.removeEventListener('scroll', onScroll)
      reduce.removeEventListener('change', syncMotion)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="ribbon" aria-hidden="true">
      <div className="repeat" ref={ref}>
        {[0, 1].map((run) => (
          <div key={run}>
            {words.map((word) => (
              <span className="ribbon-word" key={word}>
                {word}
                <Spark />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function Home({ resetWork }: { resetWork: () => void }) {
  return (
    <section className="home" id="home" aria-labelledby="name" tabIndex={-1}>
      <div className="wrap cover">
        <div className="covername">
          <div className="label">
            <Spark />
            Senior Sales Officer
          </div>
          <h1 id="name">
            Vagisha
            <br />
            <i>Pratap</i>
            <span>.</span>
          </h1>
        </div>
        <div className="heroart">
          <img
            src={asset('portrait.webp')}
            srcSet={`${asset('portrait-700.webp')} 700w, ${asset('portrait.webp')} 1254w`}
            sizes="(max-width: 800px) and (max-height: 760px) min(84vw, 39svh, max(198px, 100svh - 410px), 355px), (max-width: 800px) min(84vw, 43svh, 380px), min(47vw, 896px, 81svh)"
            width="1254"
            height="1254"
            alt="A collage of Vagisha Pratap with India Gate and a Delhi market"
            fetchPriority="high"
          />
          <DelhiNote />
        </div>
        <div className="intro">
          <p>
            I lead sales for Unicharm in West Delhi, helping retailers keep everyday essentials on the shelf.
          </p>
          <div className="actions">
            <a className="pill" href="#work" onClick={resetWork}>
              Explore my work
              <Icon name="arrow" direction="down" />
            </a>
            <ResumeLink short />
          </div>
        </div>
      </div>
      <Ribbon />
    </section>
  )
}

function About() {
  return (
    <section id="about" tabIndex={-1} aria-labelledby="about-title">
      <div className="wrap about">
        <div className="abouthead">
          <div className="kicker">About me</div>
          <h2 id="about-title">
            It starts at
            <br />
            the <i>counter.</i>
          </h2>
        </div>
        <div className="photo">
          <figure className="frame">
            <span className="tape" aria-hidden="true" />
            <img
              width="1448"
              height="1086"
              src={asset('market.webp')}
              srcSet={`${asset('market-756.webp')} 756w, ${asset('market.webp')} 1448w`}
              sizes="(max-width: 800px) min(70vw, 300px), min(38vw, 690px, 82svh)"
              alt="Illustration of a shopkeeper and customer in a Delhi market lane"
              loading="lazy"
              decoding="async"
            />
            <figcaption className="caption">A neighbourhood market, Delhi</figcaption>
            <MarketSeal />
          </figure>
        </div>
        <div className="aboutcopy">
          <div className="prose">
            <p>
              What sold out this week? Which products stayed on the shelf? A retailer’s answers to those
              questions help me plan what to order and when to come back.
            </p>
            <p>
              At Unicharm, I manage West Delhi independently. I use those conversations, stock checks and
              sales data to plan visits and coach junior representatives.
            </p>
          </div>
          <dl className="facts">
            <div>
              <dt>Based in</dt>
              <dd>Delhi, India</dd>
            </div>
            <div>
              <dt>Languages</dt>
              <dd>English &amp; Hindi</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}

const notes = [
  {
    art: 'shop',
    company: 'Reckitt',
    city: 'Jamshedpur',
    heading: (
      <>
        <span className="number">
          198<span>+</span>
        </span>{' '}
        retail outlets
      </>
    ),
    subtitle: 'Launching two new products',
    description:
      'I coordinated stock and promotions with distributors and retailers for both launches. I also coached sales reps on which stores to visit first.',
    role: 'reckitt-role',
  },
  {
    art: 'truck',
    company: 'Unicharm India',
    city: 'Delhi',
    heading: (
      <>
        West <i>Delhi</i>
      </>
    ),
    subtitle: 'Keeping stores stocked',
    description:
      'I track stock levels, coordinate deliveries and follow up with retailers when an order needs attention. I also coach the team on product questions that come up in stores.',
    role: 'unicharm-role',
  },
] as const

function openRole(id: string) {
  const details = document.getElementById(id)
  if (!(details instanceof HTMLDetailsElement)) return
  details.open = true
  return details
}

function goToRole(event: MouseEvent<HTMLAnchorElement>, id: string) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const details = openRole(id)
  if (!details) return
  event.preventDefault()
  if (location.hash !== `#${id}`) history.pushState(null, '', `#${id}`)
  details.querySelector('summary')?.focus({ preventScroll: true })
  details.scrollIntoView({ block: 'start' })
}

function Work({ active, step }: { active: number; step: (direction: number) => void }) {
  const start = useRef<{ x: number; y: number } | null>(null)
  return (
    <section id="work" tabIndex={-1} aria-labelledby="work-title">
      <div className="wrap work">
        <div className="kicker">Selected work</div>
        <div className="workheading">
          <h2 id="work-title">
            Field <i>notes.</i>
          </h2>
          <div
            className="paging"
            role="group"
            aria-label="Browse field notes"
            onKeyDown={(event) => {
              if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
              event.preventDefault()
              step(event.key === 'ArrowLeft' ? -1 : 1)
            }}
          >
            <span className="counter" aria-hidden="true">
              <strong>{String(active + 1).padStart(2, '0')}</strong> / 02
            </span>
            <button
              type="button"
              className="circle prev"
              aria-label="Previous field note"
              aria-controls="field-notes"
              onClick={() => step(-1)}
            >
              <Icon name="arrow" direction="left" />
            </button>
            <button
              type="button"
              className="circle next"
              aria-label="Next field note"
              aria-controls="field-notes"
              onClick={() => step(1)}
            >
              <Icon name="arrow" />
            </button>
          </div>
        </div>
        <div className="sr-only" role="status">
          Field note {active + 1} of {notes.length}: {notes[active].company}, {notes[active].city}
        </div>
        <div
          className="notes"
          id="field-notes"
          tabIndex={-1}
          onTouchStart={(event) => {
            start.current =
              event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null
          }}
          onTouchCancel={() => {
            start.current = null
          }}
          onTouchEnd={(event) => {
            if (!start.current) return
            const { clientX, clientY } = event.changedTouches[0]
            const dx = clientX - start.current.x
            const dy = clientY - start.current.y
            start.current = null
            if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx > 0 ? -1 : 1)
          }}
        >
          {notes.map((note, index) => (
            <article
              className="ticket"
              key={note.role}
              inert={active !== index}
              aria-hidden={active !== index || undefined}
            >
              <div className="stub">
                <Artwork kind={note.art} />
              </div>
              <div className="entry">
                <div className="meta">
                  <span>{note.company}</span>
                  <span>{note.city}</span>
                </div>
                <h3 className={note.art === 'truck' ? 'place' : undefined}>{note.heading}</h3>
                <h4>{note.subtitle}</h4>
                <p>{note.description}</p>
                <a
                  className="textlink"
                  href={`#${note.role}`}
                  onClick={(event) => goToRole(event, note.role)}
                >
                  See my role
                  <Icon name="arrow" direction="down" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Role({
  id,
  date,
  company,
  title,
  city,
  children,
  initialOpen = false,
  placements = false,
}: {
  id?: string
  date: string
  company: string
  title: string
  city: string
  children: ReactNode
  initialOpen?: boolean
  placements?: boolean
}) {
  return (
    <details id={id} open={initialOpen || undefined}>
      <summary>
        <span className="when">{date}</span>
        <span className="job">
          <span>{company}</span>
          <small>{title}</small>
        </span>
        <span className="city">
          <Icon name="pin" />
          {city}
        </span>
        <span className="toggle" aria-hidden="true">
          <Icon name="plus" className="icon toggle-plus" />
          <Icon name="minus" className="icon toggle-minus" />
        </span>
      </summary>
      <div className={placements ? 'detail placements' : 'detail'}>{children}</div>
    </details>
  )
}

function Experience() {
  return (
    <section id="experience" tabIndex={-1} aria-labelledby="experience-title">
      <div className="wrap experience">
        <div className="kicker">Experience</div>
        <h2 id="experience-title">
          The route <i>so far.</i>
        </h2>
        <div className="route">
          <Role
            id="unicharm-role"
            initialOpen
            date="Jun 2023 — Present"
            company="Unicharm India"
            title="Senior Sales Officer"
            city="Delhi"
          >
            <div className="promotion">
              <Spark />
              Promoted in January 2026
            </div>
            <p>
              I manage sales across West Delhi, from planning a new product launch to reviewing targets and
              resolving retailer concerns. I also train junior representatives in sales and customer service.
            </p>
          </Role>
          <Role
            id="reckitt-role"
            date="Mar 2022 — May 2023"
            company="Reckitt"
            title="Territory Sales Incharge"
            city="Jamshedpur"
          >
            <p>
              I planned sales routes, tracked distributor claims and incentives, and shared market and sales
              figures with management. My team brought two new products to 198+ outlets.
            </p>
          </Role>
          <Role
            date="2019 — 2021"
            company="Early internships"
            title="Market research & digital marketing"
            city="Delhi & Patna"
            placements
          >
            <p>
              <strong>Green Décor · Delhi</strong>May – Sep 2021
              <br />
              Researched nursery customers and helped run digital campaigns.
            </p>
            <p>
              <strong>NTPC · Delhi</strong>Jun – Aug 2019
              <br />
              Analysed energy market trends and researched sustainable energy options.
            </p>
            <p>
              <strong>Dainik Jagran · Patna</strong>Mar – May 2019
              <br />
              Supported print and digital content, audience research and local promotions.
            </p>
          </Role>
        </div>
        <ResumeLink />
      </div>
    </section>
  )
}

const skills = [
  ['flag', 'Territory planning', 'Sales targets, route planning and store coverage.'],
  ['shelf', 'Retail partnerships', 'Negotiation, inventory checks and distributor coordination.'],
  ['chart', 'Market analysis', 'Competitor research, CRM follow-ups and sales reviews.'],
  ['people', 'Team coaching', 'Product training, selling techniques and customer service.'],
] as const

function Skills() {
  return (
    <section id="skills" tabIndex={-1} aria-labelledby="skills-title">
      <div className="wrap skills">
        <div className="skillshead">
          <div className="kicker">Skills</div>
          <h2 id="skills-title">
            My sales <i>kit.</i>
          </h2>
        </div>
        <div className="kitart">
          <Artwork kind="tools" />
          <KitNote />
        </div>
        <ul className="kitlist">
          {skills.map(([icon, title, copy]) => (
            <li key={title}>
              <Icon name={icon} />
              <div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Education() {
  return (
    <section id="education" tabIndex={-1} aria-labelledby="education-title">
      <div className="wrap education">
        <div className="edhead">
          <div className="kicker">Education</div>
          <h2 id="education-title">
            Before the <i>field.</i>
          </h2>
        </div>
        <div className="edart">
          <Artwork kind="books" />
        </div>
        <div className="degrees">
          <article>
            <div className="meta">
              <span>2022</span>
              <span>9.6 CGPA</span>
            </div>
            <h3>PGDM</h3>
            <p>International Business &amp; Marketing</p>
            <small>Jagan Institute of Management &amp; Studies</small>
          </article>
          <article>
            <div className="meta">
              <span>2020</span>
              <span>8.9 CGPA</span>
            </div>
            <h3>Bachelor of Business Administration</h3>
            <small>St. Xavier’s College of Management Studies</small>
          </article>
          <div className="course">
            <Spark />
            <div>
              <strong>Additional learning</strong>Digital Marketing Course &amp; PGDM Market Research Project
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Contact() {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  const timer = useRef<number>(undefined)
  const manual = useRef<HTMLInputElement>(null)
  const pending = useRef(false)

  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    if (copyStatus === 'manual') {
      manual.current?.focus({ preventScroll: true })
      manual.current?.select()
    }
  }, [copyStatus])

  async function copyEmail() {
    if (pending.current) return
    pending.current = true
    window.clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(email)
      setCopyStatus('copied')
      timer.current = window.setTimeout(() => setCopyStatus('idle'), 2100)
    } catch {
      if (copyStatus === 'manual') {
        manual.current?.focus({ preventScroll: true })
        manual.current?.select()
      } else {
        setCopyStatus('manual')
      }
    } finally {
      pending.current = false
    }
  }

  return (
    <section id="contact" tabIndex={-1} aria-labelledby="contact-title">
      <div className="wrap contact">
        <div className="kicker">Get in touch</div>
        <h2 id="contact-title">
          Let’s <i>talk.</i>
          <Rays />
        </h2>
        <p>
          I’m interested in sales and trade marketing roles in Delhi and Gurgaon. Have a territory in mind?
        </p>
        <div className="actions">
          <a className="pill" href={`mailto:${email}`}>
            Email me
            <Icon name="diag" />
          </a>
          <button type="button" className="textlink" onClick={copyEmail}>
            {copyStatus === 'copied' ? 'Copied!' : copyStatus === 'manual' ? 'Select & copy' : 'Copy email'}
            <Icon name="copy" />
          </button>
        </div>
        <span className="sr-only" role="status">
          {copyStatus === 'copied' ? 'Copied!' : ''}
        </span>
        <input
          id="manualCopy"
          ref={manual}
          aria-label="Select and copy email"
          value={email}
          readOnly
          hidden={copyStatus !== 'manual'}
        />
      </div>
      <div className="skyline">
        <img
          className="sky"
          src={asset('skyline.webp')}
          srcSet={`${asset('skyline-1200.webp')} 1200w, ${asset('skyline.webp')} 2172w`}
          sizes="(max-width: 800px) 143vw, (max-height: 700px) min(100vw, 164svh), (min-aspect-ratio: 2/1) 178svh, 100vw"
          alt="A paper skyline of Delhi, with India Gate, a Metro train and Qutub Minar"
          width="2172"
          height="724"
          loading="lazy"
          decoding="async"
        />
      </div>
    </section>
  )
}

export function App() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const linkedRole = () => {
      const id = location.hash.slice(1)
      if (id === 'reckitt-role' || id === 'unicharm-role') return openRole(id)
    }
    // The browser may have processed the initial fragment before React mounted.
    const frame = requestAnimationFrame(() => {
      const target = linkedRole() ?? document.getElementById(location.hash.slice(1))
      target?.scrollIntoView({ block: 'start', behavior: 'instant' })
    })
    const revealRole = () => linkedRole()?.scrollIntoView({ block: 'start' })
    window.addEventListener('hashchange', revealRole)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('hashchange', revealRole)
    }
  }, [])

  return (
    <>
      <Symbols />
      <a className="skip" href="#about">
        Skip to profile
      </a>
      <Header />
      <main>
        <Home resetWork={() => setActive(0)} />
        <About />
        <Work
          active={active}
          step={(direction) => setActive((index) => (index + direction + notes.length) % notes.length)}
        />
        <Experience />
        <Skills />
        <Education />
        <Contact />
      </main>
      <footer>
        <div className="wrap">
          <Monogram />
          <span>© 2026 Vagisha Pratap</span>
          <a href="#home">
            Back to top <Icon name="arrow" direction="up" />
          </a>
        </div>
      </footer>
    </>
  )
}
