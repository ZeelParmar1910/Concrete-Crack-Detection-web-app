import { Logo, Github, Data } from './Icons'
import { GITHUB_URL, KAGGLE_URL } from '../data'

export default function Footer() {
  return (
    <footer className="border-t border-line/10 bg-surface/40">
      <div className="container-x py-12">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-2 text-fg">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-safety text-ink text-lg">
              <Logo />
            </span>
            <span className="text-lg font-extrabold">
              Crack<span className="text-accent">Vision</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="btn-ghost px-4 py-2 text-sm">
              <Github /> GitHub
            </a>
            <a href={KAGGLE_URL} target="_blank" rel="noreferrer" className="btn-ghost px-4 py-2 text-sm">
              <Data /> Kaggle
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-line/10 pt-6 text-center text-sm text-faint">
          <p>
            Concrete Crack Detection using CNNs · Pattern Recognition (SS26) ·{' '}
            <span className="text-muted">Zeel Dharmendrakumar Parmar</span>
          </p>
          <p className="mt-1 text-xs">
            Built with React, Tailwind CSS &amp; FastAPI · TensorFlow models served locally
          </p>
        </div>
      </div>
    </footer>
  )
}
