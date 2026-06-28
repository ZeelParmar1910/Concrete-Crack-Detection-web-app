import { Layers, Chip, Gauge, Check } from './Icons'
import { MODELS } from '../data'

const accentMap = {
  safety: { text: 'text-accent', bg: 'bg-safety', soft: 'bg-safety/10', ring: 'ring-safety/30' },
  safe: { text: 'text-pos', bg: 'bg-safe', soft: 'bg-safe/10', ring: 'ring-safe/30' },
  concrete: { text: 'text-muted', bg: 'bg-concrete-400', soft: 'bg-fill/5', ring: 'ring-line/10' },
}

function Metric({ label, value }) {
  return (
    <div className="rounded-lg bg-fill/[0.04] px-3 py-2">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-faint">{label}</div>
      <div className="font-mono text-sm font-bold text-fg">{value}</div>
    </div>
  )
}

function ModelCard({ m }) {
  const a = accentMap[m.accent]
  return (
    <div className={`card relative p-6 ring-1 ${a.ring}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-fg">{m.name}</h3>
        <span className={`chip ${a.soft} ${a.text} border-transparent`}>{m.tag}</span>
      </div>

      <div className="mt-5 flex items-end gap-2">
        <span className={`font-mono text-4xl font-black ${a.text}`}>{m.accuracy}%</span>
        <span className="mb-1 text-xs text-faint">accuracy</span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <Metric label="F1" value={`${m.f1}%`} />
        <Metric label="Recall" value={`${m.recall}%`} />
        <Metric label="AUC" value={m.auc.toFixed(4)} />
        <Metric label="Params" value={m.params} />
        <Metric label="Infer." value={`${m.inference}ms`} />
        <Metric label="Train" value={m.train.replace(' min', 'm').replace(' s', 's')} />
      </div>

      <p className="mt-5 text-sm leading-relaxed text-muted">{m.blurb}</p>
    </div>
  )
}

const findings = [
  {
    icon: <Gauge />,
    title: 'Lighter can win',
    text: 'The 456K-param Custom CNN matches MobileNetV2 within 0.03% accuracy at 6.3× the speed.',
  },
  {
    icon: <Chip />,
    title: 'Depth ≠ performance',
    text: 'ResNet50 has 53× more parameters than the Custom CNN, yet the lowest accuracy of the three.',
  },
  {
    icon: <Check />,
    title: 'Trustworthy by design',
    text: 'Grad-CAM and SHAP both confirm the models attend to the crack itself, not the background.',
  },
]

export default function ModelStats() {
  return (
    <section id="models" className="scroll-mt-20 border-t border-line/10 py-20">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">
            <Layers /> Benchmark Results
          </span>
          <h2 className="section-title mt-4">Three models, one verdict</h2>
          <p className="mt-3 text-muted">
            All three architectures were trained under identical conditions and evaluated on a
            held-out test set of 6,000 images.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {MODELS.map((m) => (
            <ModelCard key={m.key} m={m} />
          ))}
        </div>

        {/* accuracy comparison bars */}
        <div className="card mt-6 p-6 sm:p-8">
          <h3 className="text-lg font-bold text-fg">Accuracy comparison</h3>
          <div className="mt-5 space-y-4">
            {MODELS.map((m) => {
              const a = accentMap[m.accent]
              const w = ((m.accuracy - 99) / 1) * 100
              return (
                <div key={m.key}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium text-body">{m.name}</span>
                    <span className="font-mono text-muted">{m.accuracy}%</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-fill/5">
                    <div className={`h-full rounded-full ${a.bg}`} style={{ width: `${w}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
          <p className="mt-4 text-xs text-faint">
            Bars scaled to the 99–100% range to make sub-percent differences visible.
          </p>
        </div>

        {/* key findings */}
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {findings.map((f) => (
            <div key={f.title} className="card p-6">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-safety/10 text-xl text-accent">
                {f.icon}
              </span>
              <h4 className="mt-4 font-bold text-fg">{f.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
