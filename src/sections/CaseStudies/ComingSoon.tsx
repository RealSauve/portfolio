import { Link } from 'react-router-dom'

type Props = {
  title?: string
  message?: string
}

export default function ComingSoon({ title = 'Case study coming soon', message }: Props) {
  return (
    <div className="min-h-screen bg-[#FAFAFA] px-6 py-10 text-[#1A1A1A]">
      <div className="mx-auto max-w-[760px]">
        <Link
          to="/#case-studies"
          className="inline-flex items-center gap-2 rounded-md text-[13px] text-[#666] transition-colors hover:text-[#1A1A1A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4C9AF2]/40"
        >
          <span aria-hidden="true">←</span> Back to case studies
        </Link>

        <div className="mt-16">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A8A8A]">Case Study</p>
          <h1 className="font-headline text-[42px] font-bold tracking-[-0.02em] text-[#141414] sm:text-[56px]">{title}</h1>
          <p className="mt-5 max-w-[560px] text-[17px] leading-[1.75] text-[#6B7078]">
            {message ?? "This case study isn't published yet. Check back soon."}
          </p>

          <div className="mt-12 rounded-[20px] border border-black/[0.08] bg-white p-8 shadow-[0_8px_30px_rgba(0,0,0,0.05)]">
            <p className="text-[14px] leading-[1.8] text-[#777]">
              The full write-up is being prepared. In the meantime, you can scroll through the case study folders on the home page.
            </p>
            <a
              href="/#case-studies"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#4C9AF2] px-4 py-2 text-[12px] font-semibold text-white"
            >
              View case studies <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
