import { caseStudies } from '../../lib/content'
import StackFolder from './StackFolder'

export default function CaseStudies() {
  const folders = [...caseStudies.folders].sort((a, b) => a.order - b.order)
  const { section } = caseStudies

  return (
    <section id={section.id} className="cs-section" aria-labelledby="cs-title">
      <div className="cs-heading">
        <h2 id="cs-title" className="cs-heading__title">
          {section.title}
        </h2>
      </div>

      <div className="cs-stack">
        {folders.map((folder, index) => (
          <StackFolder
            key={folder.slug}
            folder={folder}
            index={index}
            eyebrowPrefix={section.eyebrowPrefix}
            comingSoonLabel={section.comingSoonLabel}
            publishedLabel={section.publishedLabel}
          />
        ))}
      </div>
    </section>
  )
}
