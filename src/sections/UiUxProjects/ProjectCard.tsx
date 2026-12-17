import type { UiUxProject } from './UiUxProjects'

type Props = {
  project: UiUxProject
  index: number
  active: boolean
  onActivate: (index: number, source: 'hover' | 'focus' | 'click') => void
}

export default function ProjectCard({ project, index, active, onActivate }: Props) {
  const { name, role, body, href, image, chips } = project

  return (
    <li
      className="uix-slide"
      data-active={active || undefined}
      aria-current={active ? 'true' : undefined}
    >
      {/* The whole card is the link. A blurred card is a preview: the first click opens it,
          and a click on the active card goes to the project page. */}
      <a
        className="uix-slide__inner"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${name}. My role: ${role}. ${body} Opens in a new tab`}
        onMouseEnter={() => onActivate(index, 'hover')}
        draggable={false}
        // Keyboard focus only: a finger landing on a card to swipe must not select it.
        onFocus={(e) => {
          if (e.currentTarget.matches(':focus-visible')) onActivate(index, 'focus')
        }}
        onClick={(e) => {
          if (!active) {
            e.preventDefault()
            onActivate(index, 'click')
          }
        }}
      >
        <span className="uix-card">
          <span className="uix-media" data-chip-tone={chips[0]?.tone}>
            {/* Full-bleed photo, cropped to the square with object-fit: cover (never stretched). */}
            <img
              className="uix-media__img"
              src={image.src}
              alt=""
              draggable={false}
              loading="lazy"
              decoding="async"
              style={{ objectPosition: image.objectPosition || 'center' }}
            />

            {/* One row across the top: first tag left, second right, same inset on every card. */}
            <span className="uix-chips">
              {chips.map((chip) => (
                <span key={chip.text} className="uix-chip" data-tone={chip.tone}>
                  <span className="uix-chip__dot" style={{ background: chip.dot }} />
                  <span className="uix-chip__text">{chip.text}</span>
                </span>
              ))}
            </span>
          </span>

          <span className="uix-collapse" aria-hidden="true">
            <span className="uix-collapse__inner">
              <span className="uix-title">{name}</span>
            </span>
          </span>
        </span>

        <span className="uix-collapse" aria-hidden="true">
          <span className="uix-collapse__inner">
            <span className="uix-note">
              <span className="uix-note__label">My role · {role}</span>
              <span className="uix-note__body">{body}</span>
            </span>
          </span>
        </span>
      </a>
    </li>
  )
}
