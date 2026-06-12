"use client"

export function NavCard({
  href,
  icon,
  title,
  subtitle,
  highlighted = false,
}: {
  href: string
  icon: React.ReactNode
  title: string
  subtitle: string
  highlighted?: boolean
}) {
  const bg         = highlighted ? "#e31e24" : "#ffffff"
  const titleColor = highlighted ? "#ffffff" : "#1a1a1a"
  const subColor   = highlighted ? "rgba(255,255,255,0.7)" : "#888"
  const chevron    = highlighted ? "rgba(255,255,255,0.8)" : "#888"
  const iconBg     = highlighted ? "rgba(255,255,255,0.2)" : "#eaecf0"
  const shadow     = highlighted
    ? "0 2px 12px rgba(220,38,38,0.25)"
    : "0 2px 12px rgba(0,0,0,0.04)"
  const shadowHover = highlighted
    ? "0 8px 28px rgba(220,38,38,0.35)"
    : "0 8px 28px rgba(0,0,0,0.08)"

  return (
    <a
      href={href}
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: bg, borderRadius: "18px", padding: "18px 22px",
        border: highlighted ? "none" : "1px solid rgba(0,0,0,0.05)",
        boxShadow: shadow,
        textDecoration: "none", transition: "all 0.25s",
        cursor: "pointer",
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = "translateY(-3px)"
        e.currentTarget.style.boxShadow = shadowHover
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = ""
        e.currentTarget.style.boxShadow = shadow
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <div style={{
          width: "48px", height: "48px", borderRadius: "50%",
          background: iconBg,
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}>
          {icon}
        </div>
        <div>
          <p style={{ fontSize: "15px", fontWeight: 600, color: titleColor, margin: 0 }}>{title}</p>
          <p style={{ fontSize: "12px", color: subColor, margin: 0 }}>{subtitle}</p>
        </div>
      </div>
      <span style={{ fontSize: "21px", color: chevron }}>›</span>
    </a>
  )
}
