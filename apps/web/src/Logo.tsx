/** AxemaxHQ "A" symbol: dark A with an orange swoosh on a white rounded tile. */
export function LogoMark({ size = 40, title }: { size?: number; title?: string }) {
  return <svg className="logo-mark" width={size} height={size} viewBox="0 0 100 100" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
    <rect width="100" height="100" rx="22" fill="#FFFFFF"/>
    <g transform="translate(0,2)">
      <path d="M16 84 L45 18 L57 18 L33 84 Z" fill="#1C2030"/>
      <path d="M45 18 L57 18 L86 84 L68 84 Z" fill="#1C2030"/>
      <path d="M8 82 C30 62 58 46 94 38 C62 50 36 64 14 86 Z" fill="#FF7A1A"/>
    </g>
  </svg>
}

/** Full AxemaxHQ logo: "A" with blue swoosh + "xemax" + blue "HQ", optional tagline.
 *  Dark letters use currentColor so the logo works on light and dark backgrounds. */
export function Wordmark({ height = 32, tagline = false }: { height?: number; tagline?: boolean }) {
  const h = tagline ? 74 : 56
  return <svg className="wordmark-svg" height={height} viewBox={`0 0 300 ${h}`} role="img" aria-label="AxemaxHQ">
    <path d="M6 50 L27 4 L37 4 L20 50 Z" fill="currentColor"/>
    <path d="M27 4 L37 4 L58 50 L45 50 Z" fill="currentColor"/>
    <path d="M0 50 C18 34 42 22 76 15 C48 26 26 37 6 54 Z" fill="#2F7CF6"/>
    <text x="54" y="48" fontFamily="Inter, 'Space Grotesk', Arial, sans-serif" fontWeight="800" fontSize="46" letterSpacing="-1.5" fill="currentColor">xemax<tspan fill="#2F7CF6">HQ</tspan></text>
    {tagline && <>
      <line x1="40" y1="64" x2="80" y2="64" stroke="currentColor" strokeOpacity=".35" strokeWidth="1"/>
      <text x="168" y="68" textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight="500" fontSize="10" letterSpacing="3" fill="currentColor" fillOpacity=".75">INNOVATION AT SCALE</text>
      <line x1="256" y1="64" x2="296" y2="64" stroke="currentColor" strokeOpacity=".35" strokeWidth="1"/>
    </>}
  </svg>
}

/** Site logo used in headers and footers. */
export function Brand({ size = 32, href, tagline = false }: { size?: number; href?: string; tagline?: boolean }) {
  const inner = <Wordmark height={tagline ? size * 1.3 : size} tagline={tagline}/>
  return href ? <a className="brand" href={href} aria-label="AxemaxHQ home">{inner}</a> : <span className="brand">{inner}</span>
}
