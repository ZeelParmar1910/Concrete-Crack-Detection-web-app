import { useCallback, useRef, useState } from 'react'
import { Upload, Bolt, Check, Cross, Eye } from './Icons'
import { SAMPLES } from '../data'

const API = import.meta.env.VITE_API_URL || ''

export default function Demo() {
  const [preview, setPreview] = useState(null)
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef(null)

  const reset = () => {
    setResult(null)
    setError(null)
  }

  const loadFile = (f) => {
    if (!f || !f.type.startsWith('image/')) {
      setError('Please choose an image file (JPG or PNG).')
      return
    }
    reset()
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    loadFile(e.dataTransfer.files?.[0])
  }, [])

  const useSample = async (src) => {
    reset()
    setPreview(src)
    const blob = await fetch(src).then((r) => r.blob())
    setFile(new File([blob], 'sample.jpg', { type: blob.type || 'image/jpeg' }))
  }

  const analyze = async () => {
    if (!file) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch(`${API}/api/predict`, { method: 'POST', body: fd })
      if (!res.ok) throw new Error(`Server returned ${res.status}`)
      setResult(await res.json())
    } catch (e) {
      setError(
        'Could not reach the model server. Make sure the FastAPI backend is running on port 8000 (see README).',
      )
    } finally {
      setLoading(false)
    }
  }

  const isCrack = result?.headline?.is_crack

  return (
    <section id="demo" className="relative scroll-mt-20 py-20">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">
            <Eye /> Live Inference
          </span>
          <h2 className="section-title mt-4">Upload a concrete surface image</h2>
          <p className="mt-3 text-muted">
            The image is classified by both the Custom CNN and MobileNetV2, with a
            Grad-CAM heatmap revealing the regions that drove the prediction.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* ── Left: input ─────────────────────────────── */}
          <div className="card p-5 sm:p-7">
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              onClick={() => inputRef.current?.click()}
              className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
                dragging ? 'border-safety bg-safety/5' : 'border-line/15 hover:border-safety/50 hover:bg-fill/[0.03]'
              }`}
            >
              {preview ? (
                <img
                  src={preview}
                  alt="preview"
                  className="mb-4 h-44 w-44 rounded-xl object-cover shadow-panel ring-1 ring-line/10"
                />
              ) : (
                <span className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-safety/10 text-3xl text-accent transition group-hover:scale-105">
                  <Upload />
                </span>
              )}
              <p className="font-semibold text-fg">
                {preview ? 'Choose a different image' : 'Drag & drop or click to upload'}
              </p>
              <p className="mt-1 text-xs text-faint">JPG or PNG · concrete surface</p>
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => loadFile(e.target.files?.[0])}
              />
            </div>

            {/* sample images */}
            <div className="mt-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-faint">Or try a sample</p>
              <div className="grid grid-cols-4 gap-3">
                {SAMPLES.map((s) => (
                  <button
                    key={s.src}
                    onClick={() => useSample(s.src)}
                    className="group relative overflow-hidden rounded-xl ring-1 ring-line/10 transition hover:ring-safety"
                    title={s.label}
                  >
                    <img
                      src={s.src}
                      alt={s.label}
                      className="aspect-square w-full object-cover transition group-hover:scale-110"
                    />
                    <span
                      className={`absolute inset-x-0 bottom-0 py-0.5 text-center text-[10px] font-semibold ${
                        s.label === 'Crack' ? 'bg-crack/80 text-white' : 'bg-safe/80 text-ink'
                      }`}
                    >
                      {s.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={analyze}
              disabled={!file || loading}
              className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink/40 border-t-ink" />
                  Analyzing…
                </>
              ) : (
                <>
                  <Bolt /> Analyze image
                </>
              )}
            </button>
          </div>

          {/* ── Right: result ───────────────────────────── */}
          <div className="card flex flex-col p-5 sm:p-7">
            {!result && !error && !loading && (
              <div className="flex flex-1 flex-col items-center justify-center py-12 text-center text-faint">
                <span className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-fill/5 text-3xl">
                  <Eye />
                </span>
                <p className="max-w-xs text-sm">
                  Your prediction, confidence scores, and Grad-CAM heatmap will appear here.
                </p>
              </div>
            )}

            {loading && (
              <div className="flex flex-1 animate-pulse flex-col items-center justify-center py-12 text-faint">
                <div className="h-32 w-32 rounded-xl bg-fill/5" />
                <div className="mt-4 h-4 w-40 rounded bg-fill/5" />
                <div className="mt-2 h-3 w-28 rounded bg-fill/5" />
              </div>
            )}

            {error && (
              <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-crack/10 text-2xl text-neg">
                  <Cross />
                </span>
                <p className="max-w-sm text-sm text-muted">{error}</p>
              </div>
            )}

            {result && (
              <div className="flex flex-1 flex-col">
                {/* headline verdict */}
                <div
                  className={`flex items-center gap-4 rounded-2xl p-5 ${
                    isCrack ? 'bg-crack/10 ring-1 ring-crack/30' : 'bg-safe/10 ring-1 ring-safe/30'
                  }`}
                >
                  <span
                    className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-2xl ${
                      isCrack ? 'bg-crack text-white' : 'bg-safe text-ink'
                    }`}
                  >
                    {isCrack ? <Cross /> : <Check />}
                  </span>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-faint">Verdict</div>
                    <div className={`text-2xl font-extrabold ${isCrack ? 'text-neg' : 'text-pos'}`}>
                      {result.headline.label}
                    </div>
                    <div className="text-sm text-muted">
                      {result.headline.confidence}% confidence · {result.headline.model}
                    </div>
                  </div>
                </div>

                {/* grad-cam */}
                {result.gradcam && (
                  <div className="mt-5 flex items-center gap-4">
                    <img
                      src={result.gradcam}
                      alt="Grad-CAM"
                      className="h-28 w-28 rounded-xl object-cover ring-1 ring-line/10"
                    />
                    <div className="text-sm text-muted">
                      <div className="font-semibold text-fg">Grad-CAM heatmap</div>
                      <p className="mt-1 text-xs leading-relaxed text-faint">
                        Warm regions show where {result.gradcam_model} focused. For cracks, the
                        heat should trace the crack line.
                      </p>
                    </div>
                  </div>
                )}

                {/* per-model breakdown */}
                <div className="mt-5 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-faint">
                    Per-model probability (Crack)
                  </p>
                  {result.results.map((r) => (
                    <div key={r.key}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="font-medium text-body">{r.model}</span>
                        <span className="font-mono text-muted">{r.prob_crack}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-fill/5">
                        <div
                          className={`h-full rounded-full ${r.prob_crack >= 50 ? 'bg-crack' : 'bg-safe'}`}
                          style={{ width: `${r.prob_crack}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
