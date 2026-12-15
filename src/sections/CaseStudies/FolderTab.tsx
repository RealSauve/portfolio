type Props = {
  label: string
  onSelect: () => void
}

/**
 * Folder header: a tab with a soft S-curve into a full-width strip.
 * The strip sits behind the sheet, so only its top 32px shows.
 */
export default function FolderTab({ label, onSelect }: Props) {
  return (
    <div className="cs-head">
      <div className="cs-head__strip" aria-hidden="true" />
      <div className="cs-head__tab" aria-hidden="true" />
      <button type="button" className="cs-head__label" onClick={onSelect} aria-label={`Go to ${label} project`}>
        {label}
      </button>
    </div>
  )
}
