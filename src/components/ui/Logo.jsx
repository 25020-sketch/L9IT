import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils.js';

export default function Logo({ light = false, className }) {
  return (
    <Link to="/" className={cn('flex items-center gap-2.5', className)} aria-label="L9IT">
      <span className="grid size-9 place-items-center rounded-xl bg-navy-900 ring-1 ring-white/10">
        <svg viewBox="0 0 64 64" className="size-6" aria-hidden>
          <circle cx="28" cy="28" r="13" fill="none" stroke="#26bfac" strokeWidth="6" />
          <path d="M38 38l12 12" stroke="#26bfac" strokeWidth="6" strokeLinecap="round" />
        </svg>
      </span>
      <span className="flex flex-col leading-none" dir="ltr">
        <span className={cn('text-lg font-extrabold tracking-tight', light ? 'text-white' : 'text-navy-900')}>
          L9IT<span className="text-brand-400">.</span>
        </span>
        <span className={cn('text-[10px] font-medium tracking-wide', light ? 'text-navy-300' : 'text-navy-500')}>
          Lost &amp; Found · MR
        </span>
      </span>
    </Link>
  );
}
