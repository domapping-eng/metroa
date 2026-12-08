import { BRAND_NAME } from '@/lib/brand';
import { cn } from '@/lib/utils';

type BrandMarkProps = {
  /** Show icon + wordmark (default) or wordmark only */
  showIcon?: boolean;
  className?: string;
  titleClassName?: string;
};

export function BrandMark({ showIcon = true, className, titleClassName }: BrandMarkProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      {showIcon && (
        <img
          src="/vite.svg"
          alt=""
          width={32}
          height={32}
          className="h-8 w-8 shrink-0 rounded-md"
          aria-hidden
        />
      )}
      <span
        className={cn(
          'text-2xl font-bold tracking-tighter text-brand-accent',
          titleClassName
        )}
      >
        {BRAND_NAME}
      </span>
    </div>
  );
}