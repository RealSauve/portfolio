import { Link, useParams } from 'react-router-dom'
import { projects } from '../lib/content'

export default function CaseStudyPage() {
  const { slug } = useParams()
  const project = projects.find((p) => p.slug === slug)

  return (
    <div className="min-h-screen bg-[#FAFAFA] px-6 py-10 text-[#1A1A1A]">
      <div className="mx-auto max-w-[760px]">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-md text-[13px] text-[#666] transition-colors hover:text-[#1A1A1A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5FD8]/40"
        >
          <span aria-hidden="true">←</span> Back to desktop
        </Link>

        <div className="mt-16">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A8A8A]">
            Case Study
          </p>
          <h1 className="font-headline text-[42px] font-bold tracking-[-0.03em] text-[#1A1A1A] sm:text-[56px]">
            {project ? project.label : 'Project not found'}
          </h1>
          <p className="mt-5 max-w-[560px] text-[17px] leading-[1.75] text-[#666]">
            {project
              ? project.summary
              : "This case study doesn't exist yet."}
          </p>

          <div className="mt-12 rounded-[20px] border border-black/[0.08] bg-white p-8 shadow-[0_8px_30px_rgba(0,0,0,0.05)]">
            <p className="text-[14px] leading-[1.8] text-[#777]">
              Case study content coming soon. This page exists so folder links have a real destination during the hero build.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
