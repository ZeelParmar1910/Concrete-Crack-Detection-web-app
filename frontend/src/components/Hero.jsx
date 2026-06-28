import { Bolt, Eye, Arrow, Layers } from './Icons'

const stats = [
  ['99.93%', 'Best accuracy'],
  ['40,000', 'Training images'],
  ['3', 'CNN models'],
  ['20 ms', 'Fastest inference'],
]

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden bg-concrete-texture pt-28 sm:pt-32">
      <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(70%_60%_at_50%_0%,#000,transparent)]" />
      <div className="container-x relative pb-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow animate-fadeup">
            <Bolt /> Pattern Recognition · SS26
          </span>

          <h1 className="mt-6 animate-fadeup text-4xl font-black leading-[1.05] tracking-tight text-fg sm:text-6xl">
            Detect concrete cracks
            <br />
            with <span className="text-gradient">explainable AI</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl animate-fadeup text-base leading-relaxed text-muted sm:text-lg">
            A deep-learning system that classifies concrete surface images as{' '}
            <span className="font-semibold text-neg">Cracked</span> or{' '}
            <span className="font-semibold text-pos">Intact</span> in milliseconds —
            benchmarking a custom CNN against MobileNetV2 and ResNet50, with Grad-CAM
            heatmaps that show exactly where the model is looking.
          </p>

          <div className="mt-8 flex animate-fadeup flex-col items-center justify-center gap-3 sm:flex-row">
            <a href="#demo" className="btn-primary w-full sm:w-auto">
              <Eye /> Try the live demo
            </a>
            {/* <a href="#models" className="btn-ghost w-full sm:w-auto">
              <Layers /> View model results <Arrow />
            </a> */}
          </div>
        </div>

        <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {stats.map(([value, label], i) => (
            <div
              key={label}
              className="card animate-fadeup p-5 text-center"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="font-mono text-2xl font-bold text-accent sm:text-3xl">{value}</div>
              <div className="mt-1 text-xs font-medium uppercase tracking-wider text-faint">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
