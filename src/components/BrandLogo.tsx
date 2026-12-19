interface BrandLogoProps {
  className?: string;
  accentMode?: 'desktop' | 'mobile' | 'footer';
}

export function BrandLogo({ className = 'w-8 h-8 shrink-0', accentMode = 'desktop' }: BrandLogoProps) {
  const strokeColor = accentMode === 'mobile' ? '#F97316' : '#7C3AED';
  const dotColor = accentMode === 'mobile' ? '#7C3AED' : '#F97316';

  return (
    <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect
        x="2"
        y="2"
        width="32"
        height="32"
        rx={accentMode === 'mobile' ? '9' : '8'}
        fill="#1B1B22"
        stroke={strokeColor}
        strokeWidth="2"
      />
      <path
        d="M11 25L18 10L25 25"
        stroke="#E4E1EB"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M13.5 20.5H22.5" stroke="#F97316" strokeWidth="2.4" strokeLinecap="round" />
      {accentMode !== 'footer' && <circle cx="27" cy="9" r="2.5" fill={dotColor} />}
    </svg>
  );
}
