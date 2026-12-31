import * as React from 'react';
import { cn } from '../utils';

export interface PactFiMarkProps extends React.SVGProps<SVGSVGElement> {
  /** Size in pixels */
  size?: number;
  /** 'dark' for light backgrounds, 'light' for dark backgrounds */
  tone?: 'dark' | 'light';
}

/**
 * PactFi identity: two interlocking circles representing community and
 * financial cooperation, with the shared overlap highlighted in accent lime.
 */
export function PactFiMark({ size = 36, tone = 'dark', className, ...props }: PactFiMarkProps) {
  const primary = tone === 'light' ? '#F7F8F4' : '#103E32';
  const accent = '#C6F36A';
  const overlap = tone === 'light' ? '#C6F36A' : '#9ED94B';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="PactFi interlocking circles mark"
      className={cn('shrink-0', className)}
      {...props}
    >
      <circle cx="18" cy="24" r="13" stroke={primary} strokeWidth="3.2" />
      <circle cx="30" cy="24" r="13" stroke={primary} strokeWidth="3.2" />
      {/* Shared lens: the cooperative pact */}
      <path
        d="M24 12.68a13 13 0 0 1 0 22.64 13 13 0 0 1 0-22.64Z"
        fill={overlap}
        fillOpacity="0.85"
      />
      <circle cx="24" cy="24" r="3.2" fill={accent} stroke={primary} strokeWidth="1.6" />
    </svg>
  );
}

export function PactFiWordmark({
  size = 36,
  tone = 'dark',
  className,
}: {
  size?: number;
  tone?: 'dark' | 'light';
  className?: string;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <PactFiMark size={size} tone={tone} />
      <span
        className={cn(
          'text-xl font-extrabold tracking-[-0.04em]',
          tone === 'light' ? 'text-canvas' : 'text-brand-900',
        )}
      >
        Pact<span className={tone === 'light' ? 'text-accent' : 'text-brand-700'}>Fi</span>
      </span>
    </span>
  );
}
