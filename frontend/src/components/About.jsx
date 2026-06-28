import { Bolt, Check } from './Icons'
import { RESEARCH_QUESTIONS } from '../data'

const pipeline = [
  ['01', 'Preprocess', 'Resize to 224² · normalise 0–1'],
  ['02', 'Augment', 'Flip · rotate · brightness · contrast'],
  ['03', 'Train', '3 CNNs · Adam · early stopping'],
  ['04', 'Evaluate', 'Accuracy · F1 · AUC · confusion matrix'],
  ['05', 'Explain', 'Grad-CAM · SHAP attributions'],
]

export default function About() {
  return (
    <section id="about" className="scroll-mt-20 border-t border-line/10 py-20">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-2">
          {/* research questions */}
          <div>
            <span className="eyebrow">
              <Bolt /> Research Questions
            </span>
            <h2 className="section-title mt-4">What this project asks</h2>
            <ul className="mt-8 space-y-4">
              {RESEARCH_QUESTIONS.map((q, i) => (
                <li key={i} className="flex gap-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-safety/10 font-mono text-sm font-bold text-accent">
                    {i + 1}
                  </span>
                  <p className="pt-1 text-body">{q}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* methodology pipeline */}
          <div>
            <span className="eyebrow">
              <Check /> Methodology
            </span>
            <h2 className="section-title mt-4">The workflow</h2>
            <div className="mt-8 space-y-3">
              {pipeline.map(([n, title, desc]) => (
                <div key={n} className="card flex items-center gap-4 p-4">
                  <span className="font-mono text-lg font-black text-accent">{n}</span>
                  <div className="h-8 w-px bg-line/10" />
                  <div>
                    <div className="font-semibold text-fg">{title}</div>
                    <div className="text-sm text-faint">{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
