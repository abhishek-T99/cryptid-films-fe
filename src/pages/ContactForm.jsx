import { useEffect, useState } from 'react'

import { api } from '@/lib/api'

/**
 * The only write surface on the site.
 *
 * Three things the backend requires, and why each is here:
 *
 *   submission_token  minted by GET /api/contact/desks/, which is `no-store`.
 *                     It carries its issue time, so the server can tell a
 *                     human apart from a script that completes the form
 *                     instantly. Fetched on mount, which is also when the
 *                     user starts reading.
 *   website           a honeypot. Hidden from people, irresistible to bots.
 *                     A filled one is accepted with 201 and filed as spam —
 *                     a 400 would tell the bot which field to leave blank.
 *   X-CSRFToken       added automatically by src/lib/api.js from the cookie
 *                     that /api/navigation/ seeds.
 */

const FIELD =
  'mt-2 w-full rounded-[0.6rem] border border-white/[0.09] bg-white/[0.03] px-4 py-3 text-[0.9rem] text-ink outline-none transition-colors duration-200 focus:border-accent/60'
const LABEL = 'block text-[0.7rem] font-semibold tracking-[0.16em] text-dim uppercase'

const DESK_FIELDS = {
  enquiry: [
    { name: 'project_type', label: 'Project type' },
    { name: 'budget_range', label: 'Budget range' },
    { name: 'timeline', label: 'Timeline' },
  ],
  press: [
    { name: 'outlet', label: 'Outlet' },
    {
      name: 'request_type',
      label: 'Request',
      options: [
        ['', 'Select…'],
        ['interview', 'Interview'],
        ['screener', 'Screener'],
      ],
    },
  ],
}

export default function ContactForm({ desk }) {
  const [token, setToken] = useState('')
  const [deskInfo, setDeskInfo] = useState(null)
  const [values, setValues] = useState({ consent: false, website: '' })
  const [state, setState] = useState({ status: 'idle', errors: null })

  useEffect(() => {
    const controller = new AbortController()

    api
      .get('/contact/desks/', { signal: controller.signal })
      .then((payload) => {
        setToken(payload.submission_token)
        setDeskInfo(payload.desks.find((d) => d.id === desk) ?? null)
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ status: 'error', errors: null })
      })

    return () => controller.abort()
  }, [desk])

  const set = (name) => (event) =>
    setValues((previous) => ({
      ...previous,
      [name]:
        event.target.type === 'checkbox'
          ? event.target.checked
          : event.target.value,
    }))

  const onSubmit = async (event) => {
    event.preventDefault()
    setState({ status: 'sending', errors: null })

    try {
      await api.post(`/contact/${desk}/`, { ...values, submission_token: token })
      setState({ status: 'sent', errors: null })
    } catch (error) {
      if (error.status === 429) {
        setState({ status: 'throttled', errors: null })
        return
      }
      setState({ status: 'failed', errors: error.data?.errors ?? null })
    }
  }

  if (state.status === 'sent') {
    return (
      <main id="main" className="mx-auto min-h-svh max-w-[70ch] px-4 pt-36 pb-24 sm:px-6">
        <h1 className="text-[clamp(1.75rem,4vw,2.75rem)] leading-tight font-bold tracking-[-0.03em]">
          Thank you — message received.
        </h1>
        <p className="mt-6 text-[1rem] leading-[1.7] text-muted">
          We read everything that arrives here and will come back to you at the
          address you gave us.
        </p>
      </main>
    )
  }

  return (
    <main id="main" className="mx-auto min-h-svh max-w-[70ch] px-4 pt-36 pb-24 sm:px-6">
      <h1 className="text-[clamp(2rem,5vw,3.25rem)] leading-[1.05] font-bold tracking-[-0.035em]">
        {deskInfo?.title ?? 'Get in touch'}
      </h1>
      {deskInfo?.description && (
        <p className="mt-5 text-[1rem] leading-[1.7] text-muted">
          {deskInfo.description}
        </p>
      )}

      {state.status === 'throttled' && (
        <p className="mt-8 rounded-[0.6rem] border border-warn/40 bg-warn/[0.08] px-4 py-3 text-[0.88rem] text-warn">
          That is a few messages in a short time. Please try again a little later.
        </p>
      )}

      {state.status === 'failed' && (
        <p className="mt-8 rounded-[0.6rem] border border-error/40 bg-error/[0.08] px-4 py-3 text-[0.88rem] text-error">
          Something in the form needs attention. Please check the fields below.
        </p>
      )}

      <form onSubmit={onSubmit} className="mt-10 flex flex-col gap-6">
        <div>
          <label className={LABEL} htmlFor="name">Your name</label>
          <input id="name" required className={FIELD} onChange={set('name')} />
        </div>

        <div>
          <label className={LABEL} htmlFor="email">Email</label>
          <input id="email" type="email" required className={FIELD} onChange={set('email')} />
        </div>

        <div>
          <label className={LABEL} htmlFor="organisation">Organisation</label>
          <input id="organisation" className={FIELD} onChange={set('organisation')} />
        </div>

        {(DESK_FIELDS[desk] ?? []).map((field) => (
          <div key={field.name}>
            <label className={LABEL} htmlFor={field.name}>{field.label}</label>
            {field.options ? (
              <select id={field.name} className={FIELD} onChange={set(field.name)}>
                {field.options.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            ) : (
              <input id={field.name} className={FIELD} onChange={set(field.name)} />
            )}
          </div>
        ))}

        <div>
          <label className={LABEL} htmlFor="message">Message</label>
          <textarea id="message" required rows={6} className={FIELD} onChange={set('message')} />
        </div>

        {/* Honeypot. Hidden from people, not from bots. aria-hidden and
            tabIndex keep it out of the keyboard and screen-reader path. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="website">Website</label>
          <input id="website" tabIndex={-1} autoComplete="off" onChange={set('website')} />
        </div>

        <label className="flex items-start gap-3 text-[0.85rem] leading-[1.6] text-muted">
          <input
            type="checkbox"
            required
            className="mt-1 accent-[color:var(--color-accent)]"
            onChange={set('consent')}
          />
          <span>
            You may store these details and contact me about this enquiry.
          </span>
        </label>

        <button
          type="submit"
          disabled={state.status === 'sending' || !token}
          className="mt-2 inline-flex w-fit items-center gap-2 rounded-full border border-accent bg-accent px-[1.6rem] py-[0.85rem] text-[0.78rem] font-semibold tracking-[0.07em] text-accent-ink uppercase transition-shadow duration-300 ease-smooth hover:shadow-[0_14px_36px_-10px_rgb(200_162_74_/_0.65)] disabled:opacity-50"
        >
          {state.status === 'sending' ? 'Sending…' : 'Send message'}
        </button>
      </form>
    </main>
  )
}
