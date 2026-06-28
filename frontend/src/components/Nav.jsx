import { useEffect, useState } from 'react'
import { Logo, Github, Sun, Moon } from './Icons'
import { GITHUB_URL } from '../data'

const links = [
  ['Demo', '#demo'],
  // ['Models', '#models'],
  ['Dataset', '#dataset'],
  // ['About', '#about'],
]

function ThemeToggle() {
  const [theme, setTheme] = useState(
    () => (typeof document !== 'undefined' && document.documentElement.classList.contains('light') ? 'light' : 'dark'),
  )

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    const root = document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.add(next)
    try {
      localStorage.setItem('theme', next)
    } catch (e) {
      /* ignore */
    }
    setTheme(next)
  }

  return (
    <button
      onClick={toggle}
      aria-label="Toggle colour theme"
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className="grid h-10 w-10 place-items-center rounded-xl border border-line/15 text-lg text-body transition hover:border-safety/50 hover:text-fg"
    >
      {theme === 'dark' ? <Sun /> : <Moon />}
    </button>
  )
}

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition ${
        scrolled ? 'border-b border-line/10 bg-bg/80 backdrop-blur-lg' : 'border-b border-transparent'
      }`}
    >
      <nav className="container-x flex h-16 items-center justify-between">
        <a href="#top" className="flex items-center gap-2 text-fg">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-safety text-ink text-lg shadow-glow">
            <Logo />
          </span>
          <span className="text-lg font-extrabold tracking-tight">
            Crack<span className="text-accent">Vision</span>
          </span>
        </a>

        <div className="hidden items-center gap-1 md:flex">
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:bg-fill/5 hover:text-fg"
            >
              {label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-2 text-sm">
            <Github /> <span className="hidden sm:inline">GitHub</span>
          </a>
        </div>
      </nav>
    </header>
  )
}
