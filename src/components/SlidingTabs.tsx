import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface SlidingTabOption {
  value: string;
  label: string;
}

interface SlidingTabsProps {
  options: SlidingTabOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  variant?: 'light-pill' | 'blue-pill' | 'compact-blue';
  prefixLabel?: string;
  disabled?: boolean;
}

interface ThumbRect {
  left: number;
  top: number;
  width: number;
  height: number;
  ready: boolean;
}

/**
 * Smooth gliding segmented pill control:
 * Measures the active option's exact position and size so the pill glides
 * smoothly on click and stays accurate on window resize or mobile line-wrap.
 */
export function SlidingTabs({
  options,
  value,
  onChange,
  ariaLabel,
  variant = 'light-pill',
  prefixLabel,
  disabled = false,
}: SlidingTabsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [thumb, setThumb] = useState<ThumbRect>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
  });

  const measureActive = () => {
    const activeBtn = btnRefs.current[value];
    if (!activeBtn) return;
    setThumb({
      left: activeBtn.offsetLeft,
      top: activeBtn.offsetTop,
      width: activeBtn.offsetWidth,
      height: activeBtn.offsetHeight,
      ready: true,
    });
  };

  useLayoutEffect(() => {
    measureActive();
  }, [value, options.length]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measureActive());
    ro.observe(container);
    return () => ro.disconnect();
  }, [value]);

  return (
    <div
      ref={containerRef}
      className={`stabs stabs-${variant}`}
      role="tablist"
      aria-label={ariaLabel}
    >
      {thumb.ready && (
        <span
          className="stabs-thumb"
          aria-hidden="true"
          style={{
            width: `${thumb.width}px`,
            height: `${thumb.height}px`,
            transform: `translate3d(${thumb.left}px, ${thumb.top}px, 0)`,
          }}
        />
      )}

      {prefixLabel && <span className="stabs-prefix">{prefixLabel}</span>}

      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              btnRefs.current[opt.value] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={disabled}
            className={`stabs-btn ${isActive ? 'is-active' : ''}`}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
