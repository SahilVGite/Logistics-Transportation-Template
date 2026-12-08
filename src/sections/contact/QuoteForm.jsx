import { ArrowLeft, ArrowLeftRight, ArrowRight, Check, Loader2, Plane, Ship, Sparkles, TrainFront, Truck } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { hubs } from '../../data/site'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap'

const STEPS = ['Mode', 'Route', 'Cargo', 'Contact']

const MODES = [
  { id: 'ocean', label: 'Ocean', note: 'FCL · LCL', icon: Ship },
  { id: 'air', label: 'Air', note: 'Express · Standard', icon: Plane },
  { id: 'road', label: 'Road', note: 'FTL · LTL', icon: Truck },
  { id: 'rail', label: 'Rail', note: 'Asia ↔ Europe', icon: TrainFront },
  { id: 'unsure', label: 'Not sure', note: 'Advise me', icon: Sparkles },
]

const CARGO = ['General cargo', 'Temperature-controlled', 'Dangerous goods', 'Oversized / heavy-lift']
const INCOTERMS = ['Not sure', 'EXW', 'FCA', 'FOB', 'CIF', 'DAP', 'DDP']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const EMPTY = {
  mode: '',
  origin: '',
  destination: '',
  date: '',
  cargo: CARGO[0],
  weight: '',
  units: '1',
  incoterm: INCOTERMS[0],
  name: '',
  company: '',
  email: '',
  phone: '',
  message: '',
  consent: false,
}

function validate(step, d) {
  const e = {}
  if (step === 0 && !d.mode) e.mode = 'Choose a mode, or pick “Not sure”.'
  if (step === 1) {
    if (d.origin.trim().length < 2) e.origin = 'Where is the cargo now?'
    if (d.destination.trim().length < 2) e.destination = 'Where does it need to go?'
    else if (d.destination.trim().toLowerCase() === d.origin.trim().toLowerCase()) e.destination = 'Destination must differ from origin.'
  }
  if (step === 2) {
    if (!(Number(d.weight) > 0)) e.weight = 'Enter an approximate weight in kg.'
    if (!(Number(d.units) >= 1)) e.units = 'At least one unit.'
  }
  if (step === 3) {
    if (d.name.trim().length < 2) e.name = 'Please tell us your name.'
    if (!EMAIL.test(d.email.trim())) e.email = 'Enter a valid email address.'
    if (!d.consent) e.consent = 'Please accept so we can reply.'
  }
  return e
}

const inputClass = (error) =>
  `h-13 w-full rounded-xl border bg-white/[0.04] px-4 outline-none transition-colors placeholder:text-bone-50/30 focus:border-signal-500 focus:bg-white/[0.07] ${
    error ? 'border-signal-500/70' : 'border-white/10 hover:border-white/25'
  }`

function Field({ id, label, error, optional, className = '', children }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label-mono flex justify-between text-bone-50/55">
        {label}
        {optional && <span className="text-bone-50/30">Optional</span>}
      </label>
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-signal-400">
          {error}
        </p>
      )}
    </div>
  )
}

