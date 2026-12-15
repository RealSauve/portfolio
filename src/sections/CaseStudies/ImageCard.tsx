import { useState } from 'react'
import { Link } from 'react-router-dom'

type Props = {
  src: string
  alt: string
  objectPosition?: string
  published: boolean
  href: string
  priority?: boolean
}

export default function ImageCard({ src, alt, objectPosition, published, href, priority }: Props) {
  const [failed, setFailed] = useState(false)

  const inner = (
    <div className="cs-card">
      {failed ? (
        <div className="cs-card__placeholder" role="img" aria-label={alt}>
          <span>Preview coming soon</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          className="cs-card__img"
          style={{ objectPosition: objectPosition || 'center' }}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          width={1600}
          height={1280}
          draggable={false}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )

  if (published) {
    return (
      <Link to={href} className="cs-card-link" aria-label={`${alt}, open case study`}>
        {inner}
      </Link>
    )
  }

  return <div className="cs-card-link cs-card-link--static">{inner}</div>
}
