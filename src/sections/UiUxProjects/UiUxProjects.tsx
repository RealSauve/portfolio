import data from '../../data/ui-ux-projects.json'
import ProjectCard from './ProjectCard'

export type UiUxProject = {
  order: number
  slug: string
  name: string
  subtitle: string
  intro: string
  href: string
  image: {
    thumb: string
    alt: string
    objectPosition?: string
  }
}

type UiUxProjectsData = {
  section: {
    id: string
    heading: string
  }
  projects: UiUxProject[]
}

const uiux = data as UiUxProjectsData

export default function UiUxProjects() {
  const projects = [...uiux.projects].sort((a, b) => a.order - b.order)

  return (
    <section className="uiux-section" id={uiux.section.id} aria-labelledby="uiux-title">
      <div className="uiux-frame">
        <h2 id="uiux-title" className="uiux-heading">
          {uiux.section.heading}
        </h2>

        <ul className="uiux-grid">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </ul>
      </div>
    </section>
  )
}
