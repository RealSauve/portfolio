import { Link } from 'react-router-dom'
import { projects } from '../lib/content'

function FolderIcon() {
  return (
    <svg width="64" height="52" viewBox="0 0 72 58" fill="none" aria-hidden="true" className="drop-shadow-[0_3px_4px_rgba(0,0,0,0.16)]">
      <defs>
        <linearGradient id="folderBack" x1="36" y1="12" x2="36" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8DD4FF" />
          <stop offset="1" stopColor="#63B8F2" />
        </linearGradient>
        <linearGradient id="folderFront" x1="36" y1="20" x2="36" y2="53" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A6DEFF" />
          <stop offset="1" stopColor="#7ECBF8" />
        </linearGradient>
      </defs>
      <path
        d="M4 16C4 13.7909 5.79086 12 8 12H25.2C26.3261 12 27.3914 12.5107 28.08 13.4L31.2 17.4C31.8886 18.2893 32.9539 18.8 34.08 18.8H64C66.2091 18.8 68 20.5909 68 22.8V26H4V16Z"
        fill="url(#folderBack)"
      />
      <path
        d="M4 23.5C4 21.2909 5.79086 19.5 8 19.5H64C66.2091 19.5 68 21.2909 68 23.5V48C68 50.7614 65.7614 53 63 53H9C6.23858 53 4 50.7614 4 48V23.5Z"
        fill="url(#folderFront)"
      />
      <path
        d="M4.5 23.5C4.5 21.567 6.067 20 8 20H64C65.933 20 67.5 21.567 67.5 23.5V48C67.5 50.4853 65.4853 52.5 63 52.5H9C6.51472 52.5 4.5 50.4853 4.5 48V23.5Z"
        stroke="rgba(255,255,255,0.45)"
      />
    </svg>
  )
}

type Props = {
  className?: string
  mobile?: boolean
  onHoverUrl?: (url: string | null) => void
}

export default function ProjectFolders({ className = '', mobile = false, onHoverUrl }: Props) {
  const offsets = [0, -14, 6, -8, -2]

  return (
    <nav
      aria-label="Project folders"
      className={
        mobile
          ? `grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 ${className}`
          : `flex flex-col items-end gap-3 ${className}`
      }
    >
      {projects.map((project, i) => {
        const href = `/work/${project.slug}`
        const offset = mobile ? 0 : offsets[i % offsets.length]
        return (
          <Link
            key={project.slug}
            to={href}
            className="group flex w-[96px] flex-col items-center rounded-md px-1.5 py-1 outline-none focus-visible:ring-2 focus-visible:ring-[#0A5FD8]/50"
            style={{ transform: mobile ? undefined : `translateX(${offset}px)` }}
            onMouseEnter={() => onHoverUrl?.(window.location.origin + href)}
            onMouseLeave={() => onHoverUrl?.(null)}
            onFocus={() => onHoverUrl?.(window.location.origin + href)}
            onBlur={() => onHoverUrl?.(null)}
            draggable={false}
          >
            <div className="transition-transform duration-150 group-hover:scale-[1.03] group-active:scale-[0.98]">
              <FolderIcon />
            </div>
            <span className="mt-1 max-w-[96px] rounded-[4px] px-1.5 py-0.5 text-center text-[11px] leading-[1.2] text-[#2B2B2B] transition-colors duration-100 group-hover:bg-[#0A5FD8] group-hover:text-white group-focus-visible:bg-[#0A5FD8] group-focus-visible:text-white">
              {project.label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
