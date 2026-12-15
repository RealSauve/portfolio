import { useEffect, useState } from 'react'

const FONTS = [
  { name: 'Schibsted Grotesk', css: "'Schibsted Grotesk', sans-serif" },
  { name: 'Hanken Grotesk', css: "'Hanken Grotesk', sans-serif" },
  { name: 'Inter Tight', css: "'Inter Tight', sans-serif" },
  { name: 'Archivo', css: "'Archivo', sans-serif" },
  { name: 'Bricolage Grotesque', css: "'Bricolage Grotesque', sans-serif" },
]

async function measureStem(fontCss: string) {
  await document.fonts.load(`800 680px ${fontCss}`)
  const c = document.createElement('canvas')
  c.width = 700
  c.height = 900
  const ctx = c.getContext('2d')!
  ctx.font = `800 680px ${fontCss}`
  ctx.fillStyle = '#000'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText('I', 40, 760)
  const data = ctx.getImageData(0, 0, c.width, c.height).data
  // scan a horizontal band through the middle of the cap height
  const y = 480
  let first = -1
  let last = -1
  for (let x = 0; x < c.width; x++) {
    const a = data[(y * c.width + x) * 4 + 3]
    if (a > 128) {
      if (first === -1) first = x
      last = x
    }
  }
  return ((last - first + 1) / 10).toFixed(2)
}

export default function FontTestPage() {
  const [stems, setStems] = useState<Record<string, string>>({})

  useEffect(() => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href =
      'https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400..900&family=Hanken+Grotesk:wght@100..900&family=Inter+Tight:wght@100..900&family=Archivo:wght@100..900&family=Bricolage+Grotesque:opsz,wght@12..96,200..800&display=swap'
    document.head.appendChild(link)
    link.onload = async () => {
      await document.fonts.ready
      const next: Record<string, string> = {}
      for (const f of FONTS) next[f.name] = await measureStem(f.css)
      setStems(next)
      ;(window as unknown as { __fontTestReady?: boolean }).__fontTestReady = true
    }
  }, [])

  return (
    <div style={{ background: '#FAFAFA', minHeight: '100vh', fontFamily: "'DM Sans', system-ui, sans-serif", color: '#111', padding: '24px 40px 60px' }}>
      <h1 style={{ fontSize: 18, fontWeight: 600, margin: '0 0 4px' }}>/font-test — headline weight at 68px</h1>
      <p style={{ fontSize: 14, color: '#666', margin: '0 0 26px' }}>
        Target: the capital I stem is 12px at 68px (0.175em). Each sample is weight 800. Measured stem shown next to the name.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        {FONTS.map((f) => (
          <div key={f.name} style={{ display: 'grid', gridTemplateColumns: '290px 1fr', alignItems: 'center', gap: 24, borderTop: '1px solid rgba(0,0,0,.08)', paddingTop: 18 }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>{f.name} 800</div>
              <div style={{ fontSize: 13, color: '#666', marginTop: 4 }}>
                stem {stems[f.name] ? `${stems[f.name]}px` : 'measuring…'}{' '}
                {stems[f.name] ? `(${(Number(stems[f.name]) / 68).toFixed(3)}em)` : ''}
              </div>
            </div>
            <div style={{ fontFamily: f.css, fontWeight: 800, fontSize: 68, lineHeight: '76px', letterSpacing: '-0.03em', color: '#111', whiteSpace: 'nowrap' }}>
              <div>I&apos;m Owoidoho.</div>
              <div>I turn ideas into products.</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
