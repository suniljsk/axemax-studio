/** Foliocraft mark: a folded page with an "F" stroke on an indigo tile. */
export function LogoMark({ size = 40, title }: { size?: number; title?: string }) {
  return <svg className="logo-mark" width={size} height={size} viewBox="0 0 104 104" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
    <defs><linearGradient id="fc-tile" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6C5CFF"/><stop offset="1" stopColor="#9A5CFF"/></linearGradient></defs>
    <rect width="104" height="104" rx="26" fill="url(#fc-tile)"/>
    <path d="M32 24h28l14 14v42H32z" fill="#FFFFFF"/>
    <path d="M60 24v14h14" fill="#C9C1FF"/>
    <path d="M42 40v30M42 50h20M42 60h14" stroke="#5B4BFF" strokeWidth="7" strokeLinecap="round"/>
  </svg>
}

/** Logo + "FolioCraft" wordmark. */
export function Brand({ size = 32, href }: { size?: number; href?: string }) {
  const inner = <><LogoMark size={size}/><span>Folio<b>Craft</b></span></>
  return href ? <a className="brand" href={href} aria-label="FolioCraft home">{inner}</a> : <span className="brand">{inner}</span>
}