/** Four-step quote request (mode → route → cargo → contact) with per-step validation. Demo only: nothing is sent. */
export default function QuoteForm() {
  const root = useRef(null)
  const uid = useId()
  const [step, setStep] = useState(0)
  const [data, setData] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [reference, setReference] = useState('')
  const dir = useRef(1)
  const interacted = useRef(false)

  const fid = (name) => `${uid}-${name}`
  const aria = (name) => ({ 'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? `${fid(name)}-error` : undefined })

  const update = (name) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setData((d) => ({ ...d, [name]: value }))
    if (errors[name])
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
  }

  // Slide each new step in from the direction of travel and move focus into it.
  useGSAP(
    () => {
      if (!interacted.current || status === 'sending') return
      const panel = root.current.querySelector('[data-panel]')
      if (!prefersReducedMotion()) gsap.from(panel, { x: dir.current * 48, autoAlpha: 0, duration: 0.7, ease: 'expo' })
      panel.querySelector('input:not([type=hidden]), textarea, select, button')?.focus({ preventScroll: true })
    },
    { scope: root, dependencies: [step, status] },
  )

  const shake = () => {
    if (prefersReducedMotion()) return
    gsap.fromTo(root.current, { x: -10 }, { x: 0, duration: 0.7, ease: 'elastic.out(1, 0.3)' })
  }

  const goTo = (to) => {
    dir.current = to > step ? 1 : -1
    interacted.current = true
    setStep(to)
  }

  const submit = (e) => {
    e.preventDefault()
    const found = validate(step, data)
    setErrors(found)
    if (Object.keys(found).length) {
      shake()
      root.current.querySelector(`#${CSS.escape(fid(Object.keys(found)[0]))}`)?.focus()
      return
    }
    if (step < STEPS.length - 1) return goTo(step + 1)
    setStatus('sending')
    setTimeout(() => {
      interacted.current = true
      dir.current = 1
      setReference(`Q-${Math.floor(100000 + Math.random() * 900000)}`)
      setStatus('sent')
    }, 1400)
  }

  const reset = () => {
    interacted.current = true
    dir.current = -1
    setData(EMPTY)
    setErrors({})
    setStatus('idle')
    setStep(0)
  }

  const swap = (e) => {
    gsap.fromTo(e.currentTarget.firstChild, { rotate: 0 }, { rotate: 180, duration: 0.6, ease: 'expo' })
    setData((d) => ({ ...d, origin: d.destination, destination: d.origin }))
  }

  const mode = MODES.find((m) => m.id === data.mode)
  const at = step / (STEPS.length - 1)

  return (
    <div ref={root} className="relative rounded-[2rem] border border-white/10 bg-ink-900/90 p-6 backdrop-blur-xl sm:p-9">
      <datalist id={fid('places')}>
        {hubs.map((h) => (
          <option key={h.id} value={`${h.city}, ${h.country}`} />
        ))}
      </datalist>

      {/* Progress: step labels with a truck that drives to the current step */}
      {status !== 'sent' && (
        <div className="mb-10">
          <ol className="flex justify-between">
            {STEPS.map((label, i) => (
              <li key={label} className={i === STEPS.length - 1 ? 'text-right' : i > 0 ? 'text-center' : ''}>
                <button
                  type="button"
                  disabled={i >= step}
                  onClick={() => goTo(i)}
                  aria-current={i === step ? 'step' : undefined}
                  className="group disabled:cursor-default"
                >
                  <span className={`label-mono block ${i <= step ? 'text-signal-400' : 'text-bone-50/30'}`}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`mt-1 block text-sm transition-colors ${
                      i === step ? 'text-bone-50' : i < step ? 'text-bone-50/65 group-hover:text-bone-50' : 'text-bone-50/30'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="relative mt-5 h-0.5 rounded-full bg-white/10" aria-hidden="true">
            <span
              className="absolute inset-y-0 left-0 rounded-full bg-signal-500 transition-[width] duration-700 ease-[var(--ease-out-expo)]"
              style={{ width: `${at * 100}%` }}
            />
            <span
              className="absolute top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-signal-500 text-ink-950 shadow-[0_0_0_5px_var(--color-ink-900)] transition-[left] duration-700 ease-[var(--ease-out-expo)]"
              style={{ left: `calc(${at * 100}% - ${at * 2}rem)` }}
            >
              <Truck className="size-4" />
            </span>
          </div>
        </div>
      )}

      {status === 'sent' ? (
        <div data-panel className="py-4" role="status">
          <span className="grid size-16 place-items-center rounded-full bg-go-400 text-ink-950">
            <Check className="size-7" strokeWidth={2.5} />
          </span>
          <h3 className="h-display mt-8 text-[clamp(1.8rem,1rem+2vw,2.8rem)] lg:text-[2.8rem] leading-none">Request received.</h3>
          <p className="mt-4 max-w-md text-bone-50/65">
            Reference <span className="font-mono text-bone-50">{reference}</span>. A {mode?.id === 'unsure' ? 'freight' : mode?.label.toLowerCase()}{' '}
            specialist will reply to <span className="text-bone-50">{data.email}</span> within one business hour.
          </p>
          <dl className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-3">
            {[
              ['Route', `${data.origin.split(',')[0]} → ${data.destination.split(',')[0]}`],
              ['Cargo', `${Number(data.weight).toLocaleString('en-US')} kg × ${data.units}`],
              ['Mode', mode?.label],
            ].map(([k, v]) => (
              <div key={k} className="bg-ink-900 p-4">
                <dt className="label-mono text-bone-50/45">{k}</dt>
                <dd className="mt-1.5 text-sm">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button type="button" onClick={reset} className="rounded-full border border-white/20 px-5 py-3 text-sm transition-colors hover:border-bone-50/60">
              Start another quote
            </button>
            <p className="text-sm text-bone-50/40">Demo form: nothing was sent.</p>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <div data-panel key={step}>
            {step === 0 && (
              <fieldset>
                <legend className="h-display-narrow text-[clamp(1.5rem,1rem+1vw,2rem)] lg:text-[1.9rem]">How should it travel?</legend>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3" role="radiogroup" {...aria('mode')}>
                  {MODES.map((m, i) => {
                    const on = data.mode === m.id
                    return (
                      <label
                        key={m.id}
                        className={`relative flex cursor-pointer flex-col justify-between gap-7 rounded-2xl border p-4 transition-colors duration-300 has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-signal-500 ${
                          on ? 'border-signal-500 bg-signal-500/10' : 'border-white/10 hover:border-white/30'
                        }`}
                      >
                        <input
                          id={i === 0 ? fid('mode') : undefined}
                          type="radio"
                          name="mode"
                          value={m.id}
                          checked={on}
                          onChange={update('mode')}
                          className="sr-only"
                        />
                        <span className="flex items-center justify-between">
                          <m.icon className={`size-5 ${on ? 'text-signal-400' : 'text-bone-50/80'}`} />
                          <span
                            className={`grid size-5 place-items-center rounded-full border transition-colors ${
                              on ? 'border-signal-500 bg-signal-500 text-ink-950' : 'border-white/25'
                            }`}
                          >
                            {on && <Check className="size-3" strokeWidth={3} />}
                          </span>
                        </span>
                        <span>
                          <span className="block font-medium">{m.label}</span>
                          <span className="text-sm text-bone-50/50">{m.note}</span>
                        </span>
                      </label>
                    )
                  })}
                </div>
                {errors.mode && (
                  <p id={`${fid('mode')}-error`} className="mt-3 text-sm text-signal-400">
                    {errors.mode}
                  </p>
                )}
              </fieldset>
            )}

            {step === 1 && (
              <fieldset>
                <legend className="h-display-narrow text-[clamp(1.5rem,1rem+1vw,2rem)] lg:text-[1.9rem]">Where to, and when?</legend>
                <div className="mt-6 grid items-start gap-4 sm:grid-cols-[1fr_auto_1fr]">
                  <Field id={fid('origin')} label="Origin" error={errors.origin}>
                    <input
                      id={fid('origin')}
                      list={fid('places')}
                      value={data.origin}
                      onChange={update('origin')}
                      placeholder="City or port"
                      autoComplete="off"
                      className={inputClass(errors.origin)}
                      {...aria('origin')}
                    />
                  </Field>
                  <button
                    type="button"
                    onClick={swap}
                    aria-label="Swap origin and destination"
                    className="grid size-11 place-items-center justify-self-center rounded-full border border-white/15 transition-colors hover:border-signal-500 hover:text-signal-400 sm:mt-7"
                  >
                    <ArrowLeftRight className="size-4" />
                  </button>
                  <Field id={fid('destination')} label="Destination" error={errors.destination}>
                    <input
                      id={fid('destination')}
                      list={fid('places')}
                      value={data.destination}
                      onChange={update('destination')}
                      placeholder="City or port"
                      autoComplete="off"
                      className={inputClass(errors.destination)}
                      {...aria('destination')}
                    />
                  </Field>
                </div>
                <Field id={fid('date')} label="Cargo ready" optional className="mt-4 sm:max-w-xs">
                  <input
                    id={fid('date')}
                    type="date"
                    value={data.date}
                    onChange={update('date')}
                    className={`${inputClass()} [color-scheme:dark]`}
                  />
                </Field>
              </fieldset>
            )}

            {step === 2 && (
              <fieldset>
                <legend className="h-display-narrow text-[clamp(1.5rem,1rem+1vw,2rem)] lg:text-[1.9rem]">What are we moving?</legend>
                <div className="mt-6 flex flex-wrap gap-2" role="radiogroup" aria-label="Cargo type">
                  {CARGO.map((c) => (
                    <label
                      key={c}
                      className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-signal-500 ${
                        data.cargo === c ? 'border-signal-500 bg-signal-500 text-ink-950' : 'border-white/15 hover:border-white/40'
                      }`}
                    >
                      <input type="radio" name="cargo" value={c} checked={data.cargo === c} onChange={update('cargo')} className="sr-only" />
                      {c}
                    </label>
                  ))}
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <Field id={fid('weight')} label="Total weight (kg)" error={errors.weight}>
                    <input
                      id={fid('weight')}
                      type="number"
                      inputMode="decimal"
                      min="0"
                      value={data.weight}
                      onChange={update('weight')}
                      placeholder="e.g. 12000"
                      className={inputClass(errors.weight)}
                      {...aria('weight')}
                    />
                  </Field>
                  <Field id={fid('units')} label="Units / pallets" error={errors.units}>
                    <input
                      id={fid('units')}
                      type="number"
                      inputMode="numeric"
                      min="1"
                      value={data.units}
                      onChange={update('units')}
                      className={inputClass(errors.units)}
                      {...aria('units')}
                    />
                  </Field>
                  <Field id={fid('incoterm')} label="Incoterm">
                    <select id={fid('incoterm')} value={data.incoterm} onChange={update('incoterm')} className={`${inputClass()} [color-scheme:dark]`}>
                      {INCOTERMS.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </Field>
                </div>
              </fieldset>
            )}

            {step === 3 && (
              <fieldset>
                <legend className="h-display-narrow text-[clamp(1.5rem,1rem+1vw,2rem)] lg:text-[1.9rem]">Where should we reply?</legend>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <Field id={fid('name')} label="Full name" error={errors.name}>
                    <input id={fid('name')} value={data.name} onChange={update('name')} autoComplete="name" className={inputClass(errors.name)} {...aria('name')} />
                  </Field>
                  <Field id={fid('company')} label="Company" optional>
                    <input id={fid('company')} value={data.company} onChange={update('company')} autoComplete="organization" className={inputClass()} />
                  </Field>
                  <Field id={fid('email')} label="Work email" error={errors.email}>
                    <input
                      id={fid('email')}
                      type="email"
                      value={data.email}
                      onChange={update('email')}
                      autoComplete="email"
                      className={inputClass(errors.email)}
                      {...aria('email')}
                    />
                  </Field>
                  <Field id={fid('phone')} label="Phone" optional>
                    <input id={fid('phone')} type="tel" value={data.phone} onChange={update('phone')} autoComplete="tel" className={inputClass()} />
                  </Field>
                  <Field id={fid('message')} label="Anything else?" optional className="sm:col-span-2">
                    <textarea
                      id={fid('message')}
                      rows={3}
                      value={data.message}
                      onChange={update('message')}
                      placeholder="Special handling, deadlines, recurring volumes…"
                      className={`${inputClass()} h-auto resize-none py-3`}
                    />
                  </Field>
                </div>
                <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm text-bone-50/65">
                  <input
                    id={fid('consent')}
                    type="checkbox"
                    checked={data.consent}
                    onChange={update('consent')}
                    className="mt-0.5 size-4 shrink-0 accent-signal-500"
                    {...aria('consent')}
                  />
                  I agree that Northvane may contact me about this request.
                </label>
                {errors.consent && (
                  <p id={`${fid('consent')}-error`} className="mt-2 text-sm text-signal-400">
                    {errors.consent}
                  </p>
                )}
              </fieldset>
            )}
          </div>

          <div className="mt-10 flex items-center justify-between gap-4 border-t border-white/10 pt-6">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => goTo(step - 1)}
                className="flex items-center gap-2 rounded-full px-1 py-2 text-sm text-bone-50/70 transition-colors hover:text-bone-50"
              >
                <ArrowLeft className="size-4" /> Back
              </button>
            ) : (
              <p className="label-mono text-bone-50/40">Takes about 60 seconds</p>
            )}
            <button
              type="submit"
              disabled={status === 'sending'}
              className="group flex h-13 items-center gap-3 rounded-full bg-signal-500 pr-2 pl-6 font-medium text-ink-950 transition-colors hover:bg-signal-400 disabled:opacity-70"
            >
              {status === 'sending' ? 'Sending…' : step === STEPS.length - 1 ? 'Request quote' : 'Continue'}
              <span className="grid size-9 place-items-center rounded-full bg-ink-950 text-bone-50 transition-transform duration-500 group-hover:translate-x-0.5">
                {status === 'sending' ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
