import type { ReactNode } from 'react';

export type BadgeVariant = 'default' | 'blush' | 'ink' | 'outline';

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-line/50 text-ink',
  blush: 'bg-blush text-ink',
  ink: 'bg-ink text-cream',
  outline: 'border border-line text-muted bg-transparent',
};

export function Badge({
  children,
  variant = 'default',
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium leading-none ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
