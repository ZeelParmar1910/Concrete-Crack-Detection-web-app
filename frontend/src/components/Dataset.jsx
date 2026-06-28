import { Data, Arrow } from './Icons'
import { DATASET, KAGGLE_URL, SAMPLES } from '../data'

const facts = [
  ['40,000', 'Total images'],
  ['20,000', 'Per class'],
  ['2', 'Classes'],
  ['224²', 'Input pixels'],
]

export default function Dataset() {
  return (
    <section id="dataset" className="scroll-mt-20 border-t border-line/10 py-20">
      <div className="container-x">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* left: text + facts */}
          <div>
            <span className="eyebrow">
              <Data /> The Dataset
            </span>
            <h2 className="section-title mt-4">{DATASET.name}</h2>
            <p className="mt-3 max-w-lg text-muted">
              A perfectly balanced public benchmark of real concrete surface photographs,
              split 70/15/15 with stratified sampling so the 1:1 crack-to-intact ratio is
              preserved across training, validation, and test sets.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {facts.map(([value, label]) => (
                <div key={label} className="card p-4 text-center">
                  <div className="font-mono text-2xl font-bold text-accent">{value}</div>
                  <div className="mt-1 text-[11px] uppercase tracking-wider text-faint">{label}</div>
                </div>
              ))}
            </div>

            <a href={KAGGLE_URL} target="_blank" rel="noreferrer" className="btn-ghost mt-8">
              View on Kaggle <Arrow />
            </a>
          </div>

          {/* right: balanced distribution viz + samples */}
          <div className="card p-6 sm:p-8">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-faint">Class distribution</h3>
            <div className="mt-4 space-y-4">
              <div>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium text-neg">Crack (Positive)</span>
                  <span className="font-mono text-muted">20,000 · 50%</span>
                </div>
                <div className="h-4 overflow-hidden rounded-full bg-fill/5">
                  <div className="h-full w-1/2 rounded-full bg-crack" />
                </div>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium text-pos">No Crack (Negative)</span>
                  <span className="font-mono text-muted">20,000 · 50%</span>
                </div>
                <div className="h-4 overflow-hidden rounded-full bg-fill/5">
                  <div className="h-full w-1/2 rounded-full bg-safe" />
                </div>
              </div>
            </div>

            <h3 className="mt-8 text-sm font-semibold uppercase tracking-wider text-faint">Sample images</h3>
            <div className="mt-4 grid grid-cols-4 gap-3">
              {SAMPLES.map((s) => (
                <div key={s.src} className="relative overflow-hidden rounded-xl ring-1 ring-line/10">
                  <img src={s.src} alt={s.label} className="aspect-square w-full object-cover" />
                  <span
                    className={`absolute inset-x-0 bottom-0 py-0.5 text-center text-[10px] font-semibold ${
                      s.label === 'Crack' ? 'bg-crack/80 text-white' : 'bg-safe/80 text-ink'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              ))}
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line/10 pt-6 text-sm">
              <div className="flex justify-between">
                <dt className="text-faint">Source</dt>
                <dd className="text-body">Kaggle</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-faint">Split</dt>
                <dd className="font-mono text-body">{DATASET.split}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-faint">Format</dt>
                <dd className="text-body">JPEG RGB</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-faint">Balance</dt>
                <dd className="text-body">1 : 1</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
