/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(${name}) / <alpha-value>)`

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // ── theme-aware semantic tokens (swap via CSS vars) ──
        bg: v('--c-bg'),
        surface: v('--c-surface'),
        surface2: v('--c-surface2'),
        fg: v('--c-fg'), // strong text / headings
        body: v('--c-body'), // regular body text
        muted: v('--c-muted'), // secondary text
        faint: v('--c-faint'), // tertiary text
        line: v('--c-line'), // borders / dividers (used with /alpha)
        fill: v('--c-fill'), // subtle fills / hovers (used with /alpha)
        accent: v('--c-accent'), // amber-as-text (contrast-safe per theme)
        neg: v('--c-neg'), // crack/red as text
        pos: v('--c-pos'), // safe/green as text

        // ── fixed brand colours (used for solid backgrounds / badges) ──
        ink: '#0a0e16',
        safety: { DEFAULT: '#f59e0b', light: '#fbbf24', dark: '#d97706' },
        crack: '#ef4444',
        safe: '#22c55e',
        concrete: { 400: '#6b7280' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(245,158,11,0.25), 0 12px 40px -12px rgba(245,158,11,0.35)',
        panel: 'var(--shadow-panel)',
      },
      keyframes: {
        floaty: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fadeup: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        floaty: 'floaty 6s ease-in-out infinite',
        fadeup: 'fadeup 0.6s ease-out both',
      },
    },
  },
  plugins: [],
}
