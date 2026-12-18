/** Foliocraft mark: a folded page with an "F" stroke. */
export function LogoMark({ size = 40, title }: { size?: number; title?: string }) {
  return <svg className="logo-mark" width={size} height={size} viewBox="0 0 104 104" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
    <rect x="1" y="1" width="102" height="102" rx="26" fill="#070A12" stroke="rgba(255,255,255,.18)" strokeWidth="2"/>
    <path d="M32 24h28l14 14v42H32z" fill="#EEF1F8"/>
    <path d="M60 24v14h14" fill="#7C9CFF"/>
    <path d="M42 40v30M42 50h20M42 60h14" stroke="#4F7CFF" strokeWidth="7" strokeLinecap="round"/>
  </svg>
}

/** Lower-case wordmark: folio + craft (accent). */
export function Wordmark() {
  return <span className="wordmark">folio<span>craft</span></span>
}
