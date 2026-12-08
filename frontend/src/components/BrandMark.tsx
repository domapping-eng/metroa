import { BRAND_NAME } from '@/lib/brand';
import { cn } from '@/lib/utils';

type BrandMarkProps = {
  showIcon?: boolean;
  className?: string;
  titleClassName?: string;
};

/** Inline logo so accent color does not depend on a separately cached /vite.svg */
function BrandIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      className={cn('h-8 w-8 shrink-0 rounded-md', className)}
      aria-hidden
    >
      <rect width="32" height="32" rx="6" fill="#0a0a0a" />
      <path
        d="M7 24V8h3.4l5.6 9.1L21.6 8H25v16h-3.2V13.9L16.9 22h-1.8l-4.9-8.1V24H7z"
        fill="#efe752"
      />
    </svg>
  );
}

export function BrandMark({ showIcon = true, className, titleClassName }: BrandMarkProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      {showIcon && <BrandIcon />}
      <span className={cn('text-2xl font-bold tracking-tighter text-brand', titleClassName)}>
        {BRAND_NAME}
      </span>
    </div>
  );
}