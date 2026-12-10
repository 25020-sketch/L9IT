import { cn } from '../../lib/utils.js';

const variants = {
  primary: 'bg-navy-900 text-white hover:bg-navy-800 shadow-sm',
  accent: 'bg-brand-500 text-white hover:bg-brand-600 shadow-sm',
  outline: 'border border-navy-200 bg-white text-navy-900 hover:border-navy-300 hover:bg-navy-50',
  ghost: 'text-navy-700 hover:bg-navy-100',
  whatsapp: 'bg-[#25D366] text-white hover:bg-[#1ebe5b] shadow-sm',
  light: 'bg-white text-navy-900 hover:bg-navy-50 shadow-sm',
  glass: 'border border-white/20 bg-white/10 text-white backdrop-blur hover:bg-white/20',
};

const sizes = {
  sm: 'h-9 px-3 text-sm gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
};

/** Polymorphic button: pass `as={Link}` or `as="a"` to render a link. */
export default function Button({ as: Comp = 'button', variant = 'primary', size = 'md', className, ...props }) {
  return (
    <Comp
      className={cn(
        'inline-flex items-center justify-center rounded-xl font-semibold whitespace-nowrap transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className
      )}
      {...(Comp === 'button' && !props.type ? { type: 'button' } : {})}
      {...props}
    />
  );
}
