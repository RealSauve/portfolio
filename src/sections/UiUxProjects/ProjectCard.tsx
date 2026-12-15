import type { UiUxProject } from './UiUxProjects'

type Props = {
  project: UiUxProject
}

export default function ProjectCard({ project }: Props) {
  const { name, subtitle, intro, href, image } = project

  return (
    <li className="uiux-card">
      <a
        className="uiux-card__link"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${name}, opens in a new tab`}
      >
        <div className="uiux-card__thumb">
          <img
            src={image.thumb}
            alt={image.alt}
            width={1600}
            height={900}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: image.objectPosition || 'center' }}
          />
        </div>

        <div className="uiux-card__titleRow">
          <h3 className="uiux-card__title">{name}</h3>
          <span className="uiux-card__arrow" aria-hidden="true">
            ↗
          </span>
        </div>

        <p className="uiux-card__tag">{subtitle}</p>
        <p className="uiux-card__intro">{intro}</p>
      </a>
    </li>
  )
}
