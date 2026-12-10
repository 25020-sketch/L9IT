import { cn } from '../../lib/utils.js';

const tones = {
  lost: 'bg-lost-soft text-lost ring-lost/20',
  found: 'bg-found-soft text-brand-700 ring-brand-500/20',
  neutral: 'bg-navy-50 text-navy-700 ring-navy-200',
};

export default function Badge({ tone = 'neutral', dot = false, className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset',
        tones[tone],
        className
      )}
    >
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
