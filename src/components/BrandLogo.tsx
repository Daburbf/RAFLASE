interface BrandLogoProps {
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Fine-line optical lens & flash emblem paired harmoniously with the
 * Cormorant Garamond RAFLASE wordmark (no duplicate 'R' lettermark).
 */
export function BrandLogo({ showWordmark = true, size = 'md' }: BrandLogoProps) {
  const iconPx = size === 'sm' ? 20 : size === 'lg' ? 28 : 24;

  return (
    <span className={`raflase-logo raflase-logo-${size}`}>
      <svg
        width={iconPx}
        height={iconPx}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="raflase-logo-mark"
      >
        {/* Fine outer lens ring matching stroke weight */}
        <circle cx="14" cy="14" r="11.2" stroke="currentColor" strokeWidth="1.45" />
        {/* Inner optical frame ring */}
        <circle cx="14" cy="14" r="6.4" stroke="var(--ocean-city)" strokeWidth="1.2" />
        {/* Subtle 4-point flash glint at center of lens */}
        <path
          d="M14 9.5L15.1 12.9L18.5 14L15.1 15.1L14 18.5L12.9 15.1L9.5 14L12.9 12.9L14 9.5Z"
          fill="currentColor"
        />
      </svg>
      {showWordmark && <span className="raflase-wordmark">RAFLASE</span>}
    </span>
  );
}
