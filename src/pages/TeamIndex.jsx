import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { api } from '@/lib/api'

/**
 * The studio roster.
 *
 * Two requests, not one: the heading and intro come from the Page row at
 * /about/team, and the people come from the roster endpoint. That split is
 * the Services precedent — promoting a collection out of a copy page leaves
 * the page owning its copy, so an editor still writes the introduction in
 * the same place as every other page.
 *
 * A person is a link only when they have a profile to read. The API decides
 * that from whether a bio has been written, so a full crew list is possible
 * without writing thirty profiles and no click lands on an empty page.
 */

const DEPARTMENT_TITLE =
  'text-[0.62rem] font-semibold tracking-[0.18em] text-accent uppercase'

function Portrait({ person }) {
  return (
    <span className="block aspect-[4/5] overflow-hidden rounded-[0.7rem] border border-white/[0.07] bg-surface">
      {person.photo ? (
        <img
          src={person.photo.src}
          alt={person.photo.alt ?? ''}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-smooth group-hover:scale-105"
        />
      ) : (
        // No portrait yet: initials rather than a broken frame or a stock
        // silhouette, which would read as a person nobody bothered to shoot.
        <span className="grid h-full w-full place-items-center text-[1.6rem] font-semibold text-dim">
          {person.name
            .split(' ')
            .slice(0, 2)
            .map((part) => part[0])
            .join('')}
        </span>
      )}
    </span>
  )
}

function Caption({ person }) {
  return (
    <span className="mt-4 block">
      <span className="block text-[1rem] font-semibold">{person.name}</span>
      <span className="mt-1 block text-[0.82rem] text-muted">{person.role}</span>
    </span>
  )
}

function Member({ person }) {
  // Not a link when there is nothing behind it. An <a> to a page with a
  // photo and a job title and no words is worse than no link at all.
  if (!person.has_profile) {
    return (
      <li>
        <span className="group block">
          <Portrait person={person} />
          <Caption person={person} />
        </span>
      </li>
    )
  }

  return (
    <li>
      <Link
        to={person.path}
        className="group block rounded-[0.7rem] text-ink no-underline transition-opacity duration-300 ease-smooth hover:opacity-90"
      >
        <Portrait person={person} />
        <span className="mt-4 block">
          <span className="block text-[1rem] font-semibold transition-colors duration-200 ease-smooth group-hover:text-accent">
            {person.name}
          </span>
          <span className="mt-1 block text-[0.82rem] text-muted">
            {person.role}
          </span>
        </span>
      </Link>
    </li>
  )
}

export default function TeamIndex() {
  const [state, setState] = useState({ status: 'loading', page: null, people: [] })

  useEffect(() => {
    const controller = new AbortController()

    Promise.all([
      api.get('/pages/?path=/about/team', { signal: controller.signal }),
      api.get('/people/', { signal: controller.signal }),
    ])
      .then(([page, people]) => setState({ status: 'ready', page, people }))
      .catch((error) => {
        if (error.name === 'AbortError') return
        setState({ status: 'error', page: null, people: [] })
      })

    return () => controller.abort()
  }, [])

  // Grouped in the order the API sent them, which is the same department
  // vocabulary and the same order a film's credit roll uses.
  const groups = []
  for (const person of state.people) {
    const last = groups[groups.length - 1]
    if (last && last.department === person.department) last.people.push(person)
    else
      groups.push({
        department: person.department,
        label: person.department_label,
        people: [person],
      })
  }

  return (
    <main
      id="main"
      className="mx-auto min-h-svh max-w-[1440px] px-4 pt-36 pb-24 sm:px-6 lg:px-10"
    >
      {state.status === 'loading' && (
        <p className="text-[0.78rem] tracking-[0.18em] text-dim uppercase">
          Loading&hellip;
        </p>
      )}

      {state.status === 'error' && (
        <p className="text-[0.9rem] text-error">
          The team could not be loaded. Please try again.
        </p>
      )}

      {state.status === 'ready' && (
        <>
          <h1 className="text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] font-bold tracking-[-0.035em]">
            {state.page?.title ?? 'The Team'}
          </h1>

          {state.page?.intro && (
            <p className="mt-6 max-w-[52ch] text-[clamp(1rem,1.5vw,1.15rem)] leading-[1.65] text-muted">
              {state.page.intro}
            </p>
          )}

          {groups.length === 0 && (
            <p className="mt-10 text-[0.95rem] text-muted">
              Nobody here yet.
            </p>
          )}

          {groups.map((group) => (
            // Tighter than a film grid on purpose: a roster is mostly
            // one-or-two-person departments, and at four columns each one
            // became a screen of its own with a single face in it.
            <section key={group.department} className="mt-12">
              <h2 className={DEPARTMENT_TITLE}>{group.label}</h2>
              <ul className="mt-5 grid list-none grid-cols-2 gap-x-6 gap-y-9 p-0 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
                {group.people.map((person) => (
                  <Member key={person.slug} person={person} />
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </main>
  )
}
